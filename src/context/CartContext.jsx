import { createContext, useContext, useState, useEffect } from 'react';
import { calculateShippingOptions } from '../libs/shipping';
import { logEvent } from '../libs/logger';
import API_URL from '../libs/api';

/* eslint-disable react-refresh/only-export-components */

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('compia_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('compia_orders');
    return saved ? JSON.parse(saved) : [];
  });
  const [shippingCep, setShippingCep] = useState('');
  const [shippingCost, setShippingCost] = useState(null);
  const [shippingEta, setShippingEta] = useState(null);
  const [shippingType, setShippingType] = useState('');
  const [shippingRegion, setShippingRegion] = useState('');
  const [shippingQuotes, setShippingQuotes] = useState([]);

  useEffect(() => {
    localStorage.setItem('compia_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('compia_orders', JSON.stringify(orders));
  }, [orders]);

  const addToCart = (product, format) => {
    const price = product.prices[format];
    const cartItemId = `${product.id}_${format}`;
    setCart(prev => {
      const existing = prev.find(i => i.cartItemId === cartItemId);
      if (existing) {
        const maxStock = format !== 'ebook' ? product.stock[format] : Infinity;
        return prev.map(i => i.cartItemId === cartItemId
          ? { ...i, quantity: Math.min(i.quantity + 1, maxStock) }
          : i);
      }
      return [...prev, {
        cartItemId, id: product.id, title: product.title,
        category: product.category, format, price, quantity: 1,
        image: product.image,
        maxStock: format !== 'ebook' ? product.stock[format] : Infinity
      }];
    });
  };

  const removeFromCart = (cartItemId) =>
    setCart(prev => prev.filter(i => i.cartItemId !== cartItemId));

  const updateQuantity = (cartItemId, quantity) => {
    if (quantity <= 0) { removeFromCart(cartItemId); return; }
    setCart(prev => prev.map(i =>
      i.cartItemId === cartItemId
        ? { ...i, quantity: Math.min(quantity, i.maxStock) }
        : i));
  };

  const clearCart = () => {
    setCart([]);
    setShippingCost(null);
    setShippingEta(null);
    setShippingCep('');
    setShippingType('');
    setShippingRegion('');
    setShippingQuotes([]);
  };

  const calculateShipping = async (cep) => {
    const clean = cep.replace(/\D/g, '');
    if (clean.length !== 8) throw new Error('CEP inválido. Digite 8 números.');

    setShippingCep(cep);
    setShippingType('');
    setShippingCost(null);
    setShippingEta(null);

    const result = await calculateShippingOptions(clean, cart);
    setShippingRegion(result.region);
    setShippingQuotes(result.quotes);
  };

  const selectShippingOption = (quote) => {
    setShippingType(quote.service.toLowerCase());
    setShippingCost(quote.price);
    setShippingEta(quote.days);
  };

  const setRetirada = () => {
    setShippingCep('');
    setShippingType('retirada');
    setShippingCost(0);
    setShippingEta(0);
    setShippingRegion('Retirada em Campina Grande');
    setShippingQuotes([]);
  };

  const placeOrder = (userId, userName, userRole) => {
    if (cart.length === 0) return null;
    const order = {
      // eslint-disable-next-line react-hooks/purity -- ID gerado no momento do pedido (evento, não render)
      id: 'CP-' + Date.now().toString().slice(-8),
      userId,
      userName,
      userRole,
      items: cart.map(i => ({
        title: i.title, format: i.format, quantity: i.quantity, price: i.price, image: i.image
      })),
      subtotal: getCartSubtotal(),
      shippingCost: shippingCost || 0,
      shippingRegion: shippingRegion || '',
      shippingType: shippingType || 'standard',
      total: getCartTotal(),
      status: 'processando',
      createdAt: new Date().toISOString(),
    };
    setOrders(prev => [order, ...prev]);
    logEvent({
      type: 'order',
      action: `Pedido ${order.id} criado — ${order.items.length} item(ns), total de R$ ${Number(order.total).toFixed(2)}`,
      user: userName,
      role: order.userRole || 'cliente',
    });

    try {
      fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      }).catch(() => {});
    } catch { /* silenciar */ }

    clearCart();
    return order;
  };

  const getCartSubtotal = () => cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const getCartTotal = () => getCartSubtotal() + (shippingCost || 0);
  const getCartCount = () => cart.reduce((s, i) => s + i.quantity, 0);

  const getOrdersByUser = (userId) => {
    if (!userId) return orders;
    return orders.filter(o => o.userId === userId);
  };

  return (
    <CartContext.Provider value={{
      cart, orders, shippingCep, shippingCost, shippingEta, shippingType, shippingRegion,
      shippingQuotes, addToCart, removeFromCart, updateQuantity, clearCart,
      calculateShipping, selectShippingOption, setRetirada,
      placeOrder, getCartSubtotal, getCartTotal, getCartCount, getOrdersByUser
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
