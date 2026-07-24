import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Plus, Minus, Trash, Truck, CheckCircle } from '../components/Icons';

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, clearCart,
          calculateShipping, selectShippingOption, setRetirada,
          shippingCep, shippingCost, shippingEta, shippingType, shippingRegion, shippingQuotes,
          getCartSubtotal, getCartTotal, placeOrder } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cepInput, setCepInput] = useState('');
  const [cepError, setCepError] = useState('');
  const [cepLoading, setCepLoading] = useState(false);
  const [shippingMode, setShippingMode] = useState('retirada');
  const [completedOrder, setCompletedOrder] = useState(null);

  const formatPrice = v => `R$ ${Number(v).toFixed(2).replace('.', ',')}`;
  const formatCep = v => v.replace(/\D/g,'').replace(/(\d{5})(\d{1,3})/,'$1-$2').slice(0,9);

  const handleCepChange = e => setCepInput(formatCep(e.target.value));

  const handleModeChange = (mode) => {
    setShippingMode(mode);
    if (mode === 'retirada') {
      setRetirada();
      setCepError('');
    } else {
      setShippingType('');
      setShippingCost(null);
      setShippingEta(null);
    }
  };

  const handleCalcShipping = async () => {
    setCepError('');
    setCepLoading(true);
    try {
      await calculateShipping(cepInput);
    } catch(e) {
      setCepError(e.message);
    } finally {
      setCepLoading(false);
    }
  };

  const handleSelectQuote = (quote) => {
    selectShippingOption(quote);
  };

  const handleCheckout = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    const order = placeOrder(user.id, user.name);
    if (order) {
      setCompletedOrder(order);
    }
  };

  if (completedOrder) {
    return (
      <div className="cart-success-container fade-in">
        <CheckCircle size={60} style={{ color: 'var(--color-coffee)', marginBottom: '1rem' }} />
        <h2>Pedido Confirmado!</h2>
        <p className="order-id-badge">Pedido #{completedOrder.id}</p>
        <p>Valor total: {formatPrice(completedOrder.total)}</p>
        <p style={{ color: 'var(--color-ink-muted)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
          Você pode acompanhar seus pedidos na seção Minha Conta.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '1.5rem', flexWrap: 'wrap' }}>
          <Link to="/" className="btn-coffee">Continuar Comprando</Link>
          <Link to="/minha-conta" className="btn-outline-coffee">Ver Meus Pedidos</Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="cart-empty-container fade-in">
        <ShoppingCartEmpty />
        <h2>Seu carrinho está vazio</h2>
        <p>Adicione livros do nosso catálogo!</p>
        <Link to="/" className="btn-coffee" style={{ display: 'inline-block', marginTop: '1rem' }}>Ver Catálogo</Link>
      </div>
    );
  }

  const subtotal = getCartSubtotal();
  const total = getCartTotal();

  return (
    <div className="cart-page-container fade-in">
      <h1 className="page-title">Carrinho de Compras</h1>
      <div className="cart-layout">
        <div className="cart-items-col">
          {cart.map(item => (
            <div key={item.cartItemId} className="cart-item-card">
              <img src={item.image} alt={item.title} className="cart-item-img" />
              <div className="cart-item-info">
                <p className="cart-item-title">{item.title}</p>
                <p className="cart-item-format">{
                  item.format === 'ebook' ? 'E-book' :
                  item.format === 'physical' ? 'Impresso' : 'Kit'
                }</p>
                <p className="cart-item-unit-price">{formatPrice(item.price)} /un.</p>
              </div>
              <div className="cart-qty-ctrl">
                <button onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)} className="qty-btn"><Minus size={14} /></button>
                <span className="qty-display">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)} className="qty-btn" disabled={item.quantity >= item.maxStock}><Plus size={14} /></button>
              </div>
              <div className="cart-item-total">{formatPrice(item.price * item.quantity)}</div>
              <button onClick={() => removeFromCart(item.cartItemId)} className="cart-remove-btn"><Trash size={16} /></button>
            </div>
          ))}
          <button onClick={clearCart} className="btn-outline-coffee clear-cart-btn">Limpar carrinho</button>
        </div>

        <div className="cart-summary-col">
          <div className="cart-summary-card">
            <h3>Resumo do Pedido</h3>
            <div className="summary-row"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>

            <div className="shipping-calc-section">
              <h4><Truck size={14} /> Envio</h4>
              <div className="shipping-mode-row">
                {[{v:'retirada',l:'Retirada'},{v:'frete',l:'Frete'}].map(m => (
                  <button key={m.v} onClick={() => handleModeChange(m.v)} className={`shipping-mode-btn ${shippingMode === m.v ? 'active' : ''}`}>{m.l}</button>
                ))}
              </div>

              {shippingMode === 'retirada' && (
                <div className="shipping-result" style={{ color: '#2d7a4f' }}>
                  Retirada gratuita em Campina Grande
                </div>
              )}

              {shippingMode === 'frete' && (
                <>
                  <div className="cep-row">
                    <input value={cepInput} onChange={handleCepChange} placeholder="00000-000" className="cep-input" maxLength={9} />
                    <button onClick={handleCalcShipping} className="btn-coffee cep-btn" disabled={cepLoading || cepInput.replace(/\D/g,'').length !== 8}>
                      {cepLoading ? 'Buscando...' : 'Calcular'}
                    </button>
                  </div>
                  {cepError && <p className="form-error">{cepError}</p>}

                  {shippingQuotes.length > 0 && (
                    <div className="shipping-quotes-list">
                      {shippingQuotes.map((q) => (
                        <button
                          key={q.service}
                          onClick={() => handleSelectQuote(q)}
                          className={`shipping-quote-card ${shippingType === q.service.toLowerCase() ? 'selected' : ''}`}
                        >
                          <span className="quote-service">{q.service}</span>
                          <span className="quote-price">{formatPrice(q.price)}</span>
                          <span className="quote-days">{q.days} dia{q.days > 1 ? 's' : ''} útil{q.days > 1 ? 'eis' : ''}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {shippingCost !== null && (
                    <div className="shipping-result">
                      {shippingType === 'pac' ? 'PAC' : 'SEDEX'} — {shippingRegion} — Prazo: {shippingEta} dia{shippingEta > 1 ? 's' : ''} útil{shippingEta > 1 ? 'eis' : ''}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="summary-row total-row"><span>Total</span><span className="total-value">{formatPrice(total)}</span></div>
            <button onClick={handleCheckout} className="btn-coffee checkout-btn">
              {user ? 'Finalizar Pedido' : 'Entrar para Comprar'}
            </button>
            <Link to="/" className="continue-shopping-link">Continuar comprando</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

const ShoppingCartEmpty = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--color-coffee-light)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '16px' }}>
    <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>
    <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
  </svg>
);

export default Cart;
