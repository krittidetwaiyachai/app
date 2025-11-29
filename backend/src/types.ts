export type Role = 'RESIDENT' | 'OFFICER' | 'ADMIN';

export interface AuthUser {
  id: string;
  role: Role;
  departmentId?: string | null;
  projectId?: string | null;
  email?: string;
  name?: string;
  phoneNumber?: string;
}
