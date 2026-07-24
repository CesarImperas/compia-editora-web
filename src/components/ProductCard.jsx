import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Star, ShoppingCart } from '../components/Icons';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [selectedFormat, setSelectedFormat] = useState('ebook');
  const [added, setAdded] = useState(false);

  const handleAdd = (e) => {
    e.stopPropagation();
    addToCart(product, selectedFormat);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const stars = Array.from({ length: 5 }, (_, i) => (
    <Star key={i} size={12} fill={i < Math.round(product.rating) ? 'var(--color-coffee)' : 'none'} style={{ color: 'var(--color-coffee)' }} />
  ));

  return (
    <div className="product-card" onClick={() => navigate(`/produto/${product.id}`)}>
      <div className="product-card-img-wrapper">
        <img src={product.image} alt={product.title} className="product-card-img" loading="lazy" />
      </div>
      <div className="product-card-body">
        <p className="product-category-tag">{product.category}</p>
        <h3 className="product-card-title">{product.title}</h3>
        <div className="product-stars-row">
          {stars}
          <span className="product-rating-val">{product.rating?.toFixed(1)}</span>
        </div>
        <p className="product-card-description">{product.description}</p>

        <div className="product-format-price-row">
          <select
            value={selectedFormat}
            onChange={e => { e.stopPropagation(); setSelectedFormat(e.target.value); }}
            onClick={e => e.stopPropagation()}
            className="format-select-mini"
          >
            <option value="ebook">E-book</option>
            {product.prices.physical && <option value="physical">Impresso</option>}
            {product.prices.kit && <option value="kit">Kit</option>}
          </select>
          <span className="product-card-price">
            R$ {(product.prices[selectedFormat] || product.prices.ebook).toFixed(2).replace('.', ',')}
          </span>
        </div>

        <button onClick={handleAdd} className={`btn-coffee product-card-add-btn ${added ? 'added' : ''}`} disabled={added}>
          <ShoppingCart size={14} />
          {added ? 'Adicionado!' : 'Adicionar'}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
