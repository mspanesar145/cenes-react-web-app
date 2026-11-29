import { base, tokens, request } from './httpClient';
import type { EventItem } from './httpClient';
export { logout, hasSession } from './httpClient';
export type { Person, Profile, Availability, EventItem } from './httpClient';
import { authApi } from '../features/auth/auth.api';
import { profileApi } from '../features/profile/profile.api';
import { eventsApi } from '../features/events/events.api';
import { availabilityApi } from '../features/availability/availability.api';
export const api = {
  ...authApi,
  ...profileApi,
  ...eventsApi,
  ...availabilityApi
};
export async function eventImage(id: string): Promise<Blob> {
  const path = `/api/v1/events/${encodeURIComponent(id)}/image`;
  const fetchImage = () => fetch(base + path, {
    headers: tokens ? {
      Authorization: `Bearer ${tokens.accessToken}`
    } : {}
  });
  let r = await fetchImage();
  if (r.status === 401 && tokens?.refreshToken) {
    await api.profile();
    r = await fetchImage();
  }
  if (!r.ok) throw Error(`Image unavailable (${r.status})`);
  const blob = await r.blob();
  if (!blob.type.startsWith('image/')) throw Error('Invalid image response');
  return blob;
}
export function uploadEventImage(id: string, file: File) {
  const f = new FormData();
  f.append('file', file);
  return request<EventItem>(`/api/v1/events/${encodeURIComponent(id)}/image`, 'POST', f);
}
export async function profileImage(id: string): Promise<Blob> {
  const path = `/api/v1/users/${encodeURIComponent(id)}/profile-picture`;
  const get = () => fetch(base + path, {
    headers: tokens ? {
      Authorization: `Bearer ${tokens.accessToken}`
    } : {}
  });
  let r = await get();
  if (r.status === 401 && tokens?.refreshToken) {
    await api.profile();
    r = await get();
  }
  if (!r.ok) throw Error("Profile image unavailable");
  return r.blob();
}
