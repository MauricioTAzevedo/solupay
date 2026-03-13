import { getToken, logout } from '../services/auth';

const API_GATEWAY_URL = 'http://localhost:3000';

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = getToken();
  console.log(token)

  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const config: RequestInit = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(`${API_GATEWAY_URL}${endpoint}`, config);
    console.log(response)

    if (response.status === 401) {
      logout();
      throw new Error('Sua sessão expirou. Faça login novamente.');
    }

    const data = await response.json();
    console.log(data)

    if (!response.ok) {
      throw new Error(data.error || data.message || `Erro: ${response.status}`);

    }

    return data;

  } catch (error) {
    console.error('Erro na requisição API:', error);
    throw error;
  }
}