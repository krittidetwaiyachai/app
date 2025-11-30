import { Router, Response } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { Prisma } from '@prisma/client';
import { registerSSEConnection } from '../lib/sse';

const router = Router();

router.use(requireAuth);

// SSE endpoint for real-time notifications
router.get('/stream', (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;
  registerSSEConnection(userId, res);
  
  // Handle client disconnect
  req.on('close', () => {
    res.end();
  });
});

// GET /api/notifications - ดึง notifications ของ user
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '20', unread } = req.query;
    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(100, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const where: Prisma.NotificationWhereInput = {
      userId: req.user!.id,
    };

    if (unread === 'true') {
      where.read = false;
    }

    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        include: {
          complaint: {
            select: {
              id: true,
              title: true,
              status: true,
            },
          },
        },
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({
        where: {
          userId: req.user!.id,
          read: false,
        },
      }),
    ]);

    res.json({
      items: notifications,
      total,
      page: pageNum,
      limit: limitNum,
      unreadCount,
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// GET /api/notifications/unread-count - ดึงจำนวน unread
router.get('/unread-count', async (req: AuthRequest, res: Response) => {
  try {
    const count = await prisma.notification.count({
      where: {
        userId: req.user!.id,
        read: false,
      },
    });

    res.json({ count });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ error: 'Failed to fetch unread count' });
  }
});

// PUT /api/notifications/:id/read - mark as read
router.put('/:id/read', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const notification = await prisma.notification.update({
      where: {
        id,
        userId: req.user!.id, // Ensure user owns this notification
      },
      data: {
        read: true,
      },
    });

    res.json(notification);
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
});

// PUT /api/notifications/read-all - mark all as read
router.put('/read-all', async (req: AuthRequest, res: Response) => {
  try {
    await prisma.notification.updateMany({
      where: {
        userId: req.user!.id,
        read: false,
      },
      data: {
        read: true,
      },
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ error: 'Failed to mark all notifications as read' });
  }
});

export { router as notificationsRouter };

