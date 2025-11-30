import { Priority } from '@prisma/client';

/**
 * SLA Configuration (in hours)
 */
export const SLA_CONFIG: Record<Priority, number> = {
  URGENT: 4,    // 4 hours
  HIGH: 8,      // 8 hours
  MEDIUM: 24,  // 24 hours (1 day)
  LOW: 72,      // 72 hours (3 days)
};

/**
 * Calculate due date based on priority and creation time
 */
export function calculateDueDate(createdAt: Date, priority: Priority): Date {
  const slaHours = SLA_CONFIG[priority];
  const dueDate = new Date(createdAt);
  dueDate.setHours(dueDate.getHours() + slaHours);
  return dueDate;
}

/**
 * Check if complaint is overdue
 */
export function isOverdue(dueDate: Date | null, status: string): boolean {
  if (!dueDate) return false;
  if (status === 'RESOLVED' || status === 'CLOSED') return false;
  return new Date() > dueDate;
}

/**
 * Get remaining hours until due date
 */
export function getRemainingHours(dueDate: Date | null): number | null {
  if (!dueDate) return null;
  const now = new Date();
  const diffMs = dueDate.getTime() - now.getTime();
  const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));
  return diffHours;
}

/**
 * Get SLA status (on-time, warning, overdue)
 */
export function getSLAStatus(dueDate: Date | null, status: string): 'on-time' | 'warning' | 'overdue' {
  if (!dueDate) return 'on-time';
  if (status === 'RESOLVED' || status === 'CLOSED') return 'on-time';
  
  const remaining = getRemainingHours(dueDate);
  if (remaining === null) return 'on-time';
  
  if (remaining < 0) return 'overdue';
  if (remaining <= 2) return 'warning'; // Less than 2 hours remaining
  return 'on-time';
}

