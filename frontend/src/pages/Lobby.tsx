import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../contexts/GameContext';
import { useAuth } from '../contexts/AuthContext';
import './Lobby.css';

const Lobby: React.FC = () => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [gameName, setGameName] = useState('');
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [isPrivate, setIsPrivate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { availableGames, refreshGames, createGame } = useGame();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    refreshGames();
    const interval = setInterval(refreshGames, 10000); // Actualizar cada 10 segundos
    return () => clearInterval(interval);
  }, [refreshGames]);

  const handleCreateGame = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gameName.trim()) return;

    setLoading(true);
    setError('');

    try {
      const gameId = await createGame(gameName, maxPlayers);
      navigate(`/game/${gameId}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinGame = (gameId: string) => {
    navigate(`/game/${gameId}`);
  };

  return (
    <div className="lobby-container">
      <div className="lobby-header">
        <h1>🎯 Lobby de Partidas</h1>
        <p>Únete a una partida existente o crea una nueva</p>
      </div>

      <div className="lobby-actions">
        <button 
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="btn btn-primary"
        >
          {showCreateForm ? '❌ Cancelar' : '➕ Crear Nueva Partida'}
        </button>
        
        <button onClick={refreshGames} className="btn btn-secondary">
          🔄 Actualizar Lista
        </button>
      </div>

      {showCreateForm && (
        <div className="create-game-form">
          <h3>Crear Nueva Partida</h3>
          <form onSubmit={handleCreateGame}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="gameName">Nombre de la partida</label>
                <input
                  type="text"
                  id="gameName"
                  value={gameName}
                  onChange={(e) => setGameName(e.target.value)}
                  placeholder="Mi partida de truco"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="maxPlayers">Máximo de jugadores</label>
                <select
                  id="maxPlayers"
                  value={maxPlayers}
                  onChange={(e) => setMaxPlayers(Number(e.target.value))}
                >
                  <option value={2}>2 jugadores</option>
                  <option value={4}>4 jugadores</option>
                  <option value={6}>6 jugadores</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                />
                Partida privada (solo con invitación)
              </label>
            </div>

            {error && <div className="error-message">{error}</div>}

            <button 
              type="submit" 
              className="btn btn-create"
              disabled={loading || !gameName.trim()}
            >
              {loading ? 'Creando...' : '🎮 Crear Partida'}
            </button>
          </form>
        </div>
      )}

      <div className="games-section">
        <h2>🎯 Partidas Disponibles ({availableGames.length})</h2>
        
        {availableGames.length > 0 ? (
          <div className="games-grid">
            {availableGames.map((game) => (
              <div key={game.id} className="game-card">
                <div className="game-header">
                  <h3>{game.name}</h3>
                  <span className={`status ${game.status}`}>
                    {game.status === 'waiting' ? '⏳ Esperando' : '🎮 Jugando'}
                  </span>
                </div>
                
                <div className="game-details">
                  <div className="game-info">
                    <span>👥 {game.players}/{game.maxPlayers} jugadores</span>
                    <span>🎯 Ronda: 1</span>
                  </div>
                  
                  {game.status === 'waiting' && (
                    <div className="game-actions">
                      <button 
                        onClick={() => handleJoinGame(game.id)}
                        className="btn btn-join"
                        disabled={game.players >= game.maxPlayers}
                      >
                        {game.players >= game.maxPlayers ? 'Llena' : 'Unirse'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-games">
            <p>No hay partidas disponibles en este momento</p>
            <p>¡Sé el primero en crear una partida!</p>
          </div>
        )}
      </div>

      <div className="lobby-info">
        <h3>ℹ️ Información del Lobby</h3>
        <div className="info-grid">
          <div className="info-item">
            <strong>👥 Jugadores en línea:</strong> {availableGames.reduce((total, game) => total + game.players, 0)}
          </div>
          <div className="info-item">
            <strong>🎮 Partidas activas:</strong> {availableGames.filter(game => game.status === 'playing').length}
          </div>
          <div className="info-item">
            <strong>⏳ Partidas esperando:</strong> {availableGames.filter(game => game.status === 'waiting').length}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Lobby;
