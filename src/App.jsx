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
import Signup from './pages/Signup';
import AdminPanel from './pages/AdminPanel';
import MyAccount from './pages/MyAccount';
import Payment from './pages/Payment';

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
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              {/* Rotas Protegidas (visíveis apenas após logar) */}
              <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
              <Route path="/produto/:id" element={<ProtectedRoute><ProductDetail /></ProtectedRoute>} />
              <Route path="/carrinho" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
              <Route path="/pagamento" element={<ProtectedRoute><Payment /></ProtectedRoute>} />

              {/* Rota Protegida: Minha Conta */}
              <Route
                path="/minha-conta"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'editor', 'vendedor', 'cliente']}>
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
