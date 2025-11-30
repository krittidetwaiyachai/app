export type Status = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface Complaint {
  id: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  categoryId: string;
  categoryName?: string;
  categoryDepartmentId?: string | null;
  departmentId: string;
  departmentName?: string;
  projectId?: string | null;
  assigneeId?: string;
  attachments?: Attachment[];
  // Geolocation
  latitude?: number | null;
  longitude?: number | null;
  // SLA & Tracking
  slaHours?: number | null;
  dueDate?: string | null;
  isOverdue?: boolean;
  resolvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ComplaintDetail extends Complaint {
  attachments?: Attachment[];
  activities?: ComplaintActivity[];
  category?: { id: string; name: string; departmentId?: string | null; department?: { id: string; name: string } | null };
  assigneeName?: string;
  assignee?: { id: string; name: string };
  createdByName?: string;
  createdByPhone?: string;
  createdByEmail?: string;
  createdBy?: { id: string; name: string; phoneNumber?: string; email?: string };
}

export interface ComplaintPayload {
  title: string;
  description: string;
  categoryId: string;
  priority: Priority;
  departmentId?: string;
  projectId?: string;
  attachments?: { url: string; type: string }[];
  // Geolocation
  latitude?: number | null;
  longitude?: number | null;
}

export interface ComplaintActivity {
  id: string;
  action: string;
  comment?: string;
  createdAt: string;
  updatedAt?: string;
  performedBy?: { 
    id: string; 
    name: string;
    department?: { id: string; name: string } | null;
  };
}

export interface Attachment {
  id: string;
  fileUrl: string;
  fileType: string;
  createdAt: string;
}

export interface ComplaintListResponse {
  items: Complaint[];
  total: number;
  page: number;
  limit: number;
}

export interface DashboardSummary {
  new: number;
  inProgress: number;
  resolved: number;
  closed: number;
  byCategory?: { name: string; total: number }[];
}
