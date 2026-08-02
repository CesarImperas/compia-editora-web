import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { logEvent } from '../libs/logger';
import { CheckCircle, ShieldCheck, Download } from '../components/Icons';

/* ── Card brand SVG badges ─────────────────────────────── */
const VisaBadge = () => (
  <svg width="44" height="28" viewBox="0 0 44 28" style={{ borderRadius: 4, border: '1px solid #ddd' }}>
    <rect width="44" height="28" fill="#1a1f71" />
    <text x="22" y="19" textAnchor="middle" fill="#f7b600" fontSize="13" fontWeight="bold" fontFamily="Arial">VISA</text>
  </svg>
);
const MasterBadge = () => (
  <svg width="44" height="28" viewBox="0 0 44 28" style={{ borderRadius: 4, border: '1px solid #ddd' }}>
    <rect width="44" height="28" fill="#fff" />
    <circle cx="16" cy="14" r="10" fill="#eb001b" />
    <circle cx="28" cy="14" r="10" fill="#f79e1b" />
    <path d="M22 6.8a10 10 0 0 1 0 14.4A10 10 0 0 1 22 6.8z" fill="#ff5f00" />
  </svg>
);
const EloBadge = () => (
  <svg width="44" height="28" viewBox="0 0 44 28" style={{ borderRadius: 4, border: '1px solid #ddd' }}>
    <rect width="44" height="28" fill="#000" />
    <text x="22" y="19" textAnchor="middle" fill="#ffcb05" fontSize="12" fontWeight="bold" fontFamily="Arial">elo</text>
  </svg>
);
const AmexBadge = () => (
  <svg width="44" height="28" viewBox="0 0 44 28" style={{ borderRadius: 4, border: '1px solid #ddd' }}>
    <rect width="44" height="28" fill="#007bc1" />
    <text x="22" y="19" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="bold" fontFamily="Arial">AMEX</text>
  </svg>
);

/* ── Realistic PIX QR Code (SVG mosaic) ─────────────────── */
const PixQRCode = () => {
  const pattern = [
    [1,1,1,1,1,1,1,0,1,0,0,0,1,0,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,1,0,0,1,1,0,0,0,1,0,0,0,0,0,1],
    [1,0,1,1,1,0,1,0,1,0,1,1,0,0,1,0,1,1,1,0,1],
    [1,0,1,1,1,0,1,0,0,1,0,0,1,0,1,0,1,1,1,0,1],
    [1,0,1,1,1,0,1,0,1,1,0,1,1,0,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,1,0,0,0,1,1,0,0,1,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,0,1,0,1,0,1,0,1,1,1,1,1,1,1],
    [0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0],
    [1,0,1,1,0,1,1,1,0,1,1,0,1,1,0,1,0,1,1,0,1],
    [0,1,0,0,1,0,0,1,1,0,0,1,0,1,1,0,0,1,0,1,0],
    [1,1,0,1,1,0,1,0,1,1,0,1,1,0,0,1,0,0,1,1,1],
    [0,0,1,0,0,1,0,1,0,0,1,0,0,1,0,0,1,0,0,0,0],
    [1,0,1,0,1,0,1,1,0,0,1,1,0,0,1,1,0,0,1,0,1],
    [0,0,0,0,0,0,0,0,1,0,1,0,0,1,0,0,1,0,0,1,0],
    [1,1,1,1,1,1,1,0,1,0,0,1,0,1,1,0,1,0,1,0,1],
    [1,0,0,0,0,0,1,0,0,1,1,0,1,0,0,1,0,0,0,1,0],
    [1,0,1,1,1,0,1,0,1,0,1,0,0,1,0,1,1,0,1,0,1],
    [1,0,1,1,1,0,1,0,0,1,0,1,0,0,1,0,0,1,0,1,1],
    [1,0,1,1,1,0,1,0,1,1,0,0,1,0,0,0,1,1,0,1,0],
    [1,0,0,0,0,0,1,0,0,0,1,0,0,1,1,0,0,0,0,1,1],
    [1,1,1,1,1,1,1,0,1,0,0,1,0,1,0,1,0,1,0,1,0],
  ];
  const cell = 8;
  const size = 21 * cell;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: 'block', margin: '0 auto' }}>
      <rect width={size} height={size} fill="white" />
      {pattern.map((row, r) =>
        row.map((bit, c) =>
          bit ? <rect key={`${r}-${c}`} x={c * cell} y={r * cell} width={cell} height={cell} fill="#1a1a1a" /> : null
        )
      )}
    </svg>
  );
};

/* ── Gateway Logos ──────────────────────────────────────── */
const GatewayLogos = () => (
  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '12px' }}>
    <span style={{ fontSize: '0.72rem', color: 'var(--color-ink-muted)' }}>Processado por:</span>
    {['PagSeguro', 'Mercado Pago', 'Stripe'].map(name => (
      <span key={name} style={{
        fontSize: '0.68rem', fontWeight: '700', padding: '2px 6px',
        border: '1px solid var(--color-border)', borderRadius: '4px',
        color: 'var(--color-coffee)', background: 'var(--color-coffee-light)'
      }}>{name}</span>
    ))}
  </div>
);

/* ─────────────────────────────────────────────────────── */
const Payment = () => {
  const { cart, getCartTotal, placeOrder } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [completedOrder, setCompletedOrder] = useState(null);
  const [processing, setProcessing] = useState(false);
  
  // Form states
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [validationError, setValidationError] = useState('');

  const formatPrice = v => `R$ ${Number(v).toFixed(2).replace('.', ',')}`;

  // If cart is empty, redirect back
  React.useEffect(() => {
    if (cart.length === 0 && !completedOrder) {
      navigate('/carrinho');
    }
  }, [cart, navigate, completedOrder]);

  const validateCard = () => {
    const rawNumber = cardNumber.replace(/\s/g, '');
    if (rawNumber.length !== 16) {
      return 'O número do cartão deve conter 16 dígitos.';
    }
    if (cardName.trim().length < 3) {
      return 'Por favor, insira o nome completo como impresso no cartão.';
    }
    const expiryRegex = /^(0[1-9]|1[0-2])\/([0-9]{2})$/;
    if (!expiryRegex.test(cardExpiry)) {
      return 'A validade do cartão deve estar no formato MM/AA.';
    }
    if (cardCVV.length < 3 || cardCVV.length > 4) {
      return 'O código CVV deve conter 3 ou 4 dígitos.';
    }
    return '';
  };

  const handlePayment = (e) => {
    e.preventDefault();
    setValidationError('');

    if (paymentMethod === 'credit_card') {
      const errorMsg = validateCard();
      if (errorMsg) {
        setValidationError(errorMsg);
        return;
      }
    }

    setProcessing(true);
    setTimeout(() => {
      const order = placeOrder(user.id, user.name, user.role);
      if (order) {
        logEvent({
          type: 'payment',
          action: `Pagamento via ${paymentMethod === 'pix' ? 'PIX' : 'Cartão de Crédito'} aprovado para o pedido ${order.id} — R$ ${order.total.toFixed(2)}`,
          user: user.name,
          role: user.role,
        });
        setCompletedOrder(order);
      }
      setProcessing(false);
    }, 2000);
  };

  // Format card number with spaces
  const handleCardNumberChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
    setCardNumber(raw.replace(/(.{4})/g, '$1 ').trim());
  };

  // Format expiry MM/AA
  const handleExpiryChange = (e) => {
    let raw = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (raw.length > 2) {
      raw = `${raw.slice(0, 2)}/${raw.slice(2)}`;
    }
    setCardExpiry(raw);
  };

  if (completedOrder) {
    const ebookItems = completedOrder.items?.filter(i => i.format === 'ebook') || [];
    return (
      <div className="cart-success-container fade-in" style={{ textAlign: 'center', padding: '40px 20px', maxWidth: '560px', margin: '0 auto' }}>
        <CheckCircle size={70} style={{ color: 'var(--color-coffee)', marginBottom: '1.2rem' }} />
        <h2 style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>Pagamento Aprovado!</h2>
        <p className="order-id-badge" style={{ display: 'inline-block', margin: '0.5rem 0' }}>
          Pedido #{completedOrder.id}
        </p>
        <p style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--color-coffee)' }}>
          {formatPrice(completedOrder.total)}
        </p>
        <p style={{ color: 'var(--color-ink-muted)', marginTop: '0.5rem', fontSize: '0.85rem' }}>
          Você pode acompanhar seus pedidos na seção Minha Conta.
        </p>

        {ebookItems.length > 0 && (
          <div style={{
            marginTop: '1.2rem', padding: '12px 16px',
            background: 'var(--color-coffee-light)', borderRadius: '8px',
            border: '1px dashed var(--color-coffee)', textAlign: 'left'
          }}>
            <p style={{ fontWeight: '700', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
              <Download size={14} /> E-books disponíveis para download:
            </p>
            {ebookItems.map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                <span style={{ fontSize: '0.8rem' }}>{item.title}</span>
                <a
                  href="#download-simulado"
                  onClick={e => { e.preventDefault(); alert(`Download de "${item.title}" iniciado!`); }}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: '4px',
                    background: 'var(--color-coffee)', color: '#fff',
                    padding: '3px 10px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '600'
                  }}
                >
                  <Download size={10} /> Baixar
                </a>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '1.5rem', flexWrap: 'wrap' }}>
          <Link to="/" className="btn-coffee">Voltar à Loja</Link>
          <Link to="/minha-conta" className="btn-outline-coffee">Meus Pedidos</Link>
        </div>
      </div>
    );
  }

  const total = getCartTotal();

  return (
    <div className="fade-in" style={{ maxWidth: '800px', margin: '20px auto', padding: '0 15px' }}>
      <h1 className="page-title" style={{ textAlign: 'center', marginBottom: '4px' }}>Finalizar Pagamento</h1>
      <p style={{ textAlign: 'center', color: 'var(--color-ink-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
        Ambiente seguro com criptografia SSL
      </p>

      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {/* ── Formulário ── */}
        <div className="login-card" style={{ flex: '1', minWidth: '300px', padding: '24px' }}>
          <GatewayLogos />

          {/* Método de Pagamento */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            {[
              { key: 'credit_card', label: 'Cartão de Crédito' },
              { key: 'pix', label: 'PIX' },
            ].map(m => (
              <button
                key={m.key}
                type="button"
                className={`shipping-mode-btn ${paymentMethod === m.key ? 'active' : ''}`}
                onClick={() => setPaymentMethod(m.key)}
                style={{ padding: '0px', flex: 1, fontSize: '0.82rem', height: '36px' }}
              >
                {m.label}
              </button>
            ))}
          </div>

          {validationError && (
            <div className="login-error-banner" style={{ marginBottom: '16px', padding: '10px', fontSize: '0.82rem' }}>
              {validationError}
            </div>
          )}

          <form onSubmit={handlePayment}>
            {paymentMethod === 'credit_card' && (
              <div className="fade-in">
                {/* Bandeiras aceitas */}
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--color-ink-muted)' }}>Bandeiras aceitas:</span>
                  <VisaBadge />
                  <MasterBadge />
                  <EloBadge />
                  <AmexBadge />
                </div>

                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '0.8rem', marginBottom: '4px', display: 'block' }}>Número do Cartão:</label>
                  <input
                    type="text"
                    placeholder="0000 0000 0000 0000"
                    className="login-input"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    required
                    maxLength="19"
                    style={{ letterSpacing: '1px', fontFamily: 'monospace', height: '36px', padding: '0 10px' }}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '0.8rem', marginBottom: '4px', display: 'block' }}>Nome no Cartão:</label>
                  <input
                    type="text"
                    placeholder="Como impresso no cartão"
                    className="login-input"
                    value={cardName}
                    onChange={e => setCardName(e.target.value)}
                    required
                    style={{ height: '36px', padding: '0 10px' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                  <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                    <label style={{ fontSize: '0.8rem', marginBottom: '4px', display: 'block' }}>Validade (MM/AA):</label>
                    <input
                      type="text"
                      placeholder="MM/AA"
                      className="login-input"
                      value={cardExpiry}
                      onChange={handleExpiryChange}
                      required
                      maxLength="5"
                      style={{ height: '36px', padding: '0 10px', textAlign: 'center' }}
                    />
                  </div>
                  <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                    <label style={{ fontSize: '0.8rem', marginBottom: '4px', display: 'block' }}>CVV:</label>
                    <input
                      type="password"
                      placeholder="Val"
                      className="login-input"
                      value={cardCVV}
                      onChange={e => setCardCVV(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      required
                      maxLength="4"
                      style={{ height: '36px', padding: '0 10px', textAlign: 'center' }}
                    />
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '0.8rem', marginBottom: '4px', display: 'block' }}>Parcelas:</label>
                  <select className="login-input" style={{ backgroundColor: 'var(--color-white)', height: '36px', padding: '0 10px' }}>
                    <option>1x de {formatPrice(total)} (sem juros)</option>
                    <option>2x de {formatPrice(total / 2)} (sem juros)</option>
                    <option>3x de {formatPrice(total / 3)} (sem juros)</option>
                    <option>6x de {formatPrice(total / 6)} (com juros)</option>
                    <option>12x de {formatPrice(total / 12)} (com juros)</option>
                  </select>
                </div>
              </div>
            )}

            {paymentMethod === 'pix' && (
              <div className="fade-in" style={{ textAlign: 'center' }}>
                <div style={{
                  padding: '12px', border: '1px dashed var(--color-border)',
                  borderRadius: '8px', marginBottom: '12px', background: '#fafafa'
                }}>
                  <p style={{ fontWeight: '600', marginBottom: '10px', fontSize: '0.85rem' }}>
                    Escaneie o QR Code com seu app do banco
                  </p>
                  <div style={{ display: 'inline-block', padding: '8px', background: '#fff', borderRadius: '6px', boxShadow: '0 1px 6px rgba(0,0,0,0.05)' }}>
                    <PixQRCode />
                  </div>
                  <p style={{ fontSize: '0.7rem', color: 'var(--color-ink-muted)', marginTop: '8px' }}>
                    QR Code válido por 30 minutos
                  </p>
                </div>

                <div style={{ textAlign: 'left' }}>
                  <p style={{ fontWeight: '600', fontSize: '0.8rem', marginBottom: '4px' }}>
                    Pix Copia e Cola:
                  </p>
                  <div style={{ position: 'relative' }}>
                    <code style={{
                      display: 'block', padding: '8px 44px 8px 8px',
                      background: '#f0f0f0', borderRadius: '6px', fontSize: '0.68rem',
                      wordBreak: 'break-all', lineHeight: '1.4',
                      border: '1px solid var(--color-border)'
                    }}>
                      00020126580014br.gov.bcb.pix0136a1b2c3d4-e5f6-7890-abcd-ef1234567890520400005303986540{total.toFixed(2)}5802BR5913COMPIA EDITOR6013Campina Grande62070503***6304ABCD
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(`00020126580014br.gov.bcb.pix0136a1b2c3d4-e5f6-7890-abcd-ef1234567890520400005303986540${total.toFixed(2)}5802BR5913COMPIA EDITOR6013Campina Grande62070503***6304ABCD`);
                        alert('Chave PIX copiada!');
                      }}
                      style={{
                        position: 'absolute', top: '6px', right: '6px',
                        background: 'var(--color-coffee)', color: '#fff',
                        border: 'none', borderRadius: '4px', padding: '2px 6px',
                        fontSize: '0.65rem', cursor: 'pointer'
                      }}
                    >Copiar</button>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn-coffee"
              style={{ width: '100%', padding: '12px', fontSize: '0.92rem', marginTop: '16px' }}
              disabled={processing}
            >
              {processing
                ? 'Processando pagamento...'
                : paymentMethod === 'pix'
                  ? `Confirmar Pagamento PIX — ${formatPrice(total)}`
                  : `Pagar ${formatPrice(total)}`
              }
            </button>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', marginTop: '10px', fontSize: '0.72rem', color: 'var(--color-ink-muted)' }}>
              <ShieldCheck size={12} />
              Pagamento criptografado com SSL/TLS 256-bit
            </div>
          </form>
        </div>

        {/* ── Resumo lateral ── */}
        <div className="cart-summary-card" style={{ flex: '0.45', minWidth: '240px', padding: '20px' }}>
          <h3 style={{ marginBottom: '12px', fontSize: '1rem' }}>Resumo da Compra</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {cart.map(item => (
              <div key={item.cartItemId} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', gap: '8px' }}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', flex: 1 }}>
                  {item.quantity}x {item.title}
                </span>
                <span style={{ whiteSpace: 'nowrap', fontWeight: '600' }}>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <hr style={{ border: 'none', borderTop: '1px dashed var(--color-border)', margin: '10px 0' }} />
          <div className="summary-row total-row" style={{ paddingDesc: 0 }}>
            <span>Total a Pagar</span>
            <span className="total-value" style={{ fontSize: '1.05rem' }}>{formatPrice(total)}</span>
          </div>
          <div style={{ marginTop: '10px', fontSize: '0.72rem', color: 'var(--color-ink-muted)', lineHeight: '1.5' }}>
            E-books disponíveis imediatamente após pagamento<br />
            Físicos enviados em até 2 dias úteis
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;
