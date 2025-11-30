import { Status, Priority } from '@prisma/client';
import { ComplaintRepository, ComplaintFilters, PaginationParams } from '../repositories/complaintRepository';
import { ActivityRepository } from '../repositories/activityRepository';
import { prisma } from '../lib/prisma';
import { 
  notifyComplaintCreated, 
  notifyComplaintStatusChanged,
  notifyComplaintAssigned 
} from '../lib/notifications';
import { calculateDueDate, isOverdue, SLA_CONFIG } from '../lib/sla';
import logger from '../lib/logger';

export interface CreateComplaintData {
  title: string;
  description: string;
  categoryId: string;
  priority: Priority;
  projectId?: string;
  attachments?: Array<{ url: string; type: string }>;
  latitude?: number | null;
  longitude?: number | null;
}

export interface UpdateComplaintData {
  status?: Status;
  description?: string;
  priority?: Priority;
}

export class ComplaintService {
  constructor(
    private complaintRepo: ComplaintRepository,
    private activityRepo: ActivityRepository
  ) {}

  /**
   * ดึงรายการ complaints
   */
  async getComplaints(
    user: { id: string; role: string; departmentId?: string | null; phoneNumber?: string },
    filters: ComplaintFilters = {},
    pagination: PaginationParams
  ) {
    return this.complaintRepo.findMany(user, filters, pagination);
  }

  /**
   * ดึง complaint ตาม ID
   */
  async getComplaintById(id: string) {
    const complaint = await this.complaintRepo.findById(id);
    if (!complaint) {
      return null;
    }

    return {
      ...complaint,
      departmentName: complaint.department?.name || complaint.category?.department?.name,
      categoryName: complaint.category?.name,
      assigneeName: complaint.assignee?.name,
      createdByName: complaint.createdBy?.name,
      createdByPhone: complaint.createdBy?.phoneNumber,
      createdByEmail: complaint.createdBy?.email,
    };
  }

  /**
   * สร้าง complaint ใหม่
   */
  async createComplaint(
    user: { id: string; departmentId?: string | null; projectId?: string | null },
    data: CreateComplaintData
  ) {
    // Validate category
    const category = await prisma.complaintCategory.findUnique({ 
      where: { id: data.categoryId } 
    });
    if (!category) {
      throw new Error('หมวดหมู่ไม่ถูกต้อง');
    }

    // Calculate SLA
    const createdAt = new Date();
    const dueDate = calculateDueDate(createdAt, data.priority);
    const slaHours = SLA_CONFIG[data.priority];

    // Create complaint
    const complaint = await this.complaintRepo.create({
      title: data.title,
      description: data.description?.trim() || '',
      categoryId: data.categoryId,
      priority: data.priority,
      departmentId: category.departmentId || user.departmentId || undefined,
      projectId: data.projectId || user.projectId || null,
      createdById: user.id,
      attachments: data.attachments,
      latitude: data.latitude,
      longitude: data.longitude,
      slaHours,
      dueDate,
      isOverdue: false,
    });

    // Send notification (non-blocking)
    notifyComplaintCreated(complaint.id, user.id).catch(err => {
      logger.error('Failed to create notification for new complaint', { 
        error: err, 
        complaintId: complaint.id 
      });
    });

    return complaint;
  }

  /**
   * อัพเดท complaint
   */
  async updateComplaint(id: string, data: UpdateComplaintData) {
    return this.complaintRepo.update(id, data);
  }

  /**
   * เปลี่ยนสถานะ complaint
   */
  async updateStatus(
    id: string,
    newStatus: Status,
    userId: string
  ) {
    // Get old status
    const oldStatus = await this.complaintRepo.getStatus(id);
    if (!oldStatus) {
      throw new Error('ไม่พบเรื่องร้องเรียน');
    }

    // Update status and resolvedAt if resolved
    const updateData: any = { status: newStatus };
    if (newStatus === 'RESOLVED' || newStatus === 'CLOSED') {
      updateData.resolvedAt = new Date();
      updateData.isOverdue = false; // Clear overdue when resolved
    }

    // Update status
    const complaint = await this.complaintRepo.update(id, updateData);

    // Create activity
    await this.activityRepo.create({
      action: 'status_changed',
      comment: `เปลี่ยนสถานะเป็น ${newStatus}`,
      complaintId: id,
      performedById: userId,
    });

    // Send notification if status changed
    if (oldStatus !== newStatus) {
      notifyComplaintStatusChanged(id, oldStatus, newStatus, userId).catch(err => {
        logger.error('Failed to create notification for status change', { 
          error: err, 
          complaintId: id 
        });
      });
    }

    return complaint;
  }

  /**
   * มอบหมาย complaint
   */
  async assignComplaint(
    id: string,
    assigneeId: string,
    assignedById: string
  ) {
    // Get old assignee
    const oldAssigneeId = await this.complaintRepo.getAssigneeId(id);

    // Update assignee
    const complaint = await this.complaintRepo.update(id, { assigneeId });

    // Create activity
    const isSelfAssign = assigneeId === assignedById;
    await this.activityRepo.create({
      action: 'assigned',
      comment: isSelfAssign ? 'รับเรื่อง' : `มอบหมายให้ ${assigneeId}`,
      complaintId: id,
      performedById: assignedById,
    });

    // Send notification if assignee changed
    if (oldAssigneeId !== assigneeId) {
      notifyComplaintAssigned(id, assigneeId, assignedById).catch(err => {
        logger.error('Failed to create notification for assignment', { 
          error: err, 
          complaintId: id 
        });
      });
    }

    return complaint;
  }

  /**
   * สร้าง activity
   */
  async createActivity(
    complaintId: string,
    action: string,
    comment: string | undefined,
    performedById: string
  ) {
    return this.activityRepo.create({
      complaintId,
      action,
      comment: comment || null,
      performedById,
    });
  }

  /**
   * อัพเดท activity
   */
  async updateActivity(activityId: string, comment: string) {
    const activity = await this.activityRepo.findById(activityId);
    if (!activity) {
      throw new Error('ไม่พบบันทึก');
    }

    return this.activityRepo.update(activityId, { comment });
  }

  /**
   * ลบ activity
   */
  async deleteActivity(activityId: string) {
    const activity = await this.activityRepo.findById(activityId);
    if (!activity) {
      throw new Error('ไม่พบบันทึก');
    }

    return this.activityRepo.delete(activityId);
  }

  /**
   * สร้าง internal note
   */
  async createInternalNote(
    complaintId: string,
    note: string,
    userId: string
  ) {
    return this.activityRepo.create({
      action: 'internal_note',
      comment: note,
      complaintId,
      performedById: userId,
    });
  }
}

