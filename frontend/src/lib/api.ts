const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

export class ApiError extends Error { public constructor(public readonly status: number, message: string) { super(message); } }
export function getToken(): string | undefined { return sessionStorage.getItem('event-booking-system.token') ?? undefined; }
export function setToken(token: string): void { sessionStorage.setItem('event-booking-system.token', token); }
export function clearToken(): void { sessionStorage.removeItem('event-booking-system.token'); }
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const response = await fetch(`${apiBaseUrl}${path}`, { ...init, headers: { Accept: 'application/json', ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers } });
  const body: unknown = response.status === 204 ? undefined : await response.json().catch(() => undefined);
  if (!response.ok) throw new ApiError(response.status, readError(body));
  return body as T;
}
function readError(body: unknown): string { if (typeof body === 'object' && body !== null && 'error' in body) { const error = (body as { error?: unknown }).error; if (typeof error === 'object' && error !== null && 'message' in error && typeof (error as { message: unknown }).message === 'string') return (error as { message: string }).message; } return 'The service could not complete this request'; }
