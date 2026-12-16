import { endLoad, startLoad } from './loading-bus';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

type Options = RequestInit & { auth?: boolean };

export class ApiError extends Error {
  status: number;
  payload: unknown;
  constructor(message: string, status: number, payload: unknown) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('bm_access');
}

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  startLoad();
  try {
    return await apiInner<T>(path, options);
  } finally {
    endLoad();
  }
}

async function apiInner<T>(path: string, options: Options = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  const token = getToken();
  if (options.auth !== false && token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const method = (options.method ?? 'GET').toUpperCase();
  const cache = options.cache ?? (method === 'GET' ? 'default' : 'no-store');
  const res = await fetch(`${API}${path}`, { ...options, headers, cache });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const raw = data?.message
      ? Array.isArray(data.message)
        ? data.message.join(', ')
        : data.message
      : 'Erreur serveur';
    const message =
      raw === 'Internal server error' ? 'Erreur serveur, réessayez dans un instant.' : raw;
    if (res.status === 401 && typeof window !== 'undefined') {
      const refresh = localStorage.getItem('bm_refresh');
      if (refresh && path !== '/auth/refresh') {
        const refreshed = await fetch(`${API}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: refresh }),
        });
        if (refreshed.ok) {
          const tokens = await refreshed.json();
          localStorage.setItem('bm_access', tokens.accessToken);
          localStorage.setItem('bm_refresh', tokens.refreshToken);
          return apiInner<T>(path, options);
        }
        localStorage.removeItem('bm_access');
        localStorage.removeItem('bm_refresh');
      }
    }
    throw new ApiError(message, res.status, data);
  }
  return data as T;
}
