export type Role = 'RESIDENT' | 'OFFICER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
   phoneNumber?: string;
  role: Role;
  departmentId?: string | null;
  projectId?: string | null;
}
