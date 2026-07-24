/**
 * SuperFrete — Cotação real de PAC / SEDEX via API
 * Docs: https://developers.superfrete.com
 * Fallback: tabela de custo por faixa de CEP (distância desde Campina Grande-PB)
 *
 * Para usar com a API real, defina a env var VITE_SUPERFRETE_TOKEN
 * com seu token de produção/sandbox.
 */

const ORIGIN_CEP = '58400100'; // Campina Grande-PB (sede da editora)

// Tabela local de fallback
const CEP_REGIONS = [
  { uf: 'PB', name: 'Paraíba', distKm: 80, baseCost: 8, eta: 2 },
  { uf: 'PE', name: 'Pernambuco', distKm: 200, baseCost: 12, eta: 3 },
  { uf: 'AL', name: 'Alagoas', distKm: 280, baseCost: 14, eta: 3 },
  { uf: 'BA', name: 'Bahia', distKm: 700, baseCost: 18, eta: 5 },
  { uf: 'SE', name: 'Sergipe', distKm: 500, baseCost: 16, eta: 4 },
  { uf: 'RN', name: 'Rio Grande do Norte', distKm: 180, baseCost: 11, eta: 3 },
  { uf: 'CE', name: 'Ceará', distKm: 550, baseCost: 16, eta: 4 },
  { uf: 'PI', name: 'Piauí', distKm: 680, baseCost: 17, eta: 5 },
  { uf: 'MA', name: 'Maranhão', distKm: 1100, baseCost: 22, eta: 6 },
  { uf: 'PA', name: 'Pará', distKm: 2000, baseCost: 28, eta: 8 },
  { uf: 'AM', name: 'Amazonas', distKm: 3300, baseCost: 35, eta: 10 },
  { uf: 'AC', name: 'Acre', distKm: 4000, baseCost: 38, eta: 12 },
  { uf: 'TO', name: 'Tocantins', distKm: 1500, baseCost: 25, eta: 7 },
  { uf: 'DF', name: 'Distrito Federal', distKm: 2100, baseCost: 24, eta: 6 },
  { uf: 'GO', name: 'Goiás', distKm: 2000, baseCost: 24, eta: 6 },
  { uf: 'MT', name: 'Mato Grosso', distKm: 2500, baseCost: 28, eta: 8 },
  { uf: 'MS', name: 'Mato Grosso do Sul', distKm: 2700, baseCost: 29, eta: 8 },
  { uf: 'ES', name: 'Espírito Santo', distKm: 1800, baseCost: 22, eta: 6 },
  { uf: 'MG', name: 'Minas Gerais', distKm: 1900, baseCost: 23, eta: 6 },
  { uf: 'RJ', name: 'Rio de Janeiro', distKm: 2200, baseCost: 24, eta: 6 },
  { uf: 'SP', name: 'São Paulo', distKm: 2500, baseCost: 26, eta: 7 },
  { uf: 'PR', name: 'Paraná', distKm: 2800, baseCost: 29, eta: 8 },
  { uf: 'SC', name: 'Santa Catarina', distKm: 3100, baseCost: 31, eta: 9 },
  { uf: 'RS', name: 'Rio Grande do Sul', distKm: 3500, baseCost: 33, eta: 10 },
];

function localQuote(uf, weightKg) {
  const region = CEP_REGIONS.find(r => r.uf === uf);
  if (!region) return null;

  const base = region.baseCost + region.distKm * 0.018;
  const weightSurcharge = weightKg > 1 ? (weightKg - 1) * 3 : 0;

  return {
    pac: {
      service: 'PAC',
      price: parseFloat((base + weightSurcharge).toFixed(2)),
      days: region.eta,
    },
    sedex: {
      service: 'SEDEX',
      price: parseFloat(((base + weightSurcharge) * 1.6 + 5).toFixed(2)),
      days: Math.max(1, Math.ceil(region.eta * 0.5)),
    },
  };
}

// Cotação via SuperFrete API (sandbox/prod)
async function apiQuote(cepDestino, weightKg) {
  const token = import.meta.env.VITE_SUPERFRETE_TOKEN;
  if (!token) return null;

  try {
    const res = await fetch('https://supersfrete.com/api/v0/calculator', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        from: { postal_code: ORIGIN_CEP },
        to: { postal_code: cepDestino },
        products: [{ id: 'livro', weight: weightKg, price: 100, dimensions: { height: 5, width: 20, length: 25 } }],
      }),
    });

    if (!res.ok) return null;
    const data = await res.json();

    const pac = data.find(o => o.service === 'PAC' || o.service === '1');
    const sedex = data.find(o => o.service === 'SEDEX' || o.service === '2');

    if (!pac && !sedex) return null;

    return {
      pac: pac ? { service: 'PAC', price: parseFloat(pac.price), days: pac.delivery_time } : null,
      sedex: sedex ? { service: 'SEDEX', price: parseFloat(sedex.price), days: sedex.delivery_time } : null,
    };
  } catch {
    return null;
  }
}

/**
 * Calcula cotação PAC e SEDEX para o CEP de destino.
 * Tenta API real; em caso de falha, usa tabela local.
 *
 * @param {string} cepDestino - CEP com 8 dígitos
 * @param {number} totalPhysicalWeight - Peso total dos itens físicos em kg (estimado)
 * @param {string} uf - UF resolvida pelo ViaCEP (para fallback)
 * @returns {Promise<{pac: {service,price,days}, sedex: {service,price,days}}>}
 */
export async function getShippingQuotes(cepDestino, totalPhysicalWeight, uf) {
  const weight = Math.max(0.5, totalPhysicalWeight);

  // Tentar API real primeiro
  const apiResult = await apiQuote(cepDestino, weight);
  if (apiResult) return apiResult;

  // Fallback local
  const localResult = localQuote(uf, weight);
  if (!localResult) {
    throw new Error('Não foi possível calcular o frete para esta região.');
  }
  return localResult;
}
