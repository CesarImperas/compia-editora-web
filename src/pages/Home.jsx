import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from '../components/ProductCard';
import { Search } from '../components/Icons';

const PRODUCTS_FALLBACK = [
  { id:'1', title:'Aprendizado de Máquina Prático', category:'Inteligência Artificial', description:'Um guia completo sobre algoritmos de Machine Learning, redes neurais e aplicações em Python.', synopsis:'Este livro foi estruturado para ser uma ponte entre teoria e prática. Aborda regressão, classificação, redes neurais e casos reais.', prices:{physical:95,ebook:49.9,kit:119}, stock:{physical:12,kit:4}, image:'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600', rating:4.9 },
  { id:'2', title:'Blockchain e Smart Contracts', category:'Blockchain', description:'Aprenda a arquitetura do Bitcoin e Ethereum e desenvolva contratos inteligentes em Solidity.', synopsis:'Entenda blocos, criptografia de chaves públicas, mecanismos de consenso e criação de dApps e tokens ERC-20.', prices:{physical:85,ebook:39.9,kit:99}, stock:{physical:8,kit:2}, image:'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=600', rating:4.7 },
  { id:'3', title:'Cibersegurança Ofensiva: Pentest', category:'Cibersegurança', description:'Domine técnicas de testes de invasão e análise de vulnerabilidades de forma ética.', synopsis:'Ciclo completo de pentest (reconhecimento, escaneamento, acesso) com laboratórios no Kali Linux.', prices:{physical:110,ebook:55,kit:139}, stock:{physical:15,kit:5}, image:'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=600', rating:4.8 },
  { id:'4', title:'Introdução à Criptografia Moderna', category:'Criptografia', description:'Sistemas criptográficos simétricos, assimétricos e tendências pós-quânticas.', synopsis:'Do AES ao RSA, curvas elípticas e criptografia pós-quântica. Base matemática sólida para estudantes de computação.', prices:{physical:79,ebook:34.9,kit:95}, stock:{physical:20,kit:8}, image:'https://images.unsplash.com/photo-1563206767-5b18f218e8de?auto=format&fit=crop&q=80&w=600', rating:4.5 },
  { id:'5', title:'Redes Neurais e Deep Learning', category:'Inteligência Artificial', description:'CNNs, RNNs e transformers com exemplos práticos usando PyTorch.', synopsis:'Imersão nos modelos que revolucionaram a IA. Projetos de classificação de imagens e análise de sentimentos.', prices:{physical:99,ebook:49.9,kit:119}, stock:{physical:6,kit:3}, image:'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=600', rating:4.9 },
  { id:'6', title:'Segurança em Nuvem: AWS, Azure e GCP', category:'Cibersegurança', description:'Como arquitetar e monitorar ambientes corporativos seguros na nuvem.', synopsis:'IAM, políticas de segurança, logs de auditoria e conformidade com a LGPD em ambientes de nuvem pública.', prices:{physical:105,ebook:52,kit:129}, stock:{physical:10,kit:3}, image:'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&q=80&w=600', rating:4.6 }
];

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [sortBy, setSortBy] = useState('rating');

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const r = await axios.get('http://localhost:3001/products');
      setProducts(r.data);
    } catch {
      setProducts(PRODUCTS_FALLBACK);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['Todas','Inteligência Artificial','Blockchain','Cibersegurança','Criptografia'];

  const filtered = products
    .filter(p => {
      const s = (p.title + p.description).toLowerCase().includes(searchTerm.toLowerCase());
      const c = selectedCategory === 'Todas' || p.category === selectedCategory;
      return s && c;
    })
    .sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'price-asc') return a.prices.ebook - b.prices.ebook;
      if (sortBy === 'price-desc') return b.prices.ebook - a.prices.ebook;
      return a.title.localeCompare(b.title);
    });

  return (
    <div className="home-container fade-in">
      <section className="hero-section">
        <span className="hero-badge">Biblioteca Técnica Universitária</span>
        <h1 className="hero-title">Editora COMPIA</h1>
        <p className="hero-subtitle">
          O acervo definitivo em Inteligência Artificial, Blockchain, Cibersegurança
          e Criptografia. Disponível em e-book, físico e combo.
        </p>
        <div className="search-bar-wrapper">
          <Search size={16} className="search-input-icon" style={{ color: '#888', flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Buscar livros, autores, temas..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="search-input"
          />
          {searchTerm && <button onClick={() => setSearchTerm('')} className="search-clear-btn">Limpar</button>}
        </div>
      </section>

      <div className="filter-controls-bar">
        <div className="category-filters">
          {categories.map(c => (
            <button
              key={c}
              onClick={() => setSelectedCategory(c)}
              className={`category-filter-btn ${selectedCategory === c ? 'active' : ''}`}
            >{c}</button>
          ))}
        </div>
        <div className="sort-controls">
          <span className="sort-label">Ordenar:</span>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="sort-select">
            <option value="rating">Melhor Avaliação</option>
            <option value="price-asc">Menor Preço</option>
            <option value="price-desc">Maior Preço</option>
            <option value="title">A-Z</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading-wrapper"><div className="loading-spinner"></div><p>Carregando acervo...</p></div>
      ) : filtered.length === 0 ? (
        <div className="no-results-box">
          <h3>Nenhum livro encontrado</h3>
          <p>Tente ajustar sua busca ou limpar os filtros.</p>
          <button onClick={() => { setSearchTerm(''); setSelectedCategory('Todas'); }} className="btn-coffee">Limpar filtros</button>
        </div>
      ) : (
        <div className="products-grid">
          {filtered.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
};

export default Home;
