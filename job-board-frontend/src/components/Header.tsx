import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, LogOut, User, LayoutDashboard, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './Button';
import './Header.css';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header glass">
      <div className="container header-container">
        <Link to="/" className="logo">
          <div className="logo-icon">
            <Briefcase size={24} />
          </div>
          <span className="logo-text">Hire<span>Sphere</span></span>
        </Link>

        <nav className="nav">
          <Link to="/" className="nav-link">Find Jobs</Link>
          <Link to="/companies" className="nav-link">Companies</Link>
          {user && (
             <Link to="/dashboard" className="nav-link">Dashboard</Link>
          )}
        </nav>

        <div className="header-actions">
          {user ? (
            <div className="user-menu">
              <div className="user-info">
                <span className="user-role">{user.role.replace('_', ' ')}</span>
                <span className="user-name">{user.username}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="logout-btn">
                <LogOut size={18} />
              </Button>
            </div>
          ) : (
            <div className="auth-btns">
              <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>Log In</Button>
              <Button variant="primary" size="sm" onClick={() => navigate('/register')}>Sign Up</Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
