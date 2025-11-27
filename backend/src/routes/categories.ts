import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest, requireAuth } from '../middleware/auth';

const router = Router();

const defaultCategories = [
  { name: 'เสียงดัง', description: 'การรบกวนจากเสียง' },
  { name: 'ขยะ', description: 'การจัดการขยะและความสะอาด' },
  { name: 'สุขาภิบาล', description: 'ระบบระบายน้ำและสุขอนามัย' },
  { name: 'น้ำขัง', description: 'ปัญหาน้ำท่วมขัง' },
  { name: 'ความปลอดภัย', description: 'ความปลอดภัยในชีวิตและทรัพย์สิน' },
  { name: 'ไฟฟ้า/ประปา', description: 'สาธารณูปโภคพื้นฐาน' },
  { name: 'จราจร', description: 'ปัญหาการจราจรและทางเท้า' },
  { name: 'อื่นๆ', description: 'เรื่องร้องเรียนอื่นๆ' },
];

router.get('/', async (_req, res) => {
  let categories = await prisma.complaintCategory.findMany({
    orderBy: { name: 'asc' },
    include: { department: true },
  });

  if (categories.length === 0) {
    await prisma.complaintCategory.createMany({
      data: defaultCategories,
      skipDuplicates: true,
    });
    categories = await prisma.complaintCategory.findMany({
      orderBy: { name: 'asc' },
      include: { department: true },
    });
  }

  res.json(
    categories.map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      departmentId: c.departmentId,
      departmentName: c.department?.name,
    }))
  );
});

router.post('/', requireAuth, async (req: AuthRequest, res) => {
  if (req.user?.role !== 'ADMIN') return res.status(403).json({ message: 'forbidden' });
  const { name, description } = req.body;
  const created = await prisma.complaintCategory.create({ data: { name, description } });
  res.status(201).json(created);
});

export { router as categoryRouter };
