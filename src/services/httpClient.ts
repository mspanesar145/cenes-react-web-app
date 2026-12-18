import {imageDebug,errorInfo} from '../utils/imageUploadDebugger';
export type Person = {
  userId: string;
  displayName: string;
  profileImageUrl?: string;
};
export type Profile = Person & {
  profileCompleted: boolean;
  phoneNumber: string;
  email?: string;
};
export type Availability = {
  availabilityPercentage: number;
  actualAvailabilityPercentage: number;
  colorCode: string;
  members: {
    userId: string;
    status: string;
  }[];
};
export type EventItem = {
  id: string;
  updatedAt?: string;
  imageUrl?: string;
  ownerId?: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  location?: string;
  locationType?: "CUSTOM"|"GOOGLE_MAPS"|"MOCK"|null;
  googlePlaceId?: string|null;
  status?: string;
  myInvitationStatus?: string;
  timezone?: string;
  eventType?: string;
  visibility?: string;
  recurrenceRule?: string | null;
};
export const base = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
type Tokens = {
  accessToken: string;
  refreshToken?: string;
};
const sessionKey = 'cenes-auth-session-v1';
export let tokens: Tokens | null = null;
try {
  const saved = JSON.parse(sessionStorage.getItem(sessionKey) || 'null');
  if (typeof saved?.accessToken === 'string' && saved.accessToken) tokens = saved;
} catch {}
export const hasSession = () => !!tokens;
export function saveTokens(value: Tokens | null) {
  tokens = value;
  try {
    if (value) sessionStorage.setItem(sessionKey, JSON.stringify(value));else sessionStorage.removeItem(sessionKey);
  } catch {}
}
let refresh: Promise<void> | null = null;
export const logout = () => {
  saveTokens(null);
};
export async function request<T>(path: string, method = 'GET', body?: unknown, auth = true, retry = true): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (auth && tokens) headers.Authorization = `Bearer ${tokens.accessToken}`;
  const imageRequest = body instanceof FormData && /\/(image|profile-picture)$/.test(path);
  const started = Date.now();
  if(imageRequest) imageDebug("HTTP request",method + " " + path.replace(/\/events\/[^/]+\/image$/, "/events/:id/image"));
  const controller = new AbortController();
  const deadline=setTimeout(()=>controller.abort(),path.startsWith('/api/v1/ai/')?125000:30000);
  const r = await fetch(base + path, {
    method,
    headers,
    signal:controller.signal,
    body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body)
  }).catch(err => {if(imageRequest) imageDebug("HTTP network failure",errorInfo(err));throw err;}).finally(()=>clearTimeout(deadline));
  if(imageRequest) imageDebug("HTTP response",`status=${r.status}, elapsed=${Date.now()-started}ms`);
  if (r.status === 401 && auth && retry && tokens?.refreshToken) {
    if (!refresh) {
      const old = tokens;
      refresh = request<typeof tokens>('/api/v1/auth/token/refresh', 'POST', {
        refreshToken: old.refreshToken
      }, false, false).then(t => {
        if (!t?.accessToken) throw Error('Invalid refresh response');
        if (tokens === old) saveTokens({
          ...t,
          refreshToken: t.refreshToken || old.refreshToken
        });
      }).catch(e => {
        if (tokens === old && [400, 401, 403].includes((e as any)?.status)) logout();
        throw e;
      }).finally(() => {
        refresh = null;
      });
    }
    await refresh;
    return request<T>(path, method, body, auth, false);
  }
  const raw = await r.text();
  let data: any;
  try {
    data = raw ? JSON.parse(raw) : undefined;
  } catch {
    data = raw;
  }
  if (!r.ok) {
    const e = new Error(data?.message || data?.detail || `Request failed (${r.status})`);
    Object.assign(e, {
      status: r.status
    });
    throw e;
  }
  return data as T;
}
