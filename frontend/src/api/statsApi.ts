import { apiClient } from './client';
import type { Complaint } from '../types/complaint';

interface OfficerStats {
  assigned: number;
  urgent: number;
  completed: number;
}

export const getOfficerStats = async (userId: string): Promise<OfficerStats> => {
  const response = await apiClient.get<OfficerStats>(`/api/stats/officer/${userId}`);
  return response.data;
};

export const getAssignedComplaints = async (): Promise<Complaint[]> => {
  const response = await apiClient.get<Complaint[]>('/api/stats/assigned');
  return response.data;
};
