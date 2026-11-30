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
  searchFriends: (phone: string) => request<Person[]>(`/api/v1/users/friends/search?phone=${encodeURIComponent(phone)}&page=0&size=20`),
  lookup: (phone: string) => request<Person[]>('/api/v1/users/contacts/lookup', 'POST', {
    phoneNumbers: [phone]
  }),
  addFriend: (userId: string) => request('/api/v1/users/friends', 'POST', {
    userId
  })
};
