import { createContext, useContext, useState } from 'react';
import { logEvent } from '../libs/logger';

/* eslint-disable react-refresh/only-export-components */

const AuthContext = createContext();

const MOCK_PROFILES = {
  cliente: {
    id: 'cli_1',
    name: 'Cliente Comprador',
    email: 'cliente@email.com',
    role: 'cliente'
  },
  vendedor: {
    id: 'vend_1',
    name: 'Matheus Galdino',
    email: 'vendedor@compia.com',
    role: 'vendedor'
  },
  editor: {
    id: 'edit_1',
    name: 'Demetrio Editor',
    email: 'editor@compia.com',
    role: 'editor'
  },
  admin: {
    id: 'adm_1',
    name: 'Caio Admin',
    email: 'admin@compia.com',
    role: 'admin'
  }
};

export const AuthProvider = ({ children }) => {
  // Inicializa com dados persistidos no localStorage para evitar deslogar no refresh
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('compia_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = (email, _password) => {
    const lowerEmail = email.toLowerCase().trim();
    let selectedProfile;

    if (lowerEmail === 'admin@compia.com') {
      selectedProfile = MOCK_PROFILES.admin;
    } else if (lowerEmail === 'editor@compia.com') {
      selectedProfile = MOCK_PROFILES.editor;
    } else if (lowerEmail === 'vendedor@compia.com') {
      selectedProfile = MOCK_PROFILES.vendedor;
    } else if (lowerEmail === 'cliente@email.com') {
      selectedProfile = MOCK_PROFILES.cliente;
    } else {
      // Procura usuários cadastrados via signup
      const savedUsers = JSON.parse(localStorage.getItem('compia_users_db') || '[]');
      const foundUser = savedUsers.find(u => u.email === lowerEmail);
      if (foundUser) {
        selectedProfile = foundUser;
      } else {
        logEvent({ type: 'auth', action: `Tentativa de login falhou: ${lowerEmail}`, user: 'anônimo', role: '-' });
        throw new Error('Usuário não encontrado. Verifique o e-mail ou crie uma conta.');
      }
    }

    setUser(selectedProfile);
    localStorage.setItem('compia_user', JSON.stringify(selectedProfile));
    logEvent({ type: 'auth', action: 'Login realizado', user: selectedProfile.name, role: selectedProfile.role });
    return selectedProfile;
  };

  const signup = (name, email, _password) => {
    const lowerEmail = email.toLowerCase().trim();
    const newUser = {
      id: `usr_${Date.now()}`,
      name,
      email: lowerEmail,
      role: 'cliente'  // Signup sempre cria conta de cliente
    };
    const savedUsers = JSON.parse(localStorage.getItem('compia_users_db') || '[]');
    savedUsers.push(newUser);
    localStorage.setItem('compia_users_db', JSON.stringify(savedUsers));

    setUser(newUser);
    localStorage.setItem('compia_user', JSON.stringify(newUser));
    logEvent({ type: 'auth', action: `Novo cadastro de cliente: ${name}`, user: name, role: 'cliente' });
    return newUser;
  };

  const logout = () => {
    logEvent({ type: 'auth', action: 'Logout realizado', user: user?.name, role: user?.role });
    setUser(null);
    localStorage.removeItem('compia_user');
  };

  const isVendedor = user?.role === 'vendedor';
  const isEditor = user?.role === 'editor';
  const isAdmin = user?.role === 'admin';

  // Permissões de controle
  const hasAdminAccess = user ? (isAdmin || isEditor || isVendedor) : false;

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isVendedor, isEditor, isAdmin, hasAdminAccess }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
