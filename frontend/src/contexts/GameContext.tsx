import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useSocket } from './SocketContext';
import { useAuth } from './AuthContext';

interface Card {
  id: string;
  suit: string;
  value: string;
  power: number;
}

interface Player {
  id: string;
  username: string;
  team: number;
  cards: number;
}

interface GameState {
  id: string;
  name: string;
  status: 'waiting' | 'playing' | 'waitingResponse' | 'finished';
  players: Player[];
  currentTurn: string | null;
  round: number;
  score: { team1: number; team2: number };
  table: Array<{
    card: { suit: string; value: string };
    playerId: string;
    username: string;
  }>;
  trucoLevel: number;
  lastAction: any;
}

interface GameContextType {
  currentGame: GameState | null;
  playerCards: Card[];
  joinGame: (gameId: string) => void;
  createGame: (name: string, maxPlayers?: number) => Promise<string>;
  playCard: (cardId: string) => void;
  callTruco: (level: number) => void;
  leaveGame: () => void;
  availableGames: Array<{
    id: string;
    name: string;
    players: number;
    maxPlayers: number;
    status: string;
  }>;
  refreshGames: () => Promise<void>;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame debe ser usado dentro de un GameProvider');
  }
  return context;
};

interface GameProviderProps {
  children: ReactNode;
}

export const GameProvider: React.FC<GameProviderProps> = ({ children }) => {
  const [currentGame, setCurrentGame] = useState<GameState | null>(null);
  const [playerCards, setPlayerCards] = useState<Card[]>([]);
  const [availableGames, setAvailableGames] = useState<Array<{
    id: string;
    name: string;
    players: number;
    maxPlayers: number;
    status: string;
  }>>([]);
  
  const { socket, isConnected } = useSocket();
  const { user } = useAuth();

  useEffect(() => {
    if (socket && isConnected) {
      // Escuchar eventos del juego
      socket.on('gameStarted', (data) => {
        setCurrentGame(data);
      });

      socket.on('dealCards', (data) => {
        setPlayerCards(data.cards);
      });

      socket.on('cardPlayed', (data) => {
        if (currentGame) {
          setCurrentGame(prev => prev ? {
            ...prev,
            table: [...prev.table, data]
          } : null);
        }
      });

      socket.on('turnChanged', (data) => {
        if (currentGame) {
          setCurrentGame(prev => prev ? {
            ...prev,
            currentTurn: data.currentTurn
          } : null);
        }
      });

      socket.on('handResult', (data) => {
        if (currentGame) {
          setCurrentGame(prev => prev ? {
            ...prev,
            score: data.score,
            table: []
          } : null);
        }
      });

      socket.on('newHand', (data) => {
        if (currentGame) {
          setCurrentGame(prev => prev ? {
            ...prev,
            round: data.round,
            currentTurn: data.currentTurn,
            score: data.score
          } : null);
        }
      });

      socket.on('gameEnded', (data) => {
        setCurrentGame(null);
        setPlayerCards([]);
        // Mostrar resultado final
        alert(`¡Juego terminado! Equipo ${data.winner} ganó con ${data.finalScore.team1}-${data.finalScore.team2}`);
      });

      socket.on('playerJoined', (data) => {
        if (currentGame) {
          setCurrentGame(prev => prev ? {
            ...prev,
            players: data.players
          } : null);
        }
      });

      socket.on('error', (data) => {
        alert(`Error: ${data.message}`);
      });
    }

    return () => {
      if (socket) {
        socket.off('gameStarted');
        socket.off('dealCards');
        socket.off('cardPlayed');
        socket.off('turnChanged');
        socket.off('handResult');
        socket.off('newHand');
        socket.off('gameEnded');
        socket.off('playerJoined');
        socket.off('error');
      }
    };
  }, [socket, isConnected, currentGame]);

  const joinGame = (gameId: string) => {
    if (socket && user) {
      socket.emit('joinGame', { gameId, username: user.username });
    }
  };

  const createGame = async (name: string, maxPlayers: number = 4): Promise<string> => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3001/api'}/game/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ name, maxPlayers })
      });

      const data = await response.json();
      if (data.game) {
        joinGame(data.game.id);
        return data.game.id;
      }
      throw new Error('Error al crear partida');
    } catch (error) {
      throw error;
    }
  };

  const playCard = (cardId: string) => {
    if (socket && currentGame) {
      socket.emit('playCard', { gameId: currentGame.id, cardId });
    }
  };

  const callTruco = (level: number) => {
    if (socket && currentGame) {
      socket.emit('truco', { gameId: currentGame.id, level });
    }
  };

  const leaveGame = () => {
    setCurrentGame(null);
    setPlayerCards([]);
  };

  const refreshGames = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3001/api'}/game/available`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const data = await response.json();
      setAvailableGames(data.games);
    } catch (error) {
      console.error('Error al obtener partidas:', error);
    }
  };

  useEffect(() => {
    if (user) {
      refreshGames();
    }
  }, [user]);

  const value: GameContextType = {
    currentGame,
    playerCards,
    joinGame,
    createGame,
    playCard,
    callTruco,
    leaveGame,
    availableGames,
    refreshGames
  };

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
};
