import API_URL from './api';

const LOGS_KEY = 'compia_logs';
const LOGS_API = `${API_URL}/logs`;

export const LOG_TYPES = {
  auth:     { label: 'Autenticação', cls: 'log-type-auth' },
  order:    { label: 'Pedidos',      cls: 'log-type-order' },
  payment:  { label: 'Pagamentos',   cls: 'log-type-payment' },
  product:  { label: 'Produtos',     cls: 'log-type-product' },
  system:   { label: 'Sistema',      cls: 'log-type-system' },
};

const readLocal = () => {
  try { return JSON.parse(localStorage.getItem(LOGS_KEY) || '[]'); }
  catch { return []; }
};

const writeLocal = (logs) => {
  try { localStorage.setItem(LOGS_KEY, JSON.stringify(logs.slice(0, 1000))); }
  catch { /* silencioso */ }
};

export const logEvent = ({ type, action, user, role }) => {
  const entry = {
    id: 'log_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    user: user || 'sistema',
    role: role || '-',
    type,
    action,
    timestamp: new Date().toISOString(),
  };
  writeLocal([entry, ...readLocal()]);
  try {
    fetch(LOGS_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    }).catch(() => {});
  } catch { /* silencioso */ }
  return entry;
};

export const getLogs = () => readLocal();

export const fetchServerLogs = async () => {
  try {
    const r = await fetch(LOGS_API);
    if (!r.ok) return [];
    return await r.json();
  } catch {
    return [];
  }
};

export const mergeLogs = (local, server) => {
  const seen = new Set();
  const merged = [];
  [...(server || []), ...(local || [])].forEach(entry => {
    if (!entry || seen.has(entry.id)) return;
    seen.add(entry.id);
    merged.push(entry);
  });
  return merged.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
};

export const clearLogs = async () => {
  try { localStorage.removeItem(LOGS_KEY); } catch { /* silencioso */ }
  try {
    const r = await fetch(LOGS_API);
    const list = await r.json();
    await Promise.all((list || []).map(e =>
      fetch(`${LOGS_API}/${e.id}`, { method: 'DELETE' }).catch(() => {})
    ));
  } catch { /* silencioso */ }
};
