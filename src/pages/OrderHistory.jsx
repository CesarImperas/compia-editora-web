import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Clock, CheckCircle, Truck } from '../components/Icons';
import API_URL from '../libs/api';

const ORDERS_FALLBACK = [
  { id:'CP-12345001', userId:'client1', total:144.9, status:'entregue', createdAt:'2024-06-01', items:[{title:'Aprendizado de Máquina Prático',format:'ebook',quantity:1,price:49.9},{title:'Blockchain e Smart Contracts',format:'physical',quantity:1,price:85}] },
  { id:'CP-12345002', userId:'client1', total:55, status:'em_transito', createdAt:'2024-06-10', items:[{title:'Cibersegurança Ofensiva: Pentest',format:'ebook',quantity:1,price:55}] },
  { id:'CP-12345003', userId:'client2', total:119, status:'processando', createdAt:'2024-06-15', items:[{title:'Redes Neurais e Deep Learning',format:'kit',quantity:1,price:119}] },
];

const STATUS_CONFIG = {
  processando: { label: 'Processando', icon: <Clock size={14} />, cls: 'status-processing' },
  em_transito: { label: 'Em Trânsito', icon: <Truck size={14} />, cls: 'status-transit' },
  entregue:    { label: 'Entregue',    icon: <CheckCircle size={14} />, cls: 'status-delivered' },
};

const OrderHistory = () => {
  const { user, isAdmin, isVendedor } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const r = await axios.get(`${API_URL}/orders`);
        const filtered = (isAdmin || isVendedor) ? r.data : r.data.filter(o => o.userId === user?.id);
        setOrders(filtered);
      } catch {
        const fallback = (isAdmin || isVendedor) ? ORDERS_FALLBACK : ORDERS_FALLBACK.filter(o => o.userId === user?.id || true);
        setOrders(fallback);
      } finally { setLoading(false); }
    };
    fetchOrders();
  }, [user, isAdmin, isVendedor]);

  if (loading) return <div className="loading-wrapper"><div className="loading-spinner"></div><p>Carregando pedidos...</p></div>;

  return (
    <div className="orders-container fade-in">
      <h1 className="page-title">{(isAdmin || isVendedor) ? 'Todos os Pedidos' : 'Meus Pedidos'}</h1>
      {orders.length === 0 ? (
        <div className="no-results-box"><h3>Nenhum pedido encontrado</h3></div>
      ) : (
        <div className="orders-list">
          {orders.map(order => {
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
                    <strong className="order-total">R$ {Number(order.total).toFixed(2).replace('.',',')}</strong>
                    <span className="expand-arrow">{isOpen ? '▲' : '▼'}</span>
                  </div>
                </div>
                {isOpen && (
                  <div className="order-items-list">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="order-item-row">
                        <span className="order-item-title">{item.title}</span>
                        <span className="order-item-format">{
                          item.format === 'ebook' ? '📱' : item.format === 'physical' ? '📖' : '📦'
                        } {item.format === 'ebook' ? 'E-book' : item.format === 'physical' ? 'Impresso' : 'Kit'}</span>
                        <span className="order-item-qty">×{item.quantity}</span>
                        <span className="order-item-price">R$ {Number(item.price * item.quantity).toFixed(2).replace('.',',')}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
