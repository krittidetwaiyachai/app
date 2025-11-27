import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth';
import { AuthRequest } from '../middleware/auth';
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

const router = Router();

// ต้องล็อกอินทุก endpoint ในกลุ่มนี้
router.use(requireAuth);

router.get('/', validatePagination, async (req: AuthRequest, res) => {
  const { page = 1, limit = 20, status, priority, departmentId } = req.query;
  // Enforce pagination limits
  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(100, Math.max(1, Number(limit))); // Max 100, Min 1
  const skip = (pageNum - 1) * limitNum;

  // filter ตามสิทธิ์
  const where: {
    status?: string;
    priority?: string;
    departmentId?: string;
    createdById?: string;
    AND?: Array<{ createdById: string; category: { departmentId: string } }>;
    OR?: Array<{ departmentId: string } | { category: { departmentId: string } }>;
  } = {};
  if (status) where.status = status;
  if (priority) where.priority = priority;

  if (req.user?.role === 'RESIDENT') {
    // สำหรับ RESIDENT แสดงเฉพาะที่สร้างเอง และถ้ามี departmentId ให้กรองตาม category.departmentId ด้วย
    if (req.user.departmentId) {
      where.AND = [
        { createdById: req.user.id },
        { category: { departmentId: req.user.departmentId } }
      ];
    } else {
      where.createdById = req.user.id;
    }
  }
  if (req.user?.role === 'OFFICER' && req.user.departmentId) {
    // สำหรับ OFFICER กรองตาม departmentId หรือ category.departmentId
    where.OR = [
      { departmentId: req.user.departmentId },
      { category: { departmentId: req.user.departmentId } }
    ];
  }
  if (departmentId) where.departmentId = departmentId;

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
        department: true 
      },
    }),
    prisma.complaint.count({ where }),
  ]);

  const mapped = items.map((c) => ({
    ...c,
    categoryName: c.category.name,
    departmentName: c.department?.name || c.category?.department?.name,
    categoryDepartmentId: c.category?.departmentId,
  }));

  res.json({ items: mapped, total, page: pageNum, limit: limitNum });
});

router.get('/:id', validateComplaintId, async (req: AuthRequest, res) => {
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
  if (!complaint) return res.status(404).json({ message: 'ไม่พบเรื่องร้องเรียน' });
  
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

router.post('/', complaintCreationLimiter, validateCreateComplaint, async (req: AuthRequest, res) => {
  try {
    const { title, description, categoryId, priority, projectId, attachments = [] } = req.body;
    if (!req.user) return res.status(401).json({ message: 'unauthorized' });

    // Validation middleware handles projectId validation
    const category = await prisma.complaintCategory.findUnique({ where: { id: categoryId } });
    if (!category) return res.status(400).json({ message: 'หมวดหมู่ไม่ถูกต้อง' });

    interface AttachmentInput {
      url: string;
      type: string;
    }

    const data: {
      title: string;
      description: string;
      categoryId: string;
      priority: string;
      departmentId?: string;
      projectId: string | null;
      createdById: string;
      attachments?: {
        create: Array<{ fileUrl: string; fileType: string }>;
      };
    } = {
      title,
      description,
      categoryId,
      priority,
      departmentId: category.departmentId || req.user.departmentId || undefined,
      projectId: projectId || req.user.projectId || null,
      createdById: req.user.id,
    };

    if (attachments.length > 0) {
      data.attachments = {
        create: (attachments as AttachmentInput[]).map((a) => ({ fileUrl: a.url, fileType: a.type })),
      };
    }

    const complaint = await prisma.complaint.create({ data });
    res.status(201).json(complaint);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Internal Server Error';
    logger.error('Create Complaint Error', { error, userId: req.user?.id });
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

router.put('/:id', validateUpdateComplaint, async (req: AuthRequest, res) => {
  const { status, description, priority } = req.body;
  const updated = await prisma.complaint.update({
    where: { id: req.params.id },
    data: { status, description, priority },
  });
  res.json(updated);
});

router.post('/:id/activity', async (req: AuthRequest, res) => {
  if (!req.user) return res.status(401).json({ message: 'unauthorized' });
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

// PATCH /api/complaints/:id/activity/:activityId - แก้ไข comment (OFFICER/ADMIN)
router.patch('/:id/activity/:activityId', validateActivity, async (req: AuthRequest, res) => {
  try {
    if (!req.user || !['OFFICER', 'ADMIN'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    const { comment } = req.body;
    const activity = await prisma.complaintActivity.findUnique({
      where: { id: req.params.activityId },
    });
    
    if (!activity) {
      return res.status(404).json({ message: 'ไม่พบบันทึก' });
    }
    
    if (activity.complaintId !== req.params.id) {
      return res.status(400).json({ message: 'Invalid activity' });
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

// DELETE /api/complaints/:id/activity/:activityId - ลบ comment (OFFICER/ADMIN)
router.delete('/:id/activity/:activityId', validateActivity, async (req: AuthRequest, res) => {
  try {
    if (!req.user || !['OFFICER', 'ADMIN'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    const activity = await prisma.complaintActivity.findUnique({
      where: { id: req.params.activityId },
    });
    
    if (!activity) {
      return res.status(404).json({ message: 'ไม่พบบันทึก' });
    }
    
    if (activity.complaintId !== req.params.id) {
      return res.status(400).json({ message: 'Invalid activity' });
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

// PATCH /api/complaints/:id/status - อัปเดตสถานะ (OFFICER/ADMIN)
router.patch('/:id/status', validateStatusUpdate, async (req: AuthRequest, res) => {
  try {
    if (!req.user || !['OFFICER', 'ADMIN'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    const { status } = req.body;
    const complaint = await prisma.complaint.update({
      where: { id: req.params.id },
      data: { status },
    });
    
    // บันทึก activity
    await prisma.complaintActivity.create({
      data: {
        action: 'status_changed',
        comment: `เปลี่ยนสถานะเป็น ${status}`,
        complaintId: req.params.id,
        performedById: req.user.id,
      },
    });
    
    res.json(complaint);
  } catch (error) {
    logger.error('Complaint operation error', { error, complaintId: req.params.id, userId: req.user?.id });
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// POST /api/complaints/:id/internal-note - เพิ่ม Internal Note (OFFICER/ADMIN)
router.post('/:id/internal-note', validateInternalNote, async (req: AuthRequest, res) => {
  try {
    if (!req.user || !['OFFICER', 'ADMIN'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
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

// PUT /api/complaints/:id/assign - มอบหมายงาน (ADMIN หรือ self-assign สำหรับ OFFICER)
router.put('/:id/assign', validateAssign, async (req: AuthRequest, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    
    const { assigneeId } = req.body;
    const isSelfAssign = assigneeId === req.user.id;
    
    // ตรวจสอบสิทธิ์: ADMIN หรือ OFFICER self-assign
    if (req.user.role !== 'ADMIN' && (!isSelfAssign || req.user.role !== 'OFFICER')) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    const complaint = await prisma.complaint.update({
      where: { id: req.params.id },
      data: { assigneeId },
    });
    
    // บันทึก activity
    await prisma.complaintActivity.create({
      data: {
        action: 'assigned',
        comment: isSelfAssign ? 'รับเรื่อง' : `มอบหมายให้ ${assigneeId}`,
        complaintId: req.params.id,
        performedById: req.user.id,
      },
    });
    
    res.json(complaint);
  } catch (error) {
    logger.error('Complaint operation error', { error, complaintId: req.params.id, userId: req.user?.id });
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

export { router as complaintRouter };
