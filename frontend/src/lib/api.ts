// Centralized API client connecting Frontend to Express Backend & MongoDB
// Supports HttpOnly Secure Cookies via credentials: 'include'

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export function apiErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== 'object') return fallback;
  const rec = payload as Record<string, unknown>;
  const err = rec.error;
  if (typeof err === 'string' && err.trim()) return err;
  if (err && typeof err === 'object') {
    const nested = err as Record<string, unknown>;
    if (typeof nested.message === 'string' && nested.message.trim()) return nested.message;
  }
  if (typeof rec.message === 'string' && rec.message.trim()) return rec.message;
  return fallback;
}

export function apiAuthFeedback(
  payload: unknown,
  fallback: string
): { message: string; hint?: string; emailSuggestion?: string } {
  const message = apiErrorMessage(payload, fallback);
  if (!payload || typeof payload !== 'object') return { message };
  const rec = payload as Record<string, unknown>;
  const hint = typeof rec.hint === 'string' ? rec.hint : undefined;
  const emailSuggestion =
    typeof rec.emailSuggestion === 'string' ? rec.emailSuggestion : undefined;
  return { message, hint, emailSuggestion };
}

export function persistAuthSession(token?: string, user?: unknown) {
  if (typeof window === 'undefined') return;
  if (token) sessionStorage.setItem('apnasolar_token', token);
  if (user) {
    sessionStorage.setItem('apnasolar_user', JSON.stringify(user));
    sessionStorage.setItem('apnasolar_auth_user', JSON.stringify(user));
  }
}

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
      throw new Error(apiErrorMessage(error, `API GET Error: ${res.status}`));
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
      throw new Error(apiErrorMessage(error, `API POST Error: ${res.status}`));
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
      throw new Error(apiErrorMessage(error, `API PUT Error: ${res.status}`));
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
      throw new Error(apiErrorMessage(error, `API PATCH Error: ${res.status}`));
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
      throw new Error(apiErrorMessage(error, `API DELETE Error: ${res.status}`));
    }
    return res.json() as Promise<T>;
  }
};
