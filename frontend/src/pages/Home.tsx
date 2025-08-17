import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useGame } from '../contexts/GameContext';
import './Home.css';

const Home: React.FC = () => {
  const { user } = useAuth();
  const { availableGames, refreshGames } = useGame();
  const navigate = useNavigate();

  const handleQuickPlay = () => {
    if (availableGames.length > 0) {
      navigate(`/game/${availableGames[0].id}`);
    } else {
      navigate('/lobby');
    }
  };

  const handleCreateGame = () => {
    navigate('/lobby');
  };

  const handleJoinGame = (gameId: string) => {
    navigate(`/game/${gameId}`);
  };

  // Función segura para obtener estadísticas
  const getSafeStats = () => {
    const stats = user?.stats;
    if (!stats) {
      return {
        gamesPlayed: 0,
        gamesWon: 0,
        trucosCalled: 0,
        winRate: 0
      };
    }
    return {
      gamesPlayed: stats.gamesPlayed || 0,
      gamesWon: stats.gamesWon || 0,
      trucosCalled: stats.trucosCalled || 0,
      winRate: stats.gamesPlayed > 0 
        ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100)
        : 0
    };
  };

  const safeStats = getSafeStats();

  return (
    <div className="home-container">
      <div className="hero-section">
        <h1>🎮 ¡Bienvenido al Truco Argentino!</h1>
        <p>El juego de cartas más popular de Argentina, ahora en tu dispositivo</p>
        
        <div className="hero-buttons">
          <button onClick={handleQuickPlay} className="btn btn-primary">
            🚀 Jugar Rápido
          </button>
          <button onClick={handleCreateGame} className="btn btn-secondary">
            🎯 Crear Partida
          </button>
        </div>
      </div>

      <div className="stats-section">
        <h2>📊 Tus Estadísticas</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-number">{safeStats.gamesPlayed}</div>
            <div className="stat-label">Partidas Jugadas</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{safeStats.gamesWon}</div>
            <div className="stat-label">Partidas Ganadas</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{safeStats.trucosCalled}</div>
            <div className="stat-label">Trucos Llamados</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{safeStats.winRate}%</div>
            <div className="stat-label">Porcentaje de Victoria</div>
          </div>
        </div>
      </div>

      <div className="games-section">
        <div className="section-header">
          <h2>🎯 Partidas Disponibles</h2>
          <button onClick={refreshGames} className="btn btn-small">
            🔄 Actualizar
          </button>
        </div>
        
        {availableGames.length > 0 ? (
          <div className="games-grid">
            {availableGames.map((game) => (
              <div key={game.id} className="game-card">
                <h3>{game.name}</h3>
                <div className="game-info">
                  <span>👥 {game.players}/{game.maxPlayers} jugadores</span>
                  <span className={`status ${game.status}`}>
                    {game.status === 'waiting' ? '⏳ Esperando' : '🎮 Jugando'}
                  </span>
                </div>
                <button 
                  onClick={() => handleJoinGame(game.id)}
                  className="btn btn-join"
                  disabled={game.players >= game.maxPlayers}
                >
                  {game.players >= game.maxPlayers ? 'Llena' : 'Unirse'}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-games">
            <p>No hay partidas disponibles en este momento</p>
            <button onClick={handleCreateGame} className="btn btn-primary">
              🎯 Crear Nueva Partida
            </button>
          </div>
        )}
      </div>

      <div className="rules-section">
        <h2>📖 Reglas del Juego</h2>
        <div className="rules-content">
          <div className="rule-item">
            <h3>🎯 Objetivo</h3>
            <p>Ser el primer equipo en llegar a 30 puntos</p>
          </div>
          <div className="rule-item">
            <h3>🏆 Puntuación</h3>
            <ul>
              <li>Ganar mano: 1 punto</li>
              <li>Truco: 2 puntos</li>
              <li>Retruco: 3 puntos</li>
              <li>Vale cuatro: 4 puntos</li>
            </ul>
          </div>
          <div className="rule-item">
            <h3>🃏 Cartas Especiales</h3>
            <ul>
              <li><strong>Ancho de espadas:</strong> Mayor carta del juego</li>
              <li><strong>Ancho de bastos:</strong> Segunda mayor carta</li>
              <li><strong>Siete de espadas:</strong> Tercera mayor carta</li>
              <li><strong>Siete de oros:</strong> Cuarta mayor carta</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
