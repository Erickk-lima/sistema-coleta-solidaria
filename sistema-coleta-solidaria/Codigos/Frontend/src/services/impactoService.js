import { apiRequest } from './api';

export function buscarMeuImpacto(token) {
  return apiRequest('/impacto/meu', {
    method: 'GET',
    token
  });
}

export function buscarRankingMoradores(token) {
  return apiRequest('/impacto/ranking', {
    method: 'GET',
    token
  });
}