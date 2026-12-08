import { apiRequest } from './api';

export function buscarGuiaSeparacao(token) {
  return apiRequest('/educacao/guia', {
    method: 'GET',
    token
  });
}

export function buscarPontosFortaleza(bairro, token) {
  const query = bairro ? `?bairro=${encodeURIComponent(bairro)}` : '';
  return apiRequest(`/educacao/pontos${query}`, {
    method: 'GET',
    token
  });
}

export function perguntarAssistenteIA(item, token) {
  return apiRequest('/educacao/assistente-ia', {
    method: 'POST',
    body: { item },
    token
  });
}