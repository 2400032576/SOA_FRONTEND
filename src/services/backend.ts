const viteEnv = (import.meta as ImportMeta & { env: Record<string, string | undefined> }).env;
const API_BASE_URL = viteEnv.VITE_API_BASE_URL || '/api';

export const BACKEND_ENABLED = viteEnv.VITE_USE_BACKEND !== 'false';

export async function backendRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const savedUser = localStorage.getItem('quickbite_current_user_v1');
  let token: string | undefined;

  try {
    token = savedUser ? JSON.parse(savedUser).token : undefined;
  } catch {
    token = undefined;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message || `Backend request failed (${response.status})`);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}