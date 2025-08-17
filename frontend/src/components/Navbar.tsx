import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          🎮 Truco Argentino
        </Link>
        
        <div className="navbar-menu">
          <Link 
            to="/" 
            className={`navbar-item ${location.pathname === '/' ? 'active' : ''}`}
          >
            🏠 Inicio
          </Link>
          
          <Link 
            to="/lobby" 
            className={`navbar-item ${location.pathname === '/lobby' ? 'active' : ''}`}
          >
            🎯 Lobby
          </Link>
          
          <Link 
            to="/profile" 
            className={`navbar-item ${location.pathname === '/profile' ? 'active' : ''}`}
          >
            👤 Perfil
          </Link>
        </div>

        <div className="navbar-user">
          <span className="username">¡Hola, {user.username}!</span>
          <button onClick={handleLogout} className="logout-btn">
            🚪 Salir
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
