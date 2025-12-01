import { Router } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

/**
 * GET /api/projects
 * ดึงรายการโครงการที่เคยใช้จาก complaints และ users
 */
router.get('/', async (_req, res) => {
  try {
    // ดึง projectId ทั้งหมดจาก complaints และ users ที่ไม่ใช่ null
    const [complaintProjects, userProjects] = await Promise.all([
      prisma.complaint.findMany({
        where: {
          projectId: {
            not: null,
          },
        },
        select: {
          projectId: true,
        },
        distinct: ['projectId'],
      }),
      prisma.user.findMany({
        where: {
          projectId: {
            not: null,
          },
        },
        select: {
          projectId: true,
        },
        distinct: ['projectId'],
      }),
    ]);

    // รวมและลบ duplicate
    const allProjects = new Set<string>();
    complaintProjects.forEach((c) => {
      if (c.projectId) allProjects.add(c.projectId);
    });
    userProjects.forEach((u) => {
      if (u.projectId) allProjects.add(u.projectId);
    });

    // แปลงเป็น array และเรียงตามตัวอักษร
    const projects = Array.from(allProjects)
      .sort()
      .map((projectId) => ({
        id: projectId,
        name: projectId,
      }));

    res.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ message: 'Failed to fetch projects' });
  }
});

export { router as projectRouter };

