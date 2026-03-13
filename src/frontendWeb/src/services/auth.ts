// services/auth.ts (seu arquivo atual)
import type { User } from '../@types/user';
import type { AuthPayload, AuthResponse, RegisterPayload } from '../@types/auth';

const API_BASE_URL = 'http://localhost:3000';

async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(url, config);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Erro: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export async function login(payload: AuthPayload): Promise<AuthResponse> {
  const data = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  if (!data.ok || !data.token) {
    throw new Error(data.message || 'Login falhou');
  }

  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));

  return data;
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { confirmPassword, ...registerData } = payload;

  const data = await apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(registerData),
  });

  if (!data.ok || !data.user) {
    throw new Error(data.message || 'Cadastro falhou');
  }

  return data;
}

export async function requestPasswordReset(payload: { email: string }): Promise<{ ok: boolean }> {
  const data = await apiRequest('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  return data;
}

export async function logout(): Promise<void> {
  const token = getToken();

  try {
    if (token) {
      await apiRequest('/auth/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
    }
  } catch (error) {
    console.warn('Erro durante logout no servidor:', error);
  } finally {
    clearAuthData();
  }
}

export function clearAuthData(): void {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('user');
}

export function logoutAndRedirect(redirectTo: string = '/login'): void {
  clearAuthData();
  window.location.href = redirectTo;
}

export function isAuthenticated(): boolean {
  try {
    return Boolean(localStorage.getItem('token'));
  } catch {
    return false;
  }
}

export function getCurrentUser(): User | null {
  try {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error('Erro ao obter usuário:', error);
    return null;
  }
}

export function getToken(): string | null {
  try {
    return localStorage.getItem('token');
  } catch {
    return null;
  }
}