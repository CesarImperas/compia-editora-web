import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { User, Clock, CheckCircle, Truck, ClipboardList, Edit } from '../components/Icons';

const STATUS_CONFIG = {
  processando: { label: 'Processando', icon: <Clock size={14} />, cls: 'status-processing' },
  em_transito: { label: 'Em Trânsito', icon: <Truck size={14} />, cls: 'status-transit' },
  entregue:    { label: 'Entregue',    icon: <CheckCircle size={14} />, cls: 'status-delivered' },
};

const MyAccount = () => {
  const { user } = useAuth();
  const { orders, getOrdersByUser } = useCart();
  const [activeTab, setActiveTab] = useState('pedidos');
  const [expanded, setExpanded] = useState(null);

  const userOrders = user ? getOrdersByUser(user.id) : [];
  const formatPrice = v => `R$ ${Number(v).toFixed(2).replace('.', ',')}`;

  const roleLabels = {
    cliente: 'Cliente',
    admin: 'Administrador',
    editor: 'Editor',
    vendedor: 'Vendedor',
  };

  return (
    <div className="account-container fade-in">
      <div className="account-header">
        <div className="account-avatar">
          <User size={32} />
        </div>
        <div className="account-header-info">
          <h1 className="page-title">{user?.name}</h1>
          <p className="account-email">{user?.email}</p>
          <span className="account-role-badge">{roleLabels[user?.role] || user?.role}</span>
        </div>
      </div>

      <div className="account-tabs">
        <button
          className={`account-tab ${activeTab === 'pedidos' ? 'active' : ''}`}
          onClick={() => setActiveTab('pedidos')}
        >
          <ClipboardList size={16} /> Meus Pedidos ({userOrders.length})
        </button>
        <button
          className={`account-tab ${activeTab === 'dados' ? 'active' : ''}`}
          onClick={() => setActiveTab('dados')}
        >
          <Edit size={16} /> Dados Pessoais
        </button>
      </div>

      {activeTab === 'pedidos' && (
        <div className="account-section">
          {userOrders.length === 0 ? (
            <div className="no-results-box">
              <h3>Nenhum pedido realizado</h3>
              <p>Quando você finalizar uma compra, seus pedidos aparecerão aqui.</p>
            </div>
          ) : (
            <div className="orders-list">
              {userOrders.map(order => {
                const st = STATUS_CONFIG[order.status] || STATUS_CONFIG.processando;
                const isOpen = expanded === order.id;
                return (
                  <div key={order.id} className="order-card">
                    <div className="order-card-header" onClick={() => setExpanded(isOpen ? null : order.id)}>
                      <div>
                        <span className="order-id">#{order.id}</span>
                        <span className="order-date">{new Date(order.createdAt).toLocaleDateString('pt-BR')}</span>
                      </div>
                      <div className="order-header-right">
                        <span className={`status-pill ${st.cls}`}>{st.icon} {st.label}</span>
                        <strong className="order-total">{formatPrice(order.total)}</strong>
                        <span className="expand-arrow">{isOpen ? '\u25B2' : '\u25BC'}</span>
                      </div>
                    </div>
                    {isOpen && (
                      <div className="order-items-list">
                        {order.items?.map((item, idx) => (
                          <div key={idx} className="order-item-row">
                            {item.image && <img src={item.image} alt={item.title} className="order-item-thumb" />}
                            <span className="order-item-title">{item.title}</span>
                            <span className="order-item-format">
                              {item.format === 'ebook' ? 'E-book' : item.format === 'physical' ? 'Impresso' : 'Kit'}
                              {(item.format === 'physical' || item.format === 'kit') && (
                                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-ink-muted)', marginTop: '2px' }}>
                                  Previsão: {order.shippingEta ? `${order.shippingEta} dias úteis` : '5 dias úteis'}
                                </span>
                              )}
                            </span>
                            <span className="order-item-qty">x{item.quantity}</span>
                            <span className="order-item-price">{formatPrice(item.price * item.quantity)}</span>
                          </div>
                        ))}
                        <div className="order-summary-footer">
                          <span>Subtotal: {formatPrice(order.subtotal)}</span>
                          <span>Frete: {formatPrice(order.shippingCost)} ({order.shippingRegion})</span>
                          <strong>Total: {formatPrice(order.total)}</strong>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'dados' && (
        <div className="account-section">
          <div className="account-data-card">
            <div className="account-data-grid">
              <div className="account-data-item">
                <label>Nome completo</label>
                <p>{user?.name}</p>
              </div>
              <div className="account-data-item">
                <label>E-mail</label>
                <p>{user?.email}</p>
              </div>
              <div className="account-data-item">
                <label>Perfil</label>
                <p>{roleLabels[user?.role] || user?.role}</p>
              </div>
            </div>
            <p className="account-data-note">
              Os dados de perfil são gerenciados pelo sistema da editora. Para alterações, entre em contato com o suporte.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyAccount;
