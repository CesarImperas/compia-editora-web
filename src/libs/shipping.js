/**
 * Módulo unificado de frete
 * Combina ViaCEP (resolução de endereço) + SuperFrete (cotação PAC/SEDEX)
 * com fallback local por faixa de CEP.
 */
import { resolveCep } from './viacep';
import { getShippingQuotes } from './superfrete';

/**
 * Calcula opções de envio para um CEP de destino e os itens do carrinho.
 *
 * @param {string} cep - CEP de destino (8 dígitos)
 * @param {Array} cartItems - Itens do carrinho
 * @returns {Promise<{region: string, uf: string, quotes: Array<{service, price, days}>}>}
 */
export async function calculateShippingOptions(cep, cartItems) {
  const address = await resolveCep(cep);

  const PHYSICAL_ITEM_WEIGHT = 0.6;
  const physicalQty = cartItems
    .filter(i => i.format !== 'ebook')
    .reduce((s, i) => s + i.quantity, 0);
  const totalWeight = Math.max(0.5, physicalQty * PHYSICAL_ITEM_WEIGHT);

  const { pac, sedex } = await getShippingQuotes(cep, totalWeight, address.uf);

  const quotes = [];
  if (pac) quotes.push(pac);
  if (sedex) quotes.push(sedex);

  return {
    region: address.localidade || address.uf || 'Destinatário',
    uf: address.uf,
    quotes,
  };
}
