import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(requireAuth);

router.get('/summary', async (req: AuthRequest, res) => {
  const where: any = {};
  const user = req.user;

  if (user?.role === 'RESIDENT') {
    where.createdById = user.id;
  } else if (user?.role === 'OFFICER' && user.departmentId) {
    // เห็น complaint ที่เกี่ยวข้องกับฝ่ายตัวเอง
    where.OR = [
      { departmentId: user.departmentId },
      { category: { departmentId: user.departmentId } },
      { createdById: user.id }, // เห็น complaint ที่ตัวเองสร้าง
    ];
  }
  // ADMIN เห็นทุก complaint (ไม่มี filter)

  const [newCount, inProgress, resolved, closed] = await Promise.all([
    prisma.complaint.count({ where: { ...where, status: 'OPEN' } }),
    prisma.complaint.count({ where: { ...where, status: 'IN_PROGRESS' } }),
    prisma.complaint.count({ where: { ...where, status: 'RESOLVED' } }),
    prisma.complaint.count({ where: { ...where, status: 'CLOSED' } }),
  ]);

  res.json({ new: newCount, inProgress, resolved, closed });
});

router.get('/by-category', async (req: AuthRequest, res) => {
  const where: any = {};
  const user = req.user;

  if (user?.role === 'RESIDENT') {
    where.createdById = user.id;
  } else if (user?.role === 'OFFICER' && user.departmentId) {
    where.OR = [
      { departmentId: user.departmentId },
      { category: { departmentId: user.departmentId } },
      { createdById: user.id },
    ];
  }

  const grouped = await prisma.complaint.groupBy({
    by: ['categoryId'],
    where,
    _count: true,
  });
  const categories = await prisma.complaintCategory.findMany({
    where: { id: { in: grouped.map((g) => g.categoryId) } },
  });
  const result = grouped.map((g) => ({
    categoryId: g.categoryId,
    name: categories.find((c) => c.id === g.categoryId)?.name || 'ไม่ทราบ',
    total: g._count,
  }));
  res.json(result);
});

router.get('/by-department', async (req: AuthRequest, res) => {
  const where: any = {};
  const user = req.user;

  if (user?.role === 'RESIDENT') {
    where.createdById = user.id;
  } else if (user?.role === 'OFFICER' && user.departmentId) {
    where.OR = [
      { departmentId: user.departmentId },
      { category: { departmentId: user.departmentId } },
      { createdById: user.id },
    ];
  }

  const grouped = await prisma.complaint.groupBy({
    by: ['departmentId'],
    where,
    _count: true,
  });
  const departments = await prisma.department.findMany({
    where: { id: { in: grouped.map((g) => g.departmentId).filter((id): id is string => !!id) } },
  });
  const result = grouped.map((g) => ({
    departmentId: g.departmentId,
    name: departments.find((d) => d.id === g.departmentId)?.name || 'ไม่ทราบ',
    total: g._count,
  }));
  res.json(result);
});

export { router as dashboardRouter };
