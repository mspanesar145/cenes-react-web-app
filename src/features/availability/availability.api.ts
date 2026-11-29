import { request } from '../../services/httpClient';
import type { Availability } from "../../services/httpClient";
export const availabilityApi = {
  monthly: (body: unknown) => request<{
    days: {
      date: string;
      startTime: string;
      endTime: string;
      availability: Availability;
    }[];
  }>('/api/v1/availability/monthly', 'POST', body),
  check: (startTime: string, endTime: string, memberIds: string[]) => request<Availability>('/api/v1/availability/check', 'POST', {
    startTime,
    endTime,
    memberIds
  })
};
