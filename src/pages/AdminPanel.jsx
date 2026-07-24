import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { PlusCircle, Edit, Trash } from '../components/Icons';

const PRODUCTS_FALLBACK = [
  { id:'1', title:'Aprendizado de Máquina Prático', category:'Inteligência Artificial', prices:{physical:95,ebook:49.9,kit:119}, stock:{physical:12,kit:4}, rating:4.9 },
  { id:'2', title:'Blockchain e Smart Contracts', category:'Blockchain', prices:{physical:85,ebook:39.9,kit:99}, stock:{physical:8,kit:2}, rating:4.7 },
  { id:'3', title:'Cibersegurança Ofensiva: Pentest', category:'Cibersegurança', prices:{physical:110,ebook:55,kit:139}, stock:{physical:15,kit:5}, rating:4.8 },
  { id:'4', title:'Introdução à Criptografia Moderna', category:'Criptografia', prices:{physical:79,ebook:34.9,kit:95}, stock:{physical:20,kit:8}, rating:4.5 },
];

const emptyForm = { title:'', category:'', description:'', prices:{ physical:'', ebook:'', kit:'' }, stock:{ physical:'', kit:'' }, rating:5, image:'' };

const AdminPanel = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [feedback, setFeedback] = useState('');

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try { const r = await axios.get('http://localhost:3001/products'); setProducts(r.data); }
    catch { setProducts(PRODUCTS_FALLBACK); }
    finally { setLoading(false); }
  };

  const handleEdit = (p) => {
    setEditId(p.id);
    setForm({ ...p, prices: { ...p.prices }, stock: { ...p.stock } });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!confirm('Remover produto do catálogo?')) return;
    try {
      await axios.delete(`http://localhost:3001/products/${id}`);
      setProducts(prev => prev.filter(p => p.id !== id));
      setFeedback('Produto removido com sucesso.');
    } catch { setProducts(prev => prev.filter(p => p.id !== id)); setFeedback('Produto removido (offline).'); }
    setTimeout(() => setFeedback(''), 3000);
  };

  const handleSave = async () => {
    const payload = {
      ...form,
      prices: { physical: +form.prices.physical, ebook: +form.prices.ebook, kit: +form.prices.kit },
      stock: { physical: +form.stock.physical, kit: +form.stock.kit },
      rating: +form.rating,
    };
    try {
      if (editId) {
        await axios.put(`http://localhost:3001/products/${editId}`, payload);
        setProducts(prev => prev.map(p => p.id === editId ? { ...payload, id: editId } : p));
        setFeedback('Produto atualizado!');
      } else {
        const newId = String(Date.now());
        await axios.post('http://localhost:3001/products', { ...payload, id: newId });
        setProducts(prev => [...prev, { ...payload, id: newId }]);
        setFeedback('Produto adicionado!');
      }
    } catch {
      if (editId) { setProducts(prev => prev.map(p => p.id === editId ? { ...payload, id: editId } : p)); }
      else { setProducts(prev => [...prev, { ...payload, id: String(Date.now()) }]); }
      setFeedback('Salvo localmente (servidor offline).');
    }
    setShowForm(false); setEditId(null); setForm(emptyForm);
    setTimeout(() => setFeedback(''), 3000);
  };

  const setNestedForm = (section, key, val) =>
    setForm(prev => ({ ...prev, [section]: { ...prev[section], [key]: val } }));

  const categories = ['Inteligência Artificial','Blockchain','Cibersegurança','Criptografia'];

  return (
    <div className="admin-container fade-in">
      <div className="admin-header">
        <div>
          <h1 className="page-title">Painel de Administração</h1>
          <p className="page-subtitle">Logado como: <strong>{user?.name}</strong> ({user?.role})</p>
        </div>
        <button onClick={() => { setShowForm(v => !v); setEditId(null); setForm(emptyForm); }} className="btn-coffee">
          <PlusCircle size={16} /> {showForm && !editId ? 'Cancelar' : 'Novo Produto'}
        </button>
      </div>

      {feedback && <div className="feedback-toast">{feedback}</div>}

      {showForm && (
        <div className="admin-form-card fade-in">
          <h2 className="admin-form-title">{editId ? 'Editar Produto' : 'Novo Produto'}</h2>
          <div className="admin-form-grid">
            <div className="form-group">
              <label className="form-label">Título</label>
              <input value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">Categoria</label>
              <select value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))} className="form-input">
                <option value="">Selecione...</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Descrição</label>
              <textarea value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} rows={3} className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">Preço E-book (R$)</label>
              <input type="number" step="0.01" value={form.prices.ebook} onChange={e => setNestedForm('prices','ebook',e.target.value)} className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">Preço Físico (R$)</label>
              <input type="number" step="0.01" value={form.prices.physical} onChange={e => setNestedForm('prices','physical',e.target.value)} className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">Preço Kit (R$)</label>
              <input type="number" step="0.01" value={form.prices.kit} onChange={e => setNestedForm('prices','kit',e.target.value)} className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">Estoque Físico</label>
              <input type="number" value={form.stock.physical} onChange={e => setNestedForm('stock','physical',e.target.value)} className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">Estoque Kit</label>
              <input type="number" value={form.stock.kit} onChange={e => setNestedForm('stock','kit',e.target.value)} className="form-input" />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">URL da Imagem</label>
              <input value={form.image} onChange={e => setForm(f => ({...f, image: e.target.value}))} className="form-input" placeholder="https://..." />
            </div>
          </div>
          <div className="admin-form-actions">
            <button onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); }} className="btn-outline-coffee">Cancelar</button>
            <button onClick={handleSave} className="btn-coffee">{editId ? 'Salvar Alterações' : 'Criar Produto'}</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="loading-wrapper"><div className="loading-spinner"></div><p>Carregando produtos...</p></div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Título</th><th>Categoria</th><th>E-book</th><th>Físico</th><th>Estoque</th><th>Avaliação</th><th style={{textAlign:'center'}}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td><strong>{p.title}</strong></td>
                  <td><span className="category-pill">{p.category}</span></td>
                  <td>R$ {p.prices.ebook?.toFixed(2).replace('.',',')}</td>
                  <td>R$ {p.prices.physical?.toFixed(2).replace('.',',')}</td>
                  <td>{p.stock?.physical ?? '—'} un.</td>
                  <td>{p.rating}</td>
                  <td>
                    <div className="admin-action-btns">
                      <button onClick={() => handleEdit(p)} className="action-btn action-btn-edit" title="Editar"><Edit size={14} /></button>
                      <button onClick={() => handleDelete(p.id)} className="action-btn action-btn-delete" title="Remover"><Trash size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
