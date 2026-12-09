import { apiRequest } from './api';

// Módulo 2 — Morador
export function agendarColeta(dados, token) {
  return apiRequest('/coletas', {
    method: 'POST',
    body: dados,
    token
  });
}

export function buscarMinhasColetas(token) {
  return apiRequest('/coletas/minhas', {
    method: 'GET',
    token
  });
}

export function cancelarColetaPorId(id, token) {
  return apiRequest(`/coletas/${id}/cancelar`, {
    method: 'PATCH',
    token
  });
}

// Módulo 3 — Catador
export function buscarColetasDisponiveis(bairro, token) {
  const query = bairro ? `?bairro=${encodeURIComponent(bairro)}` : '';
  return apiRequest(`/coletas/disponiveis${query}`, {
    method: 'GET',
    token
  });
}

export function buscarColetasAceitas(token) {
  return apiRequest('/coletas/aceitas', {
    method: 'GET',
    token
  });
}

export function aceitarColetaPorId(id, token) {
  return apiRequest(`/coletas/${id}/aceitar`, {
    method: 'PATCH',
    token
  });
}

export function concluirColetaPorId(id, pesos, token) {
  return apiRequest(`/coletas/${id}/concluir`, {
    method: 'PATCH',
    body: { pesos },
    token
  });
}

export function buscarHistoricoCatador(token) {
  return apiRequest('/coletas/historico', {
    method: 'GET',
    token
  });
}