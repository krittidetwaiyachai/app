export const formatDate = (iso: string) => new Date(iso).toLocaleString('th-TH');

export const translatePriority = (priority: string): string => {
  const map: Record<string, string> = {
    'LOW': 'ต่ำ',
    'MEDIUM': 'ปานกลาง',
    'HIGH': 'สูง',
    'URGENT': 'เร่งด่วน',
  };
  return map[priority] || priority;
};
