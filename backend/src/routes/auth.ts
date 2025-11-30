import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { AuthUser, Role } from '../types';
import { validateLogin, validateRegister } from '../middleware/validation';
import logger from '../lib/logger';

const router = Router();

const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET environment variable is required in production');
    }
    console.warn('⚠️  WARNING: Using default JWT_SECRET. This should only be used in development!');
    return 'devsecret';
  }
  return secret;
};

const signToken = (user: AuthUser & { phoneNumber?: string }) =>
  jwt.sign(
    { id: user.id, role: user.role, departmentId: user.departmentId, projectId: user.projectId, email: user.email, name: user.name, phoneNumber: user.phoneNumber },
    getJwtSecret(),
    { expiresIn: '7d' }
  );

// Predefined roles/names for known test numbers
const phoneRolePresets: Record<
  string,
  {
    role: Role;
    name: string;
  }
> = {
  '0811111111': { role: 'ADMIN', name: 'Admin' },
  '0822222222': { role: 'OFFICER', name: 'Officer วิศวกรรม' },
  '0833333333': { role: 'RESIDENT', name: 'Resident' },
  '0844444444': { role: 'OFFICER', name: 'Officer วิศวกรรม' },
  '0855555555': { role: 'OFFICER', name: 'Officer สิ่งแวดล้อม' },
  '0866666666': { role: 'OFFICER', name: 'Officer รปภ.' },
  '0877777777': { role: 'OFFICER', name: 'Officer IT' },
  '0888888888': { role: 'OFFICER', name: 'Officer การเงิน' },
  '0899999999': { role: 'OFFICER', name: 'Officer บริการลูกบ้าน' },
};

router.post('/register', validateRegister, async (req, res) => {
  const { name, email, password, departmentId, projectId, phoneNumber } = req.body;
  if (!name || !email || !password || !phoneNumber) {
    return res.status(400).json({ message: 'ข้อมูลไม่ครบ' });
  }

  const normalizedPhone = phoneNumber.replace(/\D/g, '');

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(400).json({ message: 'อีเมลนี้ถูกใช้แล้ว' });
  }

  const existingPhone = await prisma.user.findUnique({ where: { phoneNumber: normalizedPhone } });
  if (existingPhone) {
    return res.status(400).json({ message: 'เบอร์โทรศัพท์นี้ถูกใช้แล้ว' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, phoneNumber: normalizedPhone, passwordHash, departmentId, projectId, role: 'RESIDENT' as Role },
  });

  const token = signToken({
    id: user.id,
    role: user.role as Role,
    departmentId: user.departmentId,
    projectId: user.projectId,
    email: user.email ?? undefined,
    name: user.name,
    phoneNumber: user.phoneNumber,
  });
  res.status(201).json({ token, user });
});

router.post('/login', validateLogin, async (req, res) => {
  const { phoneNumber } = req.body;

  try {
    if (!phoneNumber || typeof phoneNumber !== 'string') {
      return res.status(400).json({ message: 'กรุณากรอกหมายเลขโทรศัพท์' });
    }

    const normalizedPhone = phoneNumber.replace(/\D/g, '');

    let user = await prisma.user.findUnique({ where: { phoneNumber: normalizedPhone } });
    const preset = phoneRolePresets[normalizedPhone];

    if (!user) {
      // Create a lightweight account on first login. Use preset role/name when provided.
      user = await prisma.user.create({
        data: {
          phoneNumber: normalizedPhone,
          name: preset?.name ?? `ผู้ใช้${normalizedPhone.slice(-4) || ''}`,
          role: preset?.role ?? 'RESIDENT',
        },
      });
    } else if (preset && (user.role !== preset.role || user.name !== preset.name)) {
      // Ensure known numbers always have the expected role/name.
      user = await prisma.user.update({
        where: { id: user.id },
        data: { role: preset.role, name: preset.name },
      });
    }

    // Generate token
    const token = signToken({
      id: user.id,
      role: user.role as Role,
      departmentId: user.departmentId,
      projectId: user.projectId,
      email: user.email ?? undefined,
      name: user.name,
      phoneNumber: user.phoneNumber,
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        departmentId: user.departmentId,
      },
    });
  } catch (error) {
    logger.error('Login error', { error, phoneNumber: req.body.phoneNumber });
    const message = error instanceof Error ? error.message : 'Internal server error';
    res.status(500).json({ message });
  }
});

export { router as authRouter };
