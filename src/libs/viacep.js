/**
 * ViaCEP — Resolução de endereço e UF pelo CEP
 * API pública: https://viacep.com.br
 */
const VIACEP_URL = 'https://viacep.com.br/ws';

/**
 * Consulta um CEP e retorna o endereço resolvido.
 * @param {string} cep - CEP com 8 dígitos (ex: "58400100")
 * @returns {Promise<{cep, uf, localidade, bairro, logradouro, erro?}>}
 */
export async function resolveCep(cep) {
  const clean = cep.replace(/\D/g, '');
  if (clean.length !== 8) {
    throw new Error('CEP inválido. Digite 8 números.');
  }

  try {
    const res = await fetch(`${VIACEP_URL}/${clean}/json/`);
    const data = await res.json();
    if (data.erro) {
      throw new Error('CEP não encontrado. Verifique e tente novamente.');
    }
    return {
      cep: data.cep,
      uf: data.uf,
      localidade: data.localidade,
      bairro: data.bairro || '',
      logradouro: data.logradouro || '',
    };
  } catch (err) {
    if (err.message.includes('CEP não encontrado')) throw err;
    // API fora do ar - retornar dados parciais
    return { cep: clean, uf: '', localidade: '', bairro: '', logradouro: '' };
  }
}
