import { request } from '../../services/httpClient';
import type { EventItem } from "../../services/httpClient";
export const eventsApi = {
  createInvitation: (id: string) => request<{token:string}>(`/api/v1/events/${id}/invitations`, 'POST'),
  revokeInvitation: (id: string) => request(`/api/v1/events/${id}/invitations`, 'DELETE'),
  publicInvitation: (token: string) => request<any>(`/api/v1/invitations/${encodeURIComponent(token)}`, 'GET', undefined, false),
  acceptInvitation: (token: string) => request<{eventId:string}>(`/api/v1/invitations/${encodeURIComponent(token)}/accept`, 'POST'),
  invitationViewer: (token:string) => request<any>(`/api/v1/invitations/${encodeURIComponent(token)}/me`),
  invitationGuests: (token:string) => request<any[]>(`/api/v1/invitations/${encodeURIComponent(token)}/attendees`),
  registerInvitation: (token:string) => request<any>(`/api/v1/invitations/${encodeURIComponent(token)}/register`, 'POST'),
  declineInvitation: (token:string) => request<any>(`/api/v1/invitations/${encodeURIComponent(token)}/decline`, 'POST'),
  remove: (id: string) => request(`/api/v1/events/${id}`, 'DELETE'),
  events: async () => {
    const rows=new Map<string,EventItem>();
    for(let page=0;;page++){
      const result=await request<{content:EventItem[];last?:boolean;totalPages?:number}>(`/api/v1/events/me?page=${page}&size=100&includeDeclined=true`);
      for(const e of result.content)rows.set(e.id,e);
      if(result.last||result.content.length<100||(result.totalPages!==undefined&&page+1>=result.totalPages))break;
    }
    return {content:[...rows.values()]};
  },
  create: (body: unknown) => request<EventItem>('/api/v1/events', 'POST', body),
  event: (id: string) => request<EventItem>(`/api/v1/events/${id}`),
  addMember: (id:string,userId:string)=>request(`/api/v1/events/${encodeURIComponent(id)}/members`,'POST',{userId}),
  removeMember: (id:string,userId:string)=>request(`/api/v1/events/${encodeURIComponent(id)}/members/${encodeURIComponent(userId)}`,'DELETE'),
  members: (id: string) => request<{
    userId: string;
    role: string;
    status: string;
  }[]>(`/api/v1/events/${id}/members`),
  rsvp: (id: string, status: 'ACCEPTED' | 'DECLINED' | 'TENTATIVE') => request<{userId: string; status?: string; invitationStatus?: string}>(`/api/v1/events/${encodeURIComponent(id)}/rsvp`, 'POST', {status}),
  edit: (id: string, body: unknown) => request<EventItem>(`/api/v1/events/${id}`, 'PUT', body)
};
