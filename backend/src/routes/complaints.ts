import { Router, Response } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { Status, Priority, Prisma } from '@prisma/client';
import { 
  validateCreateComplaint, 
  validateUpdateComplaint,
  validateComplaintId,
  validateActivity,
  validateStatusUpdate,
  validateInternalNote,
  validateAssign,
  validatePagination
} from '../middleware/validation';
import { complaintCreationLimiter } from '../middleware/rateLimiter';
import logger from '../lib/logger';
import { 
  notifyComplaintCreated, 
  notifyComplaintStatusChanged,
  notifyComplaintAssigned 
} from '../lib/notifications';

const router = Router();

router.use(requireAuth);

router.get('/', validatePagination, async (req: AuthRequest, res: Response) => {
  const { page = '1', limit = '20', status, priority, departmentId } = req.query;
  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(100, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const where: Prisma.ComplaintWhereInput = {};
  
  if (status) where.status = status as Status;
  if (priority) where.priority = priority as Priority;
  if (departmentId) where.departmentId = String(departmentId);

  const user = req.user!;

  // ให้ user 0822222222 เห็นทุก complaint
  if (user.phoneNumber === '0822222222') {
    // ไม่ต้องเพิ่ม filter อะไร = เห็นทุก complaint
  } else if (user.role === 'RESIDENT') {
    if (user.departmentId) {
      where.AND = [
        { createdById: user.id },
        { category: { departmentId: user.departmentId } }
      ];
    } else {
      where.createdById = user.id;
    }
  } else if (user.role === 'OFFICER' && user.departmentId) {
    where.OR = [
      { departmentId: user.departmentId },
      { category: { departmentId: user.departmentId } },
      { createdById: user.id } // ให้ OFFICER เห็น complaint ที่ตัวเองสร้าง
    ];
  }

  const [items, total] = await Promise.all([
    prisma.complaint.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
      include: { 
        category: {
          include: { department: true }
        }, 
        department: true,
        attachments: true
      },
    }),
    prisma.complaint.count({ where }),
  ]);

  const mapped = items.map((c) => ({
    ...c,
    categoryName: c.category.name,
    departmentName: c.department?.name || c.category?.department?.name,
    categoryDepartmentId: c.category?.departmentId,
    attachments: c.attachments || [],
  }));

  res.json({ items: mapped, total, page: pageNum, limit: limitNum });
});

router.get('/:id', validateComplaintId, async (req: AuthRequest, res: Response) => {
  const complaint = await prisma.complaint.findUnique({
    where: { id: req.params.id },
    include: {
      category: {
        include: { department: true }
      },
      department: true,
      assignee: true,
      createdBy: true,
      attachments: true,
      activities: {
        orderBy: { createdAt: 'desc' },
        include: { 
          performedBy: {
            include: { department: true }
          }
        },
      },
    },
  });
  if (!complaint) {
    res.status(404).json({ message: 'ไม่พบเรื่องร้องเรียน' });
    return;
  }
  
  const result = {
    ...complaint,
    departmentName: complaint.department?.name || complaint.category?.department?.name,
    categoryName: complaint.category?.name,
    assigneeName: complaint.assignee?.name,
    createdByName: complaint.createdBy?.name,
    createdByPhone: complaint.createdBy?.phoneNumber,
    createdByEmail: complaint.createdBy?.email,
  };
  
  res.json(result);
});

router.post('/', complaintCreationLimiter, validateCreateComplaint, async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, categoryId, priority, projectId, attachments = [] } = req.body;
    if (!req.user) {
        res.status(401).json({ message: 'unauthorized' });
        return;
    }

    const category = await prisma.complaintCategory.findUnique({ where: { id: categoryId } });
    if (!category) {
        res.status(400).json({ message: 'หมวดหมู่ไม่ถูกต้อง' });
        return;
    }

    interface AttachmentInput {
      url: string;
      type: string;
    }

    const complaint = await prisma.complaint.create({
      data: {
        title,
        description: description?.trim() || '',
        categoryId,
        priority: priority as Priority,
        departmentId: category.departmentId || req.user.departmentId || undefined,
        projectId: projectId || req.user.projectId || null,
        createdById: req.user.id,
        attachments: attachments.length > 0 ? {
          create: (attachments as AttachmentInput[]).map((a) => ({ fileUrl: a.url, fileType: a.type })),
        } : undefined,
      }
    });

    // สร้าง notification เมื่อมี complaint ใหม่
    await notifyComplaintCreated(complaint.id, req.user.id).catch(err => {
      logger.error('Failed to create notification for new complaint', { error: err, complaintId: complaint.id });
    });

    res.status(201).json(complaint);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Internal Server Error';
    logger.error('Create Complaint Error', { error: errorMessage, userId: req.user?.id });
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

router.put('/:id', validateUpdateComplaint, async (req: AuthRequest, res: Response) => {
  const { status, description, priority } = req.body;
  const updated = await prisma.complaint.update({
    where: { id: req.params.id },
    data: { 
        status: status as Status, 
        description, 
        priority: priority as Priority 
    },
  });
  res.json(updated);
});

router.post('/:id/activity', async (req: AuthRequest, res: Response) => {
  if (!req.user) {
      res.status(401).json({ message: 'unauthorized' });
      return;
  }
  const { action, comment } = req.body;
  const activity = await prisma.complaintActivity.create({
    data: {
      action,
      comment,
      complaintId: req.params.id,
      performedById: req.user.id,
    },
  });
  res.status(201).json(activity);
});

router.patch('/:id/activity/:activityId', validateActivity, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !['OFFICER', 'ADMIN'].includes(req.user.role)) {
      res.status(403).json({ message: 'Forbidden' });
      return;
    }
    
    const { comment } = req.body;
    const activity = await prisma.complaintActivity.findUnique({
      where: { id: req.params.activityId },
    });
    
    if (!activity) {
      res.status(404).json({ message: 'ไม่พบบันทึก' });
      return;
    }
    
    if (activity.complaintId !== req.params.id) {
      res.status(400).json({ message: 'Invalid activity' });
      return;
    }
    
    const updated = await prisma.complaintActivity.update({
      where: { id: req.params.activityId },
      data: { comment },
    });
    
    res.json(updated);
  } catch (error) {
    logger.error('Complaint operation error', { error, complaintId: req.params.id, userId: req.user?.id });
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

router.delete('/:id/activity/:activityId', validateActivity, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !['OFFICER', 'ADMIN'].includes(req.user.role)) {
      res.status(403).json({ message: 'Forbidden' });
      return;
    }
    
    const activity = await prisma.complaintActivity.findUnique({
      where: { id: req.params.activityId },
    });
    
    if (!activity) {
      res.status(404).json({ message: 'ไม่พบบันทึก' });
      return;
    }
    
    if (activity.complaintId !== req.params.id) {
      res.status(400).json({ message: 'Invalid activity' });
      return;
    }
    
    await prisma.complaintActivity.delete({
      where: { id: req.params.activityId },
    });
    
    res.json({ message: 'ลบสำเร็จ' });
  } catch (error) {
    logger.error('Complaint operation error', { error, complaintId: req.params.id, userId: req.user?.id });
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

router.patch('/:id/status', validateStatusUpdate, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !['OFFICER', 'ADMIN'].includes(req.user.role)) {
      res.status(403).json({ message: 'Forbidden' });
      return;
    }
    
    // ดึงข้อมูล complaint เดิมเพื่อเช็ค status เก่า
    const oldComplaint = await prisma.complaint.findUnique({
      where: { id: req.params.id },
      select: { status: true },
    });

    if (!oldComplaint) {
      res.status(404).json({ message: 'ไม่พบเรื่องร้องเรียน' });
      return;
    }
    
    const { status } = req.body;
    const complaint = await prisma.complaint.update({
      where: { id: req.params.id },
      data: { status: status as Status },
    });
    
    await prisma.complaintActivity.create({
      data: {
        action: 'status_changed',
        comment: `เปลี่ยนสถานะเป็น ${status}`,
        complaintId: req.params.id,
        performedById: req.user.id,
      },
    });

    // สร้าง notification เมื่อ status เปลี่ยน
    if (oldComplaint.status !== status) {
      await notifyComplaintStatusChanged(
        req.params.id,
        oldComplaint.status,
        status,
        req.user.id
      ).catch(err => {
        logger.error('Failed to create notification for status change', { error: err, complaintId: req.params.id });
      });
    }
    
    res.json(complaint);
  } catch (error) {
    logger.error('Complaint operation error', { error, complaintId: req.params.id, userId: req.user?.id });
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

router.post('/:id/internal-note', validateInternalNote, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !['OFFICER', 'ADMIN'].includes(req.user.role)) {
      res.status(403).json({ message: 'Forbidden' });
      return;
    }
    
    const { note } = req.body;
    const activity = await prisma.complaintActivity.create({
      data: {
        action: 'internal_note',
        comment: note,
        complaintId: req.params.id,
        performedById: req.user.id,
      },
    });
    
    res.status(201).json(activity);
  } catch (error) {
    logger.error('Complaint operation error', { error, complaintId: req.params.id, userId: req.user?.id });
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

router.put('/:id/assign', validateAssign, async (req: AuthRequest, res: Response) => {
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

    const oldComplaint = await prisma.complaint.findUnique({
      where: { id: req.params.id },
      select: { assigneeId: true },
    });
    
    const complaint = await prisma.complaint.update({
      where: { id: req.params.id },
      data: { assigneeId },
    });
    
    await prisma.complaintActivity.create({
      data: {
        action: 'assigned',
        comment: isSelfAssign ? 'รับเรื่อง' : `มอบหมายให้ ${assigneeId}`,
        complaintId: req.params.id,
        performedById: req.user.id,
      },
    });

    // สร้าง notification เมื่อ complaint ถูกมอบหมาย
    if (assigneeId && oldComplaint?.assigneeId !== assigneeId) {
      await notifyComplaintAssigned(req.params.id, assigneeId, req.user.id).catch(err => {
        logger.error('Failed to create notification for assignment', { error: err, complaintId: req.params.id });
      });
    }
    
    res.json(complaint);
  } catch (error) {
    logger.error('Complaint operation error', { error, complaintId: req.params.id, userId: req.user?.id });
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

export { router as complaintRouter };
