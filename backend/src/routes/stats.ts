import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth';
import { AuthRequest } from '../middleware/auth';
import logger from '../lib/logger';

const router = Router();
router.use(requireAuth);

// GET /api/stats/officer/:userId - สถิติของพนักงาน
router.get('/officer/:userId', async (req: AuthRequest, res) => {
  try {
    if (!req.user || !['OFFICER', 'ADMIN'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const userId = req.params.userId;
    
    // นับงานที่ได้รับมอบหมาย
    const assigned = await prisma.complaint.count({
      where: {
        assigneeId: userId,
        status: { in: ['OPEN', 'IN_PROGRESS'] },
      },
    });

    // นับงานที่เสร็จสิ้น
    const completed = await prisma.complaint.count({
      where: {
        assigneeId: userId,
        status: { in: ['RESOLVED', 'CLOSED'] },
      },
    });

    // นับงานที่ใกล้ถึง SLA (สมมติ 48 ชม.)
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    
    const urgent = await prisma.complaint.count({
      where: {
        assigneeId: userId,
        status: { in: ['OPEN', 'IN_PROGRESS'] },
        createdAt: { lte: twoDaysAgo },
      },
    });

    res.json({
      assigned,
      completed,
      urgent,
    });
  } catch (error) {
    logger.error('Stats error', { error, userId: req.user?.id });
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// GET /api/stats/assigned - รายการงานที่ได้รับมอบหมาย
router.get('/assigned', async (req: AuthRequest, res) => {
  try {
    if (!req.user || !['OFFICER', 'ADMIN'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const complaints = await prisma.complaint.findMany({
      where: {
        assigneeId: req.user.id,
      },
      include: {
        category: true,
        createdBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(complaints);
  } catch (error) {
    logger.error('Stats error', { error, userId: req.user?.id });
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

export { router as statsRouter };
