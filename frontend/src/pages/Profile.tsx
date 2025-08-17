import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import './Profile.css';

interface UserStats {
  gamesPlayed: number;
  gamesWon: number;
  trucosCalled: number;
  winRate: string;
  averageScore: number;
  bestScore: number;
}

interface GameHistory {
  id: string;
  date: string;
  result: 'won' | 'lost';
  score: string;
  players: string[];
}

const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [history, setHistory] = useState<GameHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showEditForm, setShowEditForm] = useState(false);
  const [editForm, setEditForm] = useState({
    username: user?.username || '',
    email: user?.email || ''
  });

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      
      // Obtener estadísticas
      const statsResponse = await axios.get('/user/stats');
      setStats(statsResponse.data.stats);
      
      // Obtener historial
      const historyResponse = await axios.get('/user/history');
      setHistory(historyResponse.data.games);
    } catch (err: any) {
      setError('Error al cargar datos del usuario');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.put('/user/profile', editForm);
      updateUser(response.data.user);
      setShowEditForm(false);
      setEditForm({
        username: response.data.user.username,
        email: response.data.user.email
      });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al actualizar perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value
    });
  };

  if (loading && !user) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Cargando perfil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1>👤 Perfil de Usuario</h1>
        <button 
          onClick={() => setShowEditForm(!showEditForm)}
          className="btn btn-secondary"
        >
          {showEditForm ? '❌ Cancelar' : '✏️ Editar Perfil'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="profile-content">
        {/* Información básica */}
        <div className="profile-section">
          <h2>📋 Información Personal</h2>
          <div className="profile-info">
            <div className="info-item">
              <label>Nombre de usuario:</label>
              <span>{user?.username}</span>
            </div>
            <div className="info-item">
              <label>Email:</label>
              <span>{user?.email}</span>
            </div>
            <div className="info-item">
              <label>Miembro desde:</label>
              <span>{new Date().toLocaleDateString('es-AR')}</span>
            </div>
          </div>
        </div>

        {/* Formulario de edición */}
        {showEditForm && (
          <div className="profile-section">
            <h3>✏️ Editar Perfil</h3>
            <form onSubmit={handleEditSubmit} className="edit-form">
              <div className="form-group">
                <label htmlFor="username">Nombre de usuario</label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={editForm.username}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={editForm.email}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Guardando...' : '💾 Guardar Cambios'}
              </button>
            </form>
          </div>
        )}

        {/* Estadísticas */}
        <div className="profile-section">
          <h2>📊 Estadísticas de Juego</h2>
          {stats ? (
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-number">{stats.gamesPlayed}</div>
                <div className="stat-label">Partidas Jugadas</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.gamesWon}</div>
                <div className="stat-label">Partidas Ganadas</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.trucosCalled}</div>
                <div className="stat-label">Trucos Llamados</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.winRate}</div>
                <div className="stat-label">Porcentaje de Victoria</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.averageScore}</div>
                <div className="stat-label">Puntuación Promedio</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.bestScore}</div>
                <div className="stat-label">Mejor Puntuación</div>
              </div>
            </div>
          ) : (
            <p>Cargando estadísticas...</p>
          )}
        </div>

        {/* Historial de partidas */}
        <div className="profile-section">
          <h2>📜 Historial de Partidas</h2>
          {history.length > 0 ? (
            <div className="history-list">
              {history.map((game) => (
                <div key={game.id} className={`history-item ${game.result}`}>
                  <div className="game-result">
                    <span className={`result-badge ${game.result}`}>
                      {game.result === 'won' ? '🏆 Victoria' : '💔 Derrota'}
                    </span>
                    <span className="game-score">{game.score}</span>
                  </div>
                  <div className="game-details">
                    <span className="game-date">{game.date}</span>
                    <span className="game-players">
                      {game.players.join(', ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No hay partidas en tu historial aún.</p>
          )}
        </div>

        {/* Logros */}
        <div className="profile-section">
          <h2>🏆 Logros</h2>
          <div className="achievements-grid">
            <div className="achievement">
              <span className="achievement-icon">🎯</span>
              <div className="achievement-info">
                <h4>Primera Victoria</h4>
                <p>Gana tu primera partida</p>
                <span className={`achievement-status ${(stats?.gamesWon || 0) > 0 ? 'completed' : 'pending'}`}>
                  {(stats?.gamesWon || 0) > 0 ? '✅ Completado' : '⏳ Pendiente'}
                </span>
              </div>
            </div>
            
            <div className="achievement">
              <span className="achievement-icon">🔥</span>
              <div className="achievement-info">
                <h4>Maestro del Truco</h4>
                <p>Llama truco 10 veces</p>
                <span className={`achievement-status ${(stats?.trucosCalled || 0) >= 10 ? 'completed' : 'pending'}`}>
                  {(stats?.trucosCalled || 0) >= 10 ? '✅ Completado' : '⏳ Pendiente'}
                </span>
              </div>
            </div>
            
            <div className="achievement">
              <span className="achievement-icon">👑</span>
              <div className="achievement-info">
                <h4>Invencible</h4>
                <p>Gana 5 partidas seguidas</p>
                <span className="achievement-status pending">⏳ Pendiente</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
