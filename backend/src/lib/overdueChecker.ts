import { prisma } from './prisma';
import { isOverdue } from './sla';
import { sendNotificationToUser } from './sse';
import logger from './logger';

/**
 * ตรวจสอบและอัพเดท overdue complaints
 * ควรเรียกใช้เป็น periodic job (เช่น ทุก 15 นาที)
 */
export async function checkAndUpdateOverdue() {
  try {
    // ดึง complaints ที่ยังไม่ resolved และมี dueDate
    const complaints = await prisma.complaint.findMany({
      where: {
        status: { in: ['OPEN', 'IN_PROGRESS'] },
        dueDate: { not: null },
        isOverdue: false,
      },
      include: {
        assignee: true,
        createdBy: true,
      },
    });

    const now = new Date();
    let updatedCount = 0;

    for (const complaint of complaints) {
      if (complaint.dueDate && isOverdue(complaint.dueDate, complaint.status)) {
        // Mark as overdue
        await prisma.complaint.update({
          where: { id: complaint.id },
          data: { isOverdue: true },
        });

        updatedCount++;

        // Send notification to assignee if exists
        if (complaint.assigneeId) {
          sendNotificationToUser(complaint.assigneeId, {
            type: 'overdue_notification',
            notification: {
              title: '⚠️ งานเกินกำหนด',
              message: `เรื่องร้องเรียน "${complaint.title}" เกินกำหนด SLA แล้ว`,
              complaintId: complaint.id,
            },
          });
        }

        // Send notification to admins
        const admins = await prisma.user.findMany({
          where: { role: 'ADMIN' },
          select: { id: true },
        });

        for (const admin of admins) {
          sendNotificationToUser(admin.id, {
            type: 'overdue_notification',
            notification: {
              title: '⚠️ งานเกินกำหนด',
              message: `เรื่องร้องเรียน "${complaint.title}" เกินกำหนด SLA แล้ว (ผู้รับผิดชอบ: ${complaint.assignee?.name || 'ยังไม่ได้รับมอบหมาย'})`,
              complaintId: complaint.id,
            },
          });
        }

        logger.warn('Complaint marked as overdue', {
          complaintId: complaint.id,
          dueDate: complaint.dueDate,
        });
      }
    }

    if (updatedCount > 0) {
      logger.info(`Marked ${updatedCount} complaints as overdue`);
    }

    return updatedCount;
  } catch (error) {
    logger.error('Error checking overdue complaints', { error });
    throw error;
  }
}

