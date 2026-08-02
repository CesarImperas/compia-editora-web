import React from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { BookOpen, ShoppingCart } from './Icons';

const Navbar = () => {
  const { getCartCount } = useCart();
  const { user, logout, hasAdminAccess } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar-container">
      <div className="main-navbar">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <BookOpen className="logo-icon" size={24} />
          <div className="logo-text">
            <span className="brand-name">COMPIA</span>
          </div>
        </Link>

        {/* Links principais */}
        {!isAuthPage && (
          <nav className="nav-links">
            <NavLink 
              to="/" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Catálogo
            </NavLink>

            {user && (
              <NavLink 
                to="/minha-conta" 
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Minha Conta
              </NavLink>
            )}

            {hasAdminAccess && (
              <NavLink 
                to="/admin" 
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''} admin-nav-link`}
              >
                Painel Admin
              </NavLink>
            )}
          </nav>
        )}

        {/* Ações da direita: Auth e Carrinho */}
        {!isAuthPage && (
          <div className="navbar-actions">
            {user ? (
              <div className="user-nav-menu">
                <span className="user-greeting">
                  <strong>{user.name.split(' ')[0]}</strong>
                  <span className="role-tag-navbar">{user.role}</span>
                </span>
                <button onClick={handleLogout} className="btn-logout-nav">
                  Sair
                </button>
              </div>
            ) : (
              <Link to="/login" className="btn-login-nav">
                Entrar
              </Link>
            )}

            <Link to="/carrinho" className="cart-badge-container" aria-label="Carrinho">
              <div className="cart-icon-wrapper">
                <ShoppingCart size={20} />
                {getCartCount() > 0 && (
                  <span className="cart-counter-badge">{getCartCount()}</span>
                )}
              </div>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
