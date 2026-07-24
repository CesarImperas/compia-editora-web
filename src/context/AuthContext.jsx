import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

const MOCK_PROFILES = {
  vendedor: {
    id: 'vend_1',
    name: 'Matheus Galdino',
    email: 'vendedor@compia.com',
    role: 'vendedor'
  },
  editor: {
    id: 'edit_1',
    name: 'Edgar Editor',
    email: 'editor@compia.com',
    role: 'editor'
  },
  admin: {
    id: 'adm_1',
    name: 'Adriana Admin',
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

  const login = (email, password) => {
    const lowerEmail = email.toLowerCase().trim();
    let selectedProfile = null;

    if (lowerEmail === 'admin@compia.com') {
      selectedProfile = MOCK_PROFILES.admin;
    } else if (lowerEmail === 'editor@compia.com') {
      selectedProfile = MOCK_PROFILES.editor;
    } else if (lowerEmail === 'vendedor@compia.com') {
      selectedProfile = MOCK_PROFILES.vendedor;
    } else {
      // Qualquer outro e-mail entra como cliente comprador
      selectedProfile = {
        id: 'cust_1',
        name: email.split('@')[0].replace(/[^a-zA-Z]/g, ' '),
        email: lowerEmail,
        role: 'client'
      };
    }

    setUser(selectedProfile);
    localStorage.setItem('compia_user', JSON.stringify(selectedProfile));
    return selectedProfile;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('compia_user');
  };

  const isClient = user?.role === 'client';
  const isVendedor = user?.role === 'vendedor';
  const isEditor = user?.role === 'editor';
  const isAdmin = user?.role === 'admin';

  // Permissões de controle
  const hasAdminAccess = user ? (isAdmin || isEditor || isVendedor) : false;

  return (
    <AuthContext.Provider value={{ user, login, logout, isClient, isVendedor, isEditor, isAdmin, hasAdminAccess }}>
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
