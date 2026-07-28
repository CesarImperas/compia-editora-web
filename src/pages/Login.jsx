import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, User } from '../components/Icons';

const Login = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Redireciona o usuário para onde ele tentava ir antes, ou para a home
  const from = location.state?.from?.pathname || '/';

  // Se o usuário já estiver logado, redireciona imediatamente
  React.useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Por favor, informe seu e-mail.');
      return;
    }

    try {
      login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Falha ao autenticar. Verifique suas credenciais.');
    }
  };

  const handleShortcutLogin = (shortcutEmail) => {
    setEmail(shortcutEmail);
    setPassword('senha123');
  };

  return (
    <div className="login-container fade-in">
      <div className="login-card">
        <div className="login-header">
          <ShieldCheck size={48} className="login-logo-icon" />
          <h2 className="login-title">Acesso à Editora</h2>
          <p className="login-subtitle">Entre com suas credenciais acadêmicas ou use os atalhos rápidos abaixo.</p>
        </div>

        {error && <div className="login-error-banner">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Endereço de E-mail:</label>
            <input 
              type="email" 
              placeholder="exemplo@email.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="login-input"
              required
            />
          </div>

          <div className="form-group">
            <label>Senha de Acesso:</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="login-input"
              required
            />
          </div>

          <button type="submit" className="btn-login-submit">
            Entrar no Sistema
          </button>
          
          <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem' }}>
            Não tem uma conta? <a href="/signup" style={{ fontWeight: '600' }}>Criar conta</a>
          </div>
        </form>

        <div className="login-shortcuts-section">
          <h3 className="shortcuts-title">Perfis de Teste (Clique para entrar)</h3>
          <div className="shortcuts-grid">
            <button
              onClick={() => handleShortcutLogin('cliente@email.com')}
              className="shortcut-card-btn client-shortcut"
            >
              <User size={18} />
              <div className="shortcut-text">
                <strong>Cliente Comprador</strong>
                <span>cliente@email.com</span>
              </div>
            </button>

            <button
              onClick={() => handleShortcutLogin('vendedor@compia.com')}
              className="shortcut-card-btn seller-shortcut"
            >
              <ShieldCheck size={18} />
              <div className="shortcut-text">
                <strong>Vendedor Comercial</strong>
                <span>vendedor@compia.com</span>
              </div>
            </button>

            <button 
              onClick={() => handleShortcutLogin('editor@compia.com')} 
              className="shortcut-card-btn editor-shortcut"
            >
              <ShieldCheck size={18} />
              <div className="shortcut-text">
                <strong>Editor de Conteúdo</strong>
                <span>editor@compia.com</span>
              </div>
            </button>

            <button 
              onClick={() => handleShortcutLogin('admin@compia.com')} 
              className="shortcut-card-btn admin-shortcut"
            >
              <ShieldCheck size={18} />
              <div className="shortcut-text">
                <strong>Administrador Geral</strong>
                <span>admin@compia.com</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
