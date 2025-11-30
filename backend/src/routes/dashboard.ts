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

// GET /api/dashboard/trends - Trend analysis (complaints over time)
router.get('/trends', async (req: AuthRequest, res) => {
  try {
    const { days = '30' } = req.query;
    const daysNum = Math.min(365, Math.max(7, Number(days)));
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysNum);

    const where: any = {
      createdAt: { gte: startDate },
    };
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

    const complaints = await prisma.complaint.findMany({
      where,
      select: {
        createdAt: true,
        status: true,
        categoryId: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    // Group by date
    const trends: Record<string, { date: string; total: number; byStatus: Record<string, number>; byCategory: Record<string, number> }> = {};
    
    complaints.forEach((complaint) => {
      const date = complaint.createdAt.toISOString().split('T')[0];
      if (!trends[date]) {
        trends[date] = {
          date,
          total: 0,
          byStatus: {},
          byCategory: {},
        };
      }
      trends[date].total++;
      trends[date].byStatus[complaint.status] = (trends[date].byStatus[complaint.status] || 0) + 1;
      trends[date].byCategory[complaint.categoryId] = (trends[date].byCategory[complaint.categoryId] || 0) + 1;
    });

    res.json(Object.values(trends));
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// GET /api/dashboard/heatmap - Heatmap data (complaints by hour of day)
router.get('/heatmap', async (req: AuthRequest, res) => {
  try {
    const { days = '30' } = req.query;
    const daysNum = Math.min(365, Math.max(7, Number(days)));
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysNum);

    const where: any = {
      createdAt: { gte: startDate },
    };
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

    const complaints = await prisma.complaint.findMany({
      where,
      select: {
        createdAt: true,
        latitude: true,
        longitude: true,
      },
    });

    // Group by hour of day (0-23)
    const hourlyData: Record<number, number> = {};
    for (let i = 0; i < 24; i++) {
      hourlyData[i] = 0;
    }

    complaints.forEach((complaint) => {
      const hour = complaint.createdAt.getHours();
      hourlyData[hour]++;
    });

    // Location heatmap (if coordinates available)
    const locationData = complaints
      .filter((c) => c.latitude && c.longitude)
      .map((c) => ({
        lat: c.latitude!,
        lng: c.longitude!,
        count: 1,
      }));

    res.json({
      hourly: Object.entries(hourlyData).map(([hour, count]) => ({
        hour: Number(hour),
        count,
      })),
      locations: locationData,
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// GET /api/dashboard/performance - Performance KPI for officers
router.get('/performance', async (req: AuthRequest, res) => {
  try {
    if (!req.user || !['ADMIN', 'OFFICER'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const officers = await prisma.user.findMany({
      where: { role: 'OFFICER' },
      include: {
        assignedComplaints: {
          select: {
            id: true,
            status: true,
            createdAt: true,
            resolvedAt: true,
            dueDate: true,
            isOverdue: true,
          },
        },
      },
    });

    const performance = officers.map((officer) => {
      const complaints = officer.assignedComplaints;
      const total = complaints.length;
      const completed = complaints.filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED').length;
      const overdue = complaints.filter((c) => c.isOverdue).length;
      const inProgress = complaints.filter((c) => c.status === 'IN_PROGRESS').length;

      // Calculate average resolution time
      const resolvedComplaints = complaints.filter((c) => c.resolvedAt && c.createdAt);
      const avgResolutionHours = resolvedComplaints.length > 0
        ? resolvedComplaints.reduce((sum, c) => {
            const hours = (new Date(c.resolvedAt!).getTime() - new Date(c.createdAt).getTime()) / (1000 * 60 * 60);
            return sum + hours;
          }, 0) / resolvedComplaints.length
        : null;

      // On-time completion rate
      const onTime = resolvedComplaints.filter((c) => {
        if (!c.dueDate) return false;
        return c.resolvedAt && new Date(c.resolvedAt) <= new Date(c.dueDate);
      }).length;
      const onTimeRate = resolvedComplaints.length > 0 ? (onTime / resolvedComplaints.length) * 100 : 0;

      return {
        officerId: officer.id,
        officerName: officer.name,
        department: officer.departmentId,
        total,
        completed,
        inProgress,
        overdue,
        avgResolutionHours: avgResolutionHours ? Math.round(avgResolutionHours * 10) / 10 : null,
        onTimeRate: Math.round(onTimeRate * 10) / 10,
      };
    });

    // Sort by performance (on-time rate, then by total completed)
    performance.sort((a, b) => {
      if (b.onTimeRate !== a.onTimeRate) return b.onTimeRate - a.onTimeRate;
      return b.completed - a.completed;
    });

    res.json(performance);
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// GET /api/dashboard/overdue - Overdue complaints count
router.get('/overdue', async (req: AuthRequest, res) => {
  try {
    const where: any = {
      isOverdue: true,
      status: { in: ['OPEN', 'IN_PROGRESS'] },
    };
    const user = req.user;

    if (user?.role === 'RESIDENT') {
      where.createdById = user.id;
    } else if (user?.role === 'OFFICER' && user.departmentId) {
      where.OR = [
        { departmentId: user.departmentId },
        { category: { departmentId: user.departmentId } },
        { createdById: user.id },
        { assigneeId: user.id },
      ];
    }

    const count = await prisma.complaint.count({ where });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

export { router as dashboardRouter };
