import { prisma } from './prisma';
import { NotificationType } from '@prisma/client';
import { sendNotificationToUser, sendToComplaintWatchers } from './sse';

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
    
    // ถ้ามี complaintId ส่งไปยัง complaint watchers ด้วย
    if (params.complaintId) {
      sendToComplaintWatchers(params.complaintId, {
        type: 'new_notification',
        notification,
      });
    }
    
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
      // ส่งไปยัง notification stream (userId)
      sendNotificationToUser(notification.userId, {
        type: 'new_notification',
        notification,
      });
      
      // ถ้ามี complaintId ส่งไปยัง complaint watchers ด้วย (userId-complaintId)
      if (notification.complaintId) {
        sendToComplaintWatchers(notification.complaintId, {
          type: 'new_notification',
          notification,
        });
      }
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
 * ดึง users ที่เกี่ยวข้องทั้งหมดกับ complaint (createdBy, assignee, officers, admins)
 */
async function getRelatedUsers(complaintId: string, excludeUserId?: string): Promise<string[]> {
  const complaint = await prisma.complaint.findUnique({
    where: { id: complaintId },
    include: {
      createdBy: true,
      assignee: true,
      category: {
        include: { department: { include: { users: true } } },
      },
      department: { include: { users: true } },
    },
  });

  if (!complaint) return [];

  const targetUserIds: string[] = [];

  // เพิ่มผู้สร้าง complaint
  if (complaint.createdById && complaint.createdById !== excludeUserId) {
    targetUserIds.push(complaint.createdById);
  }

  // เพิ่มผู้ที่ได้รับมอบหมาย
  if (complaint.assigneeId && complaint.assigneeId !== excludeUserId) {
    targetUserIds.push(complaint.assigneeId);
  }

  // เพิ่ม officers ใน department ของ category
  if (complaint.category?.department?.users) {
    const officerIds = complaint.category.department.users
      .filter((u) => (u.role === 'OFFICER' || u.role === 'ADMIN') && u.id !== excludeUserId)
      .map((u) => u.id);
    targetUserIds.push(...officerIds);
  }

  // เพิ่ม officers ใน department ของ complaint
  if (complaint.department?.users) {
    const officerIds = complaint.department.users
      .filter((u) => (u.role === 'OFFICER' || u.role === 'ADMIN') && u.id !== excludeUserId)
      .map((u) => u.id);
    targetUserIds.push(...officerIds);
  }

  // เพิ่ม admins ทั้งหมด
  const admins = await prisma.user.findMany({
    where: { role: 'ADMIN' },
    select: { id: true },
  });
  const adminIds = admins
    .map((a) => a.id)
    .filter((id) => id !== excludeUserId && !targetUserIds.includes(id));
  targetUserIds.push(...adminIds);

  // ลบ duplicates
  return [...new Set(targetUserIds)];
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
    });

    if (!complaint) return;

    const statusLabels: Record<string, string> = {
      OPEN: 'เปิดใหม่',
      IN_PROGRESS: 'กำลังดำเนินการ',
      RESOLVED: 'แก้ไขแล้ว',
      CLOSED: 'ปิดแล้ว',
    };

    // ดึง users ที่เกี่ยวข้องทั้งหมด
    const targetUserIds = await getRelatedUsers(complaintId, updatedById);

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
    const complaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
      include: {
        assignee: true,
      },
    });

    if (!complaint) return;

    // ดึง users ที่เกี่ยวข้องทั้งหมด
    const targetUserIds = await getRelatedUsers(complaintId, assignedById);

    // เพิ่ม assignee ถ้ายังไม่มี
    if (assigneeId && assigneeId !== assignedById && !targetUserIds.includes(assigneeId)) {
      targetUserIds.push(assigneeId);
    }

    if (targetUserIds.length > 0) {
      const assigneeName = complaint.assignee?.name || 'ผู้ใช้';
      await createNotificationsForUsers(targetUserIds, {
        complaintId,
        type: 'COMPLAINT_ASSIGNED',
        title: 'ได้รับมอบหมาย',
        message: `เรื่องร้องเรียน "${complaint.title}" ถูกมอบหมายให้ ${assigneeName}`,
      });
    }
  } catch (error) {
    console.error('Error notifying complaint assigned:', error);
  }
}

/**
 * สร้าง notification เมื่อมี activity ใหม่ (timeline)
 */
export async function notifyActivityCreated(
  complaintId: string,
  activityId: string,
  performedById: string
) {
  try {
    const activity = await prisma.complaintActivity.findUnique({
      where: { id: activityId },
      include: {
        performedBy: true,
        complaint: true,
      },
    });

    if (!activity || !activity.complaint) return;

    // ดึง users ที่เกี่ยวข้องทั้งหมด
    const targetUserIds = await getRelatedUsers(complaintId, performedById);

    if (targetUserIds.length > 0) {
      const performerName = activity.performedBy.name || 'ผู้ใช้';
      const actionLabels: Record<string, string> = {
        COMMENT: 'แสดงความคิดเห็น',
        UPDATE: 'อัพเดท',
        STATUS_CHANGE: 'เปลี่ยนสถานะ',
        ASSIGN: 'มอบหมาย',
        ATTACHMENT: 'แนบไฟล์',
      };
      const actionLabel = actionLabels[activity.action] || activity.action;
      const message = activity.comment 
        ? `${performerName} ${actionLabel}: ${activity.comment.substring(0, 100)}${activity.comment.length > 100 ? '...' : ''}`
        : `${performerName} ${actionLabel}`;

      await createNotificationsForUsers(targetUserIds, {
        complaintId,
        type: 'COMPLAINT_COMMENT',
        title: 'อัพเดทใหม่',
        message: `เรื่องร้องเรียน "${activity.complaint.title}": ${message}`,
      });
    }
  } catch (error) {
    console.error('Error notifying activity created:', error);
  }
}

