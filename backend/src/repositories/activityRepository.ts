import { prisma } from '../lib/prisma';

export class ActivityRepository {
  /**
   * สร้าง activity ใหม่
   */
  async create(data: {
    complaintId: string;
    action: string;
    comment?: string | null;
    performedById: string;
  }) {
    return prisma.complaintActivity.create({
      data,
    });
  }

  /**
   * ดึง activity ตาม ID
   */
  async findById(id: string) {
    return prisma.complaintActivity.findUnique({
      where: { id },
    });
  }

  /**
   * อัพเดท activity
   */
  async update(id: string, data: { comment: string }) {
    return prisma.complaintActivity.update({
      where: { id },
      data,
    });
  }

  /**
   * ลบ activity
   */
  async delete(id: string) {
    return prisma.complaintActivity.delete({
      where: { id },
    });
  }
}

