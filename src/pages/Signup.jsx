import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck } from '../components/Icons';

const Signup = () => {
  const { signup, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const from = location.state?.from?.pathname || '/';

  React.useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    try {
      signup(name, email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Falha ao criar conta. Tente novamente.');
    }
  };

  return (
    <div className="login-container fade-in">
      <div className="login-card">
        <div className="login-header">
          <ShieldCheck size={48} className="login-logo-icon" />
          <h2 className="login-title">Criar Conta</h2>
          <p className="login-subtitle">Preencha os dados abaixo para criar sua conta na editora.</p>
        </div>

        {error && <div className="login-error-banner">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Nome Completo:</label>
            <input 
              type="text" 
              placeholder="Seu Nome" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="login-input"
              required
            />
          </div>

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
          
          {/* sem seletor de perfil — todos os cadastros são de cliente */}

          <button type="submit" className="btn-login-submit">
            Criar Conta
          </button>
          
          <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem' }}>
            Já tem uma conta? <a href="/login" style={{ fontWeight: '600' }}>Entrar</a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Signup;
