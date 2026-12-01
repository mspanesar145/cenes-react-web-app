import { request } from '../../services/httpClient';
import type { Person, Profile } from "../../services/httpClient";
export const profileApi = {
  profile: () => request<Profile>('/api/v1/users/me'),
  update: (displayName: string) => request<Profile>('/api/v1/users/me', 'PATCH', {
    displayName,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
  }),
  email: (newEmail: string) => request('/api/v1/users/me/email-change', 'POST', {
    newEmail
  }),
  picture: (file: File) => {
    const f = new FormData();
    f.append('file', file);
    return request<Profile>('/api/v1/users/me/profile-picture', 'POST', f);
  },
  friends: async () => {
    const all: Person[] = [];
    for (let page = 0;; page++) {
      const batch = await request<Person[]>(`/api/v1/users/friends?page=${page}&size=100`);
      all.push(...batch);
      if (batch.length < 100) return all;
    }
  },
  suggested: () => listConnections('/suggested'),
  hidden: () => listConnections('/hidden'),
  removeFriend: (id: string) => request(`/api/v1/users/friends/${encodeURIComponent(id)}`, 'DELETE'),
  hideFriend: (id: string) => request(`/api/v1/users/friends/${encodeURIComponent(id)}/hide`, 'POST'),
  connectionLink: (id: string) => request<{token:string}>(`/api/v1/users/connections/link/${encodeURIComponent(id)}`, 'POST'),
  acceptConnection: (token: string) => request(`/api/v1/users/connections/${encodeURIComponent(token)}/accept`, 'POST')
};
async function listConnections(suffix: string) {
  const all: Person[] = [];
  for (let page=0; ;page++) {
    const batch = await request<Person[]>(`/api/v1/users/friends${suffix}?page=${page}&size=100`);
    all.push(...batch);
    if(batch.length < 100) return all;
  }
}
