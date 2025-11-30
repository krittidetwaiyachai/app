import { prisma } from './prisma';
import { NotificationType } from '@prisma/client';
import { sendNotificationToUser } from './sse';

interface CreateNotificationParams {
  userId: string;
  complaintId?: string;
  type: NotificationType;
  title: string;
  message: string;
}

/**
 * สร้าง notification สำหรับ user
 */
export async function createNotification(params: CreateNotificationParams) {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId: params.userId,
        complaintId: params.complaintId,
        type: params.type,
        title: params.title,
        message: params.message,
      },
      include: {
        complaint: {
          select: {
            id: true,
            title: true,
            status: true,
          },
        },
      },
    });
    
    // Send SSE event to user if connected
    sendNotificationToUser(params.userId, {
      type: 'new_notification',
      notification,
    });
    
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
}

/**
 * สร้าง notifications สำหรับหลาย users
 */
export async function createNotificationsForUsers(
  userIds: string[],
  params: Omit<CreateNotificationParams, 'userId'>
) {
  try {
    const notifications = await Promise.all(
      userIds.map((userId) =>
        prisma.notification.create({
          data: {
            userId,
            complaintId: params.complaintId,
            type: params.type,
            title: params.title,
            message: params.message,
          },
          include: {
            complaint: {
              select: {
                id: true,
                title: true,
                status: true,
              },
            },
          },
        })
      )
    );
    
    // Send SSE events to all connected users
    notifications.forEach((notification) => {
      sendNotificationToUser(notification.userId, {
        type: 'new_notification',
        notification,
      });
    });
    
    return notifications;
  } catch (error) {
    console.error('Error creating notifications for users:', error);
    throw error;
  }
}

/**
 * สร้าง notification เมื่อมี complaint ใหม่
 */
export async function notifyComplaintCreated(complaintId: string, createdById: string) {
  try {
    const complaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
      include: {
        category: {
          include: { department: { include: { users: true } } },
        },
        department: { include: { users: true } },
      },
    });

    if (!complaint) return;

    // ส่ง notification ไปยัง officers ใน department ที่เกี่ยวข้อง
    const targetUserIds: string[] = [];

    // เพิ่ม officers ใน department ของ category
    if (complaint.category?.department?.users) {
      const officerIds = complaint.category.department.users
        .filter((u) => u.role === 'OFFICER' && u.id !== createdById)
        .map((u) => u.id);
      targetUserIds.push(...officerIds);
    }

    // เพิ่ม officers ใน department ของ complaint
    if (complaint.department?.users) {
      const officerIds = complaint.department.users
        .filter((u) => u.role === 'OFFICER' && u.id !== createdById)
        .map((u) => u.id);
      targetUserIds.push(...officerIds);
    }

    // เพิ่ม admins
    const admins = await prisma.user.findMany({
      where: { role: 'ADMIN' },
      select: { id: true },
    });
    const adminIds = admins.map((a) => a.id).filter((id) => id !== createdById);
    targetUserIds.push(...adminIds);

    // ลบ duplicates
    const uniqueUserIds = [...new Set(targetUserIds)];

    if (uniqueUserIds.length > 0) {
      await createNotificationsForUsers(uniqueUserIds, {
        complaintId,
        type: 'COMPLAINT_CREATED',
        title: 'เรื่องร้องเรียนใหม่',
        message: `มีเรื่องร้องเรียนใหม่: ${complaint.title}`,
      });
    }
  } catch (error) {
    console.error('Error notifying complaint created:', error);
  }
}

/**
 * สร้าง notification เมื่อ complaint status เปลี่ยน
 */
export async function notifyComplaintStatusChanged(
  complaintId: string,
  oldStatus: string,
  newStatus: string,
  updatedById: string
) {
  try {
    const complaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
      include: {
        createdBy: true,
        assignee: true,
      },
    });

    if (!complaint) return;

    const statusLabels: Record<string, string> = {
      OPEN: 'เปิดใหม่',
      IN_PROGRESS: 'กำลังดำเนินการ',
      RESOLVED: 'แก้ไขแล้ว',
      CLOSED: 'ปิดแล้ว',
    };

    const targetUserIds: string[] = [];

    // ส่งให้ผู้สร้าง complaint
    if (complaint.createdById !== updatedById) {
      targetUserIds.push(complaint.createdById);
    }

    // ส่งให้ผู้ที่ได้รับมอบหมาย
    if (complaint.assigneeId && complaint.assigneeId !== updatedById) {
      targetUserIds.push(complaint.assigneeId);
    }

    if (targetUserIds.length > 0) {
      await createNotificationsForUsers(targetUserIds, {
        complaintId,
        type: 'COMPLAINT_STATUS_CHANGED',
        title: 'สถานะเปลี่ยน',
        message: `เรื่องร้องเรียน "${complaint.title}" เปลี่ยนสถานะเป็น ${statusLabels[newStatus] || newStatus}`,
      });
    }
  } catch (error) {
    console.error('Error notifying status changed:', error);
  }
}

/**
 * สร้าง notification เมื่อ complaint ถูกมอบหมาย
 */
export async function notifyComplaintAssigned(
  complaintId: string,
  assigneeId: string,
  assignedById: string
) {
  try {
    if (assigneeId === assignedById) return;

    const complaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
    });

    if (!complaint) return;

    await createNotification({
      userId: assigneeId,
      complaintId,
      type: 'COMPLAINT_ASSIGNED',
      title: 'ได้รับมอบหมาย',
      message: `คุณได้รับมอบหมายเรื่องร้องเรียน: ${complaint.title}`,
    });
  } catch (error) {
    console.error('Error notifying complaint assigned:', error);
  }
}

