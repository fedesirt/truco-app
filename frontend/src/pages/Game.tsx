import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGame } from '../contexts/GameContext';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import Card from '../components/Card';
import GameTable from '../components/GameTable';
import PlayerHand from '../components/PlayerHand';
import GameControls from '../components/GameControls';
import './Game.css';

const Game: React.FC = () => {
  const { gameId } = useParams<{ gameId: string }>();
  const { currentGame, playerCards, playCard, callTruco, leaveGame } = useGame();
  const { user } = useAuth();
  const { socket, isConnected } = useSocket();
  const navigate = useNavigate();

  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [showTrucoOptions, setShowTrucoOptions] = useState(false);

  useEffect(() => {
    if (!isConnected) {
      alert('No estás conectado al servidor. Reintentando...');
      return;
    }

    if (!currentGame) {
      // Si no hay juego activo, intentar unirse
      if (gameId && socket) {
        socket.emit('joinGame', { gameId, username: user?.username });
      }
    }
  }, [isConnected, currentGame, gameId, socket, user]);

  const handleCardClick = (cardId: string) => {
    if (currentGame?.currentTurn === user?.id) {
      setSelectedCard(cardId);
    }
  };

  const handlePlayCard = () => {
    if (selectedCard && currentGame?.currentTurn === user?.id) {
      playCard(selectedCard);
      setSelectedCard(null);
    }
  };

  const handleTruco = (level: number) => {
    callTruco(level);
    setShowTrucoOptions(false);
  };

  const handleLeaveGame = () => {
    if (window.confirm('¿Estás seguro de que quieres abandonar la partida?')) {
      leaveGame();
      navigate('/lobby');
    }
  };

  if (!currentGame) {
    return (
      <div className="game-loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Conectando a la partida...</p>
        </div>
      </div>
    );
  }

  const isMyTurn = currentGame.currentTurn === user?.id?.toString();
  const myTeam = currentGame.players.find(p => p.id === user?.id?.toString())?.team;

  return (
    <div className="game-container">
      <div className="game-header">
        <div className="game-info">
          <h1>🎮 {currentGame.name || 'Partida de Truco'}</h1>
          <div className="game-status">
            <span className={`status ${currentGame.status}`}>
              {currentGame.status === 'waiting' && '⏳ Esperando jugadores'}
              {currentGame.status === 'playing' && '🎮 Jugando'}
              {currentGame.status === 'waitingResponse' && '🤔 Esperando respuesta'}
            </span>
            <span className="round">Ronda {currentGame.round}</span>
          </div>
        </div>
        
        <div className="game-actions">
          <button onClick={handleLeaveGame} className="btn btn-danger">
            🚪 Abandonar
          </button>
        </div>
      </div>

      <div className="game-content">
        {/* Mesa del juego */}
        <GameTable 
          game={currentGame}
          currentTurn={currentGame.currentTurn}
          isMyTurn={isMyTurn}
        />

        {/* Controles del juego */}
        <GameControls
          isMyTurn={isMyTurn}
          gameStatus={currentGame.status}
          trucoLevel={currentGame.trucoLevel}
          onTruco={() => setShowTrucoOptions(true)}
          onPlayCard={handlePlayCard}
          selectedCard={selectedCard}
        />

        {/* Mano del jugador */}
        <PlayerHand
          cards={playerCards}
          selectedCard={selectedCard}
          onCardClick={handleCardClick}
          isMyTurn={isMyTurn}
        />
      </div>

      {/* Modal de opciones de truco */}
      {showTrucoOptions && (
        <div className="truco-modal">
          <div className="truco-options">
            <h3>¿Qué quieres hacer?</h3>
            <div className="truco-buttons">
              <button 
                onClick={() => handleTruco(1)}
                className="btn btn-truco"
                disabled={currentGame.trucoLevel >= 1}
              >
                🎯 Truco (2 puntos)
              </button>
              <button 
                onClick={() => handleTruco(2)}
                className="btn btn-retruco"
                disabled={currentGame.trucoLevel >= 2}
              >
                🔥 Retruco (3 puntos)
              </button>
              <button 
                onClick={() => handleTruco(3)}
                className="btn btn-vale-cuatro"
                disabled={currentGame.trucoLevel >= 3}
              >
                💥 Vale Cuatro (4 puntos)
              </button>
            </div>
            <button 
              onClick={() => setShowTrucoOptions(false)}
              className="btn btn-secondary"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Información del equipo */}
      <div className="team-info">
        <div className="team team1">
          <h3>Equipo 1</h3>
          <div className="team-players">
            {currentGame.players
              .filter(p => p.team === 1)
              .map(player => (
                <div key={player.id} className="player">
                  <span className="username">{player.username}</span>
                  <span className="cards">{player.cards} cartas</span>
                </div>
              ))}
          </div>
          <div className="team-score">{currentGame.score.team1}</div>
        </div>

        <div className="team team2">
          <h3>Equipo 2</h3>
          <div className="team-players">
            {currentGame.players
              .filter(p => p.team === 2)
              .map(player => (
                <div key={player.id} className="player">
                  <span className="username">{player.username}</span>
                  <span className="cards">{player.cards} cartas</span>
                </div>
              ))}
          </div>
          <div className="team-score">{currentGame.score.team2}</div>
        </div>
      </div>
    </div>
  );
};

export default Game;
