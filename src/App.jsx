import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Páginas
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Login from './pages/Login';
import AdminPanel from './pages/AdminPanel';
import MyAccount from './pages/MyAccount';

import './App.css';

// Componente para Proteger Rotas Restritas
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <Navbar />
          <main className="main-content">
            <Routes>
              {/* Rotas Públicas */}
              <Route path="/" element={<Home />} />
              <Route path="/produto/:id" element={<ProductDetail />} />
              <Route path="/carrinho" element={<Cart />} />
              <Route path="/login" element={<Login />} />

              {/* Rota Protegida: Minha Conta */}
              <Route
                path="/minha-conta"
                element={
                  <ProtectedRoute allowedRoles={['client', 'admin', 'editor', 'vendedor']}>
                    <MyAccount />
                  </ProtectedRoute>
                }
              />

              {/* Rotas Protegidas da Administração */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'editor', 'vendedor']}>
                    <AdminPanel />
                  </ProtectedRoute>
                }
              />

              {/* Rota Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
