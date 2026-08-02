import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { Star, ShoppingCart, Download, Truck, CheckCircle, BookOpen } from '../components/Icons';

const PRODUCTS_FALLBACK = [
  { id:'1', title:'Aprendizado de Máquina Prático', category:'Inteligência Artificial', description:'Um guia completo sobre algoritmos de Machine Learning, redes neurais e aplicações em Python.', synopsis:'Este livro foi estruturado para ser uma ponte entre teoria e prática. Aborda regressão, classificação, redes neurais e casos reais com uso do Scikit-Learn e PyTorch. Ideal para estudantes de computação e profissionais que desejam migrar para a área de dados.', prices:{physical:95,ebook:49.9,kit:119}, stock:{physical:12,kit:4}, image:'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600', rating:4.9, author:'Dr. Paulo Ferreira', pages:380, publisher:'Compia Editora', year:2024 },
  { id:'2', title:'Blockchain e Smart Contracts', category:'Blockchain', description:'Aprenda a arquitetura do Bitcoin e Ethereum e desenvolva contratos inteligentes em Solidity.', synopsis:'Entenda blocos, criptografia de chaves públicas, mecanismos de consenso (PoW, PoS) e criação de dApps. Inclui laboratórios de tokens ERC-20 e NFTs.', prices:{physical:85,ebook:39.9,kit:99}, stock:{physical:8,kit:2}, image:'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=600', rating:4.7, author:'Profa. Ana Beatriz', pages:310, publisher:'Compia Editora', year:2024 },
  { id:'3', title:'Cibersegurança Ofensiva: Pentest', category:'Cibersegurança', description:'Domine técnicas de testes de invasão e análise de vulnerabilidades de forma ética.', synopsis:'Ciclo completo de pentest — reconhecimento, escaneamento, exploração, pós-exploração — com laboratórios no Kali Linux. Cobre OWASP Top 10, CVEs conhecidas e ferramentas Metasploit, Burp Suite.', prices:{physical:110,ebook:55,kit:139}, stock:{physical:15,kit:5}, image:'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=600', rating:4.8, author:'Msc. Carlos Mendonça', pages:420, publisher:'Compia Editora', year:2023 },
  { id:'4', title:'Introdução à Criptografia Moderna', category:'Criptografia', description:'Sistemas criptográficos simétricos, assimétricos e tendências pós-quânticas.', synopsis:'Do AES ao RSA, curvas elípticas, assinaturas digitais e criptografia pós-quântica. Base matemática sólida para estudantes de computação e sistemas de informação.', prices:{physical:79,ebook:34.9,kit:95}, stock:{physical:20,kit:8}, image:'https://images.unsplash.com/photo-1563206767-5b18f218e8de?auto=format&fit=crop&q=80&w=600', rating:4.5, author:'Dr. Rafael Oliveira', pages:290, publisher:'Compia Editora', year:2023 },
  { id:'5', title:'Redes Neurais e Deep Learning', category:'Inteligência Artificial', description:'CNNs, RNNs e transformers com exemplos práticos usando PyTorch.', synopsis:'Imersão nos modelos que revolucionaram a IA. Projetos de classificação de imagens, análise de sentimentos e geração de texto. Inclui capítulo de ajuste fino de LLMs.', prices:{physical:99,ebook:49.9,kit:119}, stock:{physical:6,kit:3}, image:'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=600', rating:4.9, author:'Dr. Paulo Ferreira', pages:450, publisher:'Compia Editora', year:2024 },
  { id:'6', title:'Segurança em Nuvem: AWS, Azure e GCP', category:'Cibersegurança', description:'Como arquitetar e monitorar ambientes corporativos seguros na nuvem.', synopsis:'IAM, políticas de segurança, logs de auditoria e conformidade com a LGPD em ambientes de nuvem pública. Estudos de caso de incidentes reais e frameworks NIST/ISO 27001.', prices:{physical:105,ebook:52,kit:129}, stock:{physical:10,kit:3}, image:'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&q=80&w=600', rating:4.6, author:'Eng. Fernanda Lima', pages:360, publisher:'Compia Editora', year:2024 }
];

const FormatButton = ({ format, label, price, selected, onSelect, icon }) => (
  <button onClick={() => onSelect(format)} className={`format-btn ${selected === format ? 'active' : ''}`}>
    {icon}
    <div>
      <div className="format-btn-label">{label}</div>
      <div className="format-btn-price">R$ {price.toFixed(2).replace('.', ',')}</div>
    </div>
  </button>
);

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedFormat, setSelectedFormat] = useState('ebook');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const r = await axios.get(`http://localhost:3001/products/${id}`);
        setProduct(r.data);
      } catch {
        setProduct(PRODUCTS_FALLBACK.find(p => p.id === id) || null);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, selectedFormat);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      navigate('/carrinho');
    }, 500);
  };

  if (loading) return (
    <div className="loading-wrapper"><div className="loading-spinner"></div><p>Carregando produto...</p></div>
  );
  if (!product) return (
    <div className="no-results-box">
      <h3>Produto não encontrado</h3>
      <button onClick={() => navigate('/')} className="btn-coffee">Voltar ao catálogo</button>
    </div>
  );

  const stars = Array.from({ length: 5 }, (_, i) => (
    <Star key={i} size={16} fill={i < Math.round(product.rating) ? 'var(--color-coffee)' : 'none'} style={{ color: 'var(--color-coffee)' }} />
  ));

  return (
    <div className="product-detail-container fade-in">
      <button onClick={() => navigate(-1)} className="back-btn">Voltar</button>
      <div className="product-detail-grid">
        <div className="product-detail-img-col">
          <div className="product-detail-img-wrapper">
            <img src={product.image} alt={product.title} className="product-detail-img" />
          </div>
        </div>
        <div className="product-detail-info-col">
          <p className="product-category-tag">{product.category}</p>
          <h1 className="product-detail-title">{product.title}</h1>
          {product.author && <p className="product-author">por <strong>{product.author}</strong></p>}
          <div className="product-stars-row">
            {stars}
            <span className="product-rating-val">{product.rating?.toFixed(1)}</span>
          </div>
          <p className="product-description">{product.synopsis || product.description}</p>
          {(product.pages || product.year) && (
            <div className="product-meta-row">
              {product.pages && <span>{product.pages} páginas</span>}
              {product.year && <span>{product.year}</span>}
              <span>{product.publisher}</span>
            </div>
          )}

          <h3 className="format-section-title">Formato e Preço</h3>
          <div className="format-btn-group">
            <FormatButton format="ebook" label="E-book" price={product.prices.ebook} selected={selectedFormat} onSelect={setSelectedFormat} icon={<Download size={18} />} />
            {product.prices.physical && (
              <FormatButton format="physical" label="Impresso" price={product.prices.physical} selected={selectedFormat} onSelect={setSelectedFormat} icon={<BookOpen size={18} />} />
            )}
            {product.prices.kit && (
              <FormatButton format="kit" label="Kit (E-book + Físico)" price={product.prices.kit} selected={selectedFormat} onSelect={setSelectedFormat} icon={<Truck size={18} />} />
            )}
          </div>

          <div className="detail-cta-row">
            <button onClick={handleAddToCart} className={`btn-coffee add-to-cart-btn ${added ? 'added' : ''}`} disabled={added}>
              {added ? <><CheckCircle size={18} /> Adicionado!</> : <><ShoppingCart size={18} /> Adicionar ao Carrinho</>}
            </button>
            {selectedFormat !== 'ebook' && product.stock?.[selectedFormat] <= 5 && (
              <span className="low-stock-warning">Apenas {product.stock[selectedFormat]} em estoque</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
