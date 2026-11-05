// Centralized API client connecting Frontend to Express Backend & MongoDB
// Supports HttpOnly Secure Cookies via credentials: 'include'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

function authHeaders(): HeadersInit {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (typeof window !== 'undefined') {
    const token = sessionStorage.getItem('apnasolar_token');
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export const api = {
  async get<T = unknown>(endpoint: string): Promise<T> {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: 'GET',
      credentials: 'include',
      headers: authHeaders(),
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.error || error.message || `API GET Error: ${res.status}`);
    }
    return res.json() as Promise<T>;
  },

  async post<T = unknown>(endpoint: string, body?: unknown): Promise<T> {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      credentials: 'include',
      headers: authHeaders(),
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.error || error.message || `API POST Error: ${res.status}`);
    }
    return res.json() as Promise<T>;
  },

  async put<T = unknown>(endpoint: string, body?: unknown): Promise<T> {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: 'PUT',
      credentials: 'include',
      headers: authHeaders(),
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.error || error.message || `API PUT Error: ${res.status}`);
    }
    return res.json() as Promise<T>;
  },

  async patch<T = unknown>(endpoint: string, body?: unknown): Promise<T> {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: authHeaders(),
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.error || error.message || `API PATCH Error: ${res.status}`);
    }
    return res.json() as Promise<T>;
  },

  async delete<T = unknown>(endpoint: string): Promise<T> {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: authHeaders(),
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.error || error.message || `API DELETE Error: ${res.status}`);
    }
    return res.json() as Promise<T>;
  }
};
