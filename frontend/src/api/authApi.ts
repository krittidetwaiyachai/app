import { apiClient } from './client';
import type { User } from '../types/user';

type AuthResponse = { token: string; user: User };

export const login = async (phoneNumber: string): Promise<AuthResponse> => {
  const res = await apiClient.post('/auth/login', { phoneNumber });
  return res.data;
};

export const register = async (payload: {
  name: string;
  email: string;
  password: string;
  departmentId?: string;
}): Promise<AuthResponse> => {
  const res = await apiClient.post('/auth/register', payload);
  return res.data;
};
