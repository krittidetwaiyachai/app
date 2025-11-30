/**
 * SLA utility functions
 */

export function getRemainingHours(dueDate: string | null | undefined): number | null {
  if (!dueDate) return null;
  const now = new Date();
  const due = new Date(dueDate);
  const diffMs = due.getTime() - now.getTime();
  const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));
  return diffHours;
}

export function getSLAStatus(
  dueDate: string | null | undefined,
  isOverdue: boolean | undefined,
  status: string
): 'on-time' | 'warning' | 'overdue' {
  if (status === 'RESOLVED' || status === 'CLOSED') return 'on-time';
  if (isOverdue) return 'overdue';
  if (!dueDate) return 'on-time';

  const remaining = getRemainingHours(dueDate);
  if (remaining === null) return 'on-time';
  if (remaining < 0) return 'overdue';
  if (remaining <= 2) return 'warning'; // Less than 2 hours remaining
  return 'on-time';
}

export function formatSLAHours(hours: number | null | undefined): string {
  if (hours === null || hours === undefined) return '-';
  if (hours < 0) return `เกิน ${Math.abs(hours)} ชม.`;
  if (hours < 24) return `${hours} ชม.`;
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  if (remainingHours === 0) return `${days} วัน`;
  return `${days} วัน ${remainingHours} ชม.`;
}

export function formatDueDate(dueDate: string | null | undefined): string {
  if (!dueDate) return '-';
  const date = new Date(dueDate);
  const thaiMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  return `${date.getDate()} ${thaiMonths[date.getMonth()]} ${date.getFullYear() + 543} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')} น.`;
}

