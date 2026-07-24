import React from 'react';
import { BookOpen } from './Icons';

const Footer = () => {
  const year = new Date().getFullYear();
  return (
    <footer className="footer-container">
      <div className="footer-bottom">
        <p><BookOpen size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />COMPIA Editora — Plataforma acadêmica de e-commerce.</p>
        <p className="developer-team">Projeto acadêmico PWEB — UASC / UFCG. &copy; {year}</p>
      </div>
    </footer>
  );
};

export default Footer;
