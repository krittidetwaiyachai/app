import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { ComplaintService } from '../services/complaintService';
import logger from '../lib/logger';
import { sendToComplaintWatchers } from '../lib/sse';
import { prisma } from '../lib/prisma';
import { 
  notifyComplaintStatusChanged, 
  notifyComplaintAssigned,
  notifyActivityCreated 
} from '../lib/notifications';

export class ComplaintController {
  constructor(private complaintService: ComplaintService) {}

  /**
   * GET /api/complaints - ดึงรายการ complaints
   */
  async list(req: AuthRequest, res: Response) {
    try {
      const { page = '1', limit = '20', status, priority, departmentId } = req.query;
      const pageNum = Math.max(1, Number(page));
      const limitNum = Math.min(100, Math.max(1, Number(limit)));

      const result = await this.complaintService.getComplaints(
        req.user!,
        {
          status: status as any,
          priority: priority as any,
          departmentId: departmentId as string,
        },
        { page: pageNum, limit: limitNum }
      );

      res.json(result);
    } catch (error) {
      logger.error('Error listing complaints', { error, userId: req.user?.id });
      res.status(500).json({ message: 'Internal Server Error' });
    }
  }

  /**
   * GET /api/complaints/:id - ดึง complaint ตาม ID
   */
  async getById(req: AuthRequest, res: Response) {
    try {
      const complaint = await this.complaintService.getComplaintById(req.params.id);
      if (!complaint) {
        res.status(404).json({ message: 'ไม่พบเรื่องร้องเรียน' });
        return;
      }
      res.json(complaint);
    } catch (error) {
      logger.error('Error getting complaint', { error, complaintId: req.params.id });
      res.status(500).json({ message: 'Internal Server Error' });
    }
  }

  /**
   * POST /api/complaints - สร้าง complaint ใหม่
   */
  async create(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'unauthorized' });
        return;
      }

      const complaint = await this.complaintService.createComplaint(req.user, req.body);
      res.status(201).json(complaint);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Internal Server Error';
      if (errorMessage === 'หมวดหมู่ไม่ถูกต้อง') {
        res.status(400).json({ message: errorMessage });
        return;
      }
      logger.error('Create Complaint Error', { error: errorMessage, userId: req.user?.id });
      res.status(500).json({ message: 'Internal Server Error' });
    }
  }

  /**
   * PUT /api/complaints/:id - อัพเดท complaint
   */
  async update(req: AuthRequest, res: Response) {
    try {
      const updated = await this.complaintService.updateComplaint(req.params.id, req.body);
      res.json(updated);
    } catch (error) {
      logger.error('Error updating complaint', { error, complaintId: req.params.id });
      res.status(500).json({ message: 'Internal Server Error' });
    }
  }

  /**
   * PATCH /api/complaints/:id/status - เปลี่ยนสถานะ
   */
  async updateStatus(req: AuthRequest, res: Response) {
    try {
      if (!req.user || !['OFFICER', 'ADMIN'].includes(req.user.role)) {
        res.status(403).json({ message: 'Forbidden' });
        return;
      }

      const { status } = req.body;
      const complaintId = req.params.id;
      
      // ดึง status เก่าก่อนอัพเดท
      const oldComplaint = await this.complaintService.getComplaintById(complaintId);
      const oldStatus = oldComplaint?.status || '';
      
      const complaint = await this.complaintService.updateStatus(
        complaintId,
        status,
        req.user.id
      );
      
      // ส่ง notification ให้ทุก role ที่เกี่ยวข้อง
      if (oldStatus !== status) {
        await notifyComplaintStatusChanged(complaintId, oldStatus, status, req.user.id);
      }
      
      // ส่ง SSE event ไปยังผู้ใช้ที่กำลังดู complaint นี้
      sendToComplaintWatchers(complaintId, {
        type: 'activity_updated',
        complaintId,
        action: 'status_updated',
        complaint,
      });
      
      res.json(complaint);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Internal Server Error';
      if (errorMessage === 'ไม่พบเรื่องร้องเรียน') {
        res.status(404).json({ message: errorMessage });
        return;
      }
      logger.error('Error updating complaint status', { error, complaintId: req.params.id });
      res.status(500).json({ message: 'Internal Server Error' });
    }
  }

  /**
   * PUT /api/complaints/:id/assign - มอบหมาย complaint
   */
  async assign(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      const { assigneeId } = req.body;
      const isSelfAssign = assigneeId === req.user.id;

      if (req.user.role !== 'ADMIN' && (!isSelfAssign || req.user.role !== 'OFFICER')) {
        res.status(403).json({ message: 'Forbidden' });
        return;
      }

      const complaintId = req.params.id;
      const complaint = await this.complaintService.assignComplaint(
        complaintId,
        assigneeId,
        req.user.id
      );
      
      // ส่ง notification ให้ทุก role ที่เกี่ยวข้อง
      await notifyComplaintAssigned(complaintId, assigneeId, req.user.id);
      
      // ส่ง SSE event ไปยังผู้ใช้ที่กำลังดู complaint นี้
      sendToComplaintWatchers(complaintId, {
        type: 'activity_updated',
        complaintId,
        action: 'assigned',
        complaint,
      });
      
      res.json(complaint);
    } catch (error) {
      logger.error('Error assigning complaint', { error, complaintId: req.params.id });
      res.status(500).json({ message: 'Internal Server Error' });
    }
  }

  /**
   * POST /api/complaints/:id/activity - สร้าง activity
   */
  async createActivity(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'unauthorized' });
        return;
      }

      const { action, comment } = req.body;
      const complaintId = req.params.id;
      const activity = await this.complaintService.createActivity(
        complaintId,
        action,
        comment,
        req.user.id
      );
      
      // ส่ง notification ให้ทุก role ที่เกี่ยวข้อง
      await notifyActivityCreated(complaintId, activity.id, req.user.id);
      
      // ส่ง SSE event ไปยังผู้ใช้ที่กำลังดู complaint นี้
      sendToComplaintWatchers(complaintId, {
        type: 'activity_updated',
        complaintId,
        action: 'created',
        activity,
      });
      
      res.status(201).json(activity);
    } catch (error) {
      logger.error('Error creating activity', { error, complaintId: req.params.id });
      res.status(500).json({ message: 'Internal Server Error' });
    }
  }

  /**
   * PATCH /api/complaints/:id/activity/:activityId - อัพเดท activity
   */
  async updateActivity(req: AuthRequest, res: Response) {
    try {
      if (!req.user || !['OFFICER', 'ADMIN'].includes(req.user.role)) {
        res.status(403).json({ message: 'Forbidden' });
        return;
      }

      const { comment } = req.body;
      const complaintId = req.params.id;
      const activity = await this.complaintService.updateActivity(req.params.activityId, comment);
      
      // ส่ง SSE event ไปยังผู้ใช้ที่กำลังดู complaint นี้
      sendToComplaintWatchers(complaintId, {
        type: 'activity_updated',
        complaintId,
        action: 'updated',
        activity,
      });
      
      res.json(activity);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Internal Server Error';
      if (errorMessage === 'ไม่พบบันทึก') {
        res.status(404).json({ message: errorMessage });
        return;
      }
      logger.error('Error updating activity', { error, activityId: req.params.activityId });
      res.status(500).json({ message: 'Internal Server Error' });
    }
  }

  /**
   * DELETE /api/complaints/:id/activity/:activityId - ลบ activity
   */
  async deleteActivity(req: AuthRequest, res: Response) {
    try {
      if (!req.user || !['OFFICER', 'ADMIN'].includes(req.user.role)) {
        res.status(403).json({ message: 'Forbidden' });
        return;
      }

      const complaintId = req.params.id;
      const activityId = req.params.activityId;
      
      // ดึง activity ก่อนลบเพื่อส่งข้อมูลไปใน SSE event
      const activity = await prisma.complaintActivity.findUnique({
        where: { id: activityId },
      });
      
      await this.complaintService.deleteActivity(activityId);
      
      // ส่ง SSE event ไปยังผู้ใช้ที่กำลังดู complaint นี้
      sendToComplaintWatchers(complaintId, {
        type: 'activity_updated',
        complaintId,
        action: 'deleted',
        activityId,
        activity,
      });
      
      res.json({ message: 'ลบสำเร็จ' });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Internal Server Error';
      if (errorMessage === 'ไม่พบบันทึก') {
        res.status(404).json({ message: errorMessage });
        return;
      }
      logger.error('Error deleting activity', { error, activityId: req.params.activityId });
      res.status(500).json({ message: 'Internal Server Error' });
    }
  }

  /**
   * POST /api/complaints/:id/internal-note - สร้าง internal note
   */
  async createInternalNote(req: AuthRequest, res: Response) {
    try {
      if (!req.user || !['OFFICER', 'ADMIN'].includes(req.user.role)) {
        res.status(403).json({ message: 'Forbidden' });
        return;
      }

      const { note } = req.body;
      const complaintId = req.params.id;
      const activity = await this.complaintService.createInternalNote(
        complaintId,
        note,
        req.user.id
      );
      
      // ส่ง SSE event ไปยังผู้ใช้ที่กำลังดู complaint นี้
      sendToComplaintWatchers(complaintId, {
        type: 'activity_updated',
        complaintId,
        action: 'created',
        activity,
      });
      
      res.status(201).json(activity);
    } catch (error) {
      logger.error('Error creating internal note', { error, complaintId: req.params.id });
      res.status(500).json({ message: 'Internal Server Error' });
    }
  }

  /**
   * PATCH /api/complaints/:id/priority - เปลี่ยน priority
   */
  async updatePriority(req: AuthRequest, res: Response) {
    try {
      if (!req.user || !['OFFICER', 'ADMIN'].includes(req.user.role)) {
        res.status(403).json({ message: 'Forbidden' });
        return;
      }

      const { priority, reason } = req.body;
      const complaintId = req.params.id;
      const complaint = await this.complaintService.updatePriority(
        complaintId,
        priority,
        req.user.id,
        reason
      );
      
      // ส่ง SSE event ไปยังผู้ใช้ที่กำลังดู complaint นี้
      sendToComplaintWatchers(complaintId, {
        type: 'activity_updated',
        complaintId,
        action: 'priority_updated',
        complaint,
      });
      
      res.json(complaint);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Internal Server Error';
      if (errorMessage === 'ไม่พบเรื่องร้องเรียน') {
        res.status(404).json({ message: errorMessage });
        return;
      }
      logger.error('Error updating complaint priority', { error, complaintId: req.params.id });
      res.status(500).json({ message: 'Internal Server Error' });
    }
  }
}

