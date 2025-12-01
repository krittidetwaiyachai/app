import { apiClient } from './client';
import type {
  Complaint,
  ComplaintActivity,
  ComplaintPayload,
  ComplaintListResponse,
  DashboardSummary,
  ComplaintDetail,
} from '../types/complaint';

export const getComplaints = async (params?: {
  page?: number;
  limit?: number;
  status?: string;
  priority?: string;
}) => {
  const res = await apiClient.get<ComplaintListResponse>('/complaints', { params });
  return res.data;
};

export const getProject = async (id: string) => {
  const res = await apiClient.get(`/projects/${id}`);
  return res.data;
};

// OFFICER features
export const updateComplaintStatus = async (id: string, status: string) => {
  const res = await apiClient.patch(`/complaints/${id}/status`, { status });
  return res.data;
};

export const updateComplaintPriority = async (id: string, priority: string, reason: string) => {
  const res = await apiClient.patch(`/complaints/${id}/priority`, { priority, reason });
  return res.data;
};

export const addInternalNote = async (id: string, note: string) => {
  const res = await apiClient.post(`/complaints/${id}/internal-note`, { note });
  return res.data;
};

export const assignComplaint = async (id: string, assigneeId: string) => {
  const res = await apiClient.put(`/complaints/${id}/assign`, { assigneeId });
  return res.data;
};

export const getComplaint = async (id: string) => {
  const res = await apiClient.get<ComplaintDetail>(`/complaints/${id}`);
  return res.data;
};

export const createComplaint = async (payload: ComplaintPayload) => {
  const res = await apiClient.post<Complaint>('/complaints', payload);
  return res.data;
};

export const addActivity = async (complaintId: string, payload: { action: string; comment?: string }) => {
  const res = await apiClient.post<ComplaintActivity>(`/complaints/${complaintId}/activity`, payload);
  return res.data;
};

export const updateActivity = async (complaintId: string, activityId: string, comment: string) => {
  const res = await apiClient.patch<ComplaintActivity>(`/complaints/${complaintId}/activity/${activityId}`, { comment });
  return res.data;
};

export const deleteActivity = async (complaintId: string, activityId: string) => {
  const res = await apiClient.delete(`/complaints/${complaintId}/activity/${activityId}`);
  return res.data;
};

export const updateComplaint = async (id: string, payload: Partial<Complaint>) => {
  const res = await apiClient.put<Complaint>(`/complaints/${id}`, payload);
  return res.data;
};

export const getCategories = async () => {
  const res = await apiClient.get('/categories');
  return res.data as { id: string; name: string; departmentId?: string; departmentName?: string }[];
};

export const getProjects = async () => {
  const res = await apiClient.get('/projects');
  return res.data as { id: string; name: string }[];
};

export const getDashboardSummary = async () => {
  const res = await apiClient.get<DashboardSummary>('/dashboard/summary');
  return res.data;
};

export const getDashboardByCategory = async () => {
  const res = await apiClient.get<{ categoryId: string; name: string; total: number }[]>('/dashboard/by-category');
  return res.data;
};

export const getDashboardTrends = async (days: number = 30) => {
  const res = await apiClient.get('/dashboard/trends', { params: { days } });
  return res.data;
};

export const getDashboardHeatmap = async (days: number = 30) => {
  const res = await apiClient.get('/dashboard/heatmap', { params: { days } });
  return res.data;
};

export const getDashboardPerformance = async () => {
  const res = await apiClient.get('/dashboard/performance');
  return res.data;
};

export const getDashboardOverdue = async () => {
  const res = await apiClient.get<{ count: number }>('/dashboard/overdue');
  return res.data;
};

// อัพโหลดรูปภาพ
export const uploadImage = async (file: File): Promise<{ url: string; type: string }> => {
  const formData = new FormData();
  formData.append('image', file);
  
  const res = await apiClient.post<{ url: string; type: string }>('/upload/image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  // URL ที่ได้จาก backend ควรเป็น absolute URL แล้ว
  return res.data;
};
