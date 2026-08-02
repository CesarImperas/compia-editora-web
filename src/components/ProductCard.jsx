import React from 'react';
import { useNavigate } from 'react-router-dom';
import RatingStars from './RatingStars';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const handleAdd = (e) => {
    e.stopPropagation();
    navigate(`/produto/${product.id}`);
  };

  return (
    <div className="product-card" onClick={() => navigate(`/produto/${product.id}`)}>
      <div className="product-card-img-wrapper">
        <img src={product.image} alt={product.title} className="product-card-img" loading="lazy" />
      </div>
      <div className="product-card-body">
        <p className="product-category-tag">{product.category}</p>
        <h3 className="product-card-title">{product.title}</h3>
        <div className="product-stars-row">
          <RatingStars rating={product.rating} />
          <span className="product-rating-val">{product.rating?.toFixed(1)}</span>
        </div>
        <p className="product-card-description">{product.description}</p>

        <div className="product-format-price-row">
          <span className="product-card-price" style={{ fontSize: '1rem' }}>
            A partir de R$ {(product.prices.ebook).toFixed(2).replace('.', ',')}
          </span>
        </div>

        <button onClick={handleAdd} className="btn-coffee product-card-add-btn">
          Ver Detalhes
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
