import React from 'react';
import Card from './Card';
import './GameTable.css';

interface GameTableProps {
  game: {
    id: string;
    status: string;
    players: Array<{
      id: string;
      username: string;
      team: number;
      cards: number;
    }>;
    currentTurn: string | null;
    round: number;
    score: { team1: number; team2: number };
    table: Array<{
      card: { suit: string; value: string };
      playerId: string;
      username: string;
    }>;
    trucoLevel: number;
  };
  currentTurn: string | null;
  isMyTurn: boolean;
}

const GameTable: React.FC<GameTableProps> = ({ game, currentTurn, isMyTurn }) => {
  const getPlayerPosition = (playerId: string) => {
    const playerIndex = game.players.findIndex(p => p.id === playerId);
    const totalPlayers = game.players.length;
    
    switch (totalPlayers) {
      case 2:
        return playerIndex === 0 ? 'bottom' : 'top';
      case 4:
        if (playerIndex === 0) return 'bottom';
        if (playerIndex === 1) return 'right';
        if (playerIndex === 2) return 'top';
        return 'left';
      case 6:
        if (playerIndex === 0) return 'bottom';
        if (playerIndex === 1) return 'bottom-right';
        if (playerIndex === 2) return 'top-right';
        if (playerIndex === 3) return 'top';
        if (playerIndex === 4) return 'top-left';
        return 'bottom-left';
      default:
        return 'center';
    }
  };

  const getTurnIndicator = (playerId: string) => {
    if (playerId === currentTurn) {
      return '🎯';
    }
    return '';
  };

  return (
    <div className="game-table">
      <div className="table-center">
        {/* Información del juego */}
        <div className="game-info-overlay">
          <div className="score-display">
            <div className="team-score team1">
              <span className="team-label">Equipo 1</span>
              <span className="score">{game.score.team1}</span>
            </div>
            <div className="vs">VS</div>
            <div className="team-score team2">
              <span className="team-label">Equipo 2</span>
              <span className="score">{game.score.team2}</span>
            </div>
          </div>
          
          {game.trucoLevel > 0 && (
            <div className="truco-indicator">
              <span className="truco-text">
                {game.trucoLevel === 1 && '🎯 TRUCO'}
                {game.trucoLevel === 2 && '🔥 RETRUCO'}
                {game.trucoLevel === 3 && '💥 VALE CUATRO'}
              </span>
              <span className="truco-points">
                ({game.trucoLevel === 1 ? 2 : game.trucoLevel === 2 ? 3 : 4} puntos)
              </span>
            </div>
          )}
          
          <div className="round-info">
            Ronda {game.round}
          </div>
        </div>

        {/* Cartas en la mesa */}
        {game.table.length > 0 && (
          <div className="table-cards">
            {game.table.map((tableCard, index) => (
              <div key={index} className="table-card-container">
                <Card
                  id={`table-${index}`}
                  suit={tableCard.card.suit}
                  value={tableCard.card.value}
                  power={0}
                  className="table-card"
                />
                <div className="card-player">
                  {tableCard.username}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Jugadores alrededor de la mesa */}
      <div className="table-players">
        {game.players.map((player) => (
          <div 
            key={player.id} 
            className={`player-position ${getPlayerPosition(player.id)}`}
          >
            <div className="player-info">
              <div className="player-avatar">
                {player.username.charAt(0).toUpperCase()}
              </div>
              <div className="player-details">
                <div className="player-name">{player.username}</div>
                <div className="player-cards">
                  {player.cards} carta{player.cards !== 1 ? 's' : ''}
                </div>
                <div className="player-team">
                  Equipo {player.team}
                </div>
              </div>
              <div className="turn-indicator">
                {getTurnIndicator(player.id)}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Estado del juego */}
      <div className="game-status">
        {game.status === 'waiting' && (
          <div className="status-message waiting">
            ⏳ Esperando que se unan más jugadores...
          </div>
        )}
        
        {game.status === 'playing' && (
          <div className="status-message playing">
            {isMyTurn ? '🎯 Es tu turno' : '⏳ Esperando...'}
          </div>
        )}
        
        {game.status === 'waitingResponse' && (
          <div className="status-message truco">
            🤔 Esperando respuesta al truco...
          </div>
        )}
      </div>
    </div>
  );
};

export default GameTable;
