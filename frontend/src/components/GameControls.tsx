import React from 'react';
import './GameControls.css';

interface GameControlsProps {
  isMyTurn: boolean;
  gameStatus: string;
  trucoLevel: number;
  onTruco: () => void;
  onPlayCard: () => void;
  selectedCard: string | null;
}

const GameControls: React.FC<GameControlsProps> = ({
  isMyTurn,
  gameStatus,
  trucoLevel,
  onTruco,
  onPlayCard,
  selectedCard
}) => {
  const canPlayCard = isMyTurn && gameStatus === 'playing' && selectedCard;
  const canCallTruco = isMyTurn && gameStatus === 'playing' && trucoLevel < 3;

  return (
    <div className="game-controls">
      <div className="controls-header">
        <h3>🎮 Controles del Juego</h3>
        <div className="turn-status">
          {isMyTurn ? (
            <span className="your-turn">🎯 Es tu turno</span>
          ) : (
            <span className="waiting">⏳ Esperando...</span>
          )}
        </div>
      </div>

      <div className="controls-grid">
        {/* Jugar carta */}
        <div className="control-section">
          <h4>🃏 Jugar Carta</h4>
          <button
            className={`btn btn-play-card ${canPlayCard ? 'enabled' : 'disabled'}`}
            onClick={onPlayCard}
            disabled={!canPlayCard}
          >
            {canPlayCard ? '🎯 Jugar Carta Seleccionada' : 'Selecciona una carta primero'}
          </button>
          
          {selectedCard && (
            <div className="selected-card-info">
              <p>✅ Carta seleccionada</p>
            </div>
          )}
        </div>

        {/* Llamar truco */}
        <div className="control-section">
          <h4>🎯 Llamar Truco</h4>
          <div className="truco-levels">
            <button
              className={`btn btn-truco ${canCallTruco && trucoLevel < 1 ? 'enabled' : 'disabled'}`}
              onClick={onTruco}
              disabled={!canCallTruco || trucoLevel >= 1}
            >
              🎯 Truco (2 puntos)
            </button>
            
            <button
              className={`btn btn-retruco ${canCallTruco && trucoLevel < 2 ? 'enabled' : 'disabled'}`}
              onClick={onTruco}
              disabled={!canCallTruco || trucoLevel >= 2}
            >
              🔥 Retruco (3 puntos)
            </button>
            
            <button
              className={`btn btn-vale-cuatro ${canCallTruco && trucoLevel < 3 ? 'enabled' : 'disabled'}`}
              onClick={onTruco}
              disabled={!canCallTruco || trucoLevel >= 3}
            >
              💥 Vale Cuatro (4 puntos)
            </button>
          </div>
          
          {trucoLevel > 0 && (
            <div className="current-truco">
              <p>Nivel actual: {
                trucoLevel === 1 ? '🎯 Truco' :
                trucoLevel === 2 ? '🔥 Retruco' :
                '💥 Vale Cuatro'
              }</p>
            </div>
          )}
        </div>

        {/* Acciones especiales */}
        <div className="control-section">
          <h4>⚡ Acciones Especiales</h4>
          <div className="special-actions">
            <button
              className="btn btn-special"
              disabled={!isMyTurn || gameStatus !== 'playing'}
            >
              🎭 Envido
            </button>
            
            <button
              className="btn btn-special"
              disabled={!isMyTurn || gameStatus !== 'playing'}
            >
              🎪 Flor
            </button>
            
            <button
              className="btn btn-special"
              disabled={!isMyTurn || gameStatus !== 'playing'}
            >
              🚫 No quiero
            </button>
          </div>
        </div>

        {/* Información del juego */}
        <div className="control-section">
          <h4>ℹ️ Información</h4>
          <div className="game-info">
            <div className="info-item">
              <span className="label">Estado:</span>
              <span className={`value status-${gameStatus}`}>
                {gameStatus === 'waiting' && '⏳ Esperando'}
                {gameStatus === 'playing' && '🎮 Jugando'}
                {gameStatus === 'waitingResponse' && '🤔 Esperando respuesta'}
              </span>
            </div>
            
            <div className="info-item">
              <span className="label">Tu turno:</span>
              <span className={`value ${isMyTurn ? 'yes' : 'no'}`}>
                {isMyTurn ? '✅ Sí' : '❌ No'}
              </span>
            </div>
            
            <div className="info-item">
              <span className="label">Nivel de truco:</span>
              <span className="value">
                {trucoLevel === 0 ? 'Ninguno' :
                 trucoLevel === 1 ? '🎯 Truco' :
                 trucoLevel === 2 ? '🔥 Retruco' :
                 '💥 Vale Cuatro'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Consejos del juego */}
      <div className="game-tips">
        <h4>💡 Consejos</h4>
        <ul>
          <li>🎯 Selecciona una carta antes de jugar</li>
          <li>🔥 Llama truco para aumentar los puntos en juego</li>
          <li>👥 Trabaja en equipo con tu compañero</li>
          <li>⏰ Toma tu tiempo para pensar tu jugada</li>
        </ul>
      </div>
    </div>
  );
};

export default GameControls;
