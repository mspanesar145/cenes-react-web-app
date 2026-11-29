import { request, saveTokens } from '../../services/httpClient';
export const authApi = {
  otp: (phoneNumber: string) => request('/api/v1/auth/otp/request', 'POST', {
    phoneNumber
  }, false),
  verify: async (phoneNumber: string, otp: string) => {
    const t = await request<{
      accessToken: string;
      refreshToken?: string;
    }>(import.meta.env.VITE_OTP_VERIFY_PATH || '/api/v1/auth/otp/verify', 'POST', {
      phoneNumber,
      otp
    }, false);
    if (!t?.accessToken) throw Error('OTP response does not contain accessToken; check Auth DTO');
    saveTokens(t);
  }
};
