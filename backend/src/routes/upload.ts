import { Router, Response } from 'express';
import { upload } from '../middleware/upload';
import { requireAuth, AuthRequest } from '../middleware/auth';
import path from 'path';

const router = Router();

// อัพโหลดรูปภาพเดียว
router.post('/image', requireAuth, upload.single('image'), (req: AuthRequest, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ message: 'กรุณาเลือกไฟล์รูปภาพ' });
  }

  // ส่งกลับ URL ของไฟล์ที่อัพโหลด (absolute URL)
  const protocol = req.protocol;
  const host = req.get('host');
  if (!host) {
    return res.status(500).json({ message: 'ไม่สามารถระบุ host ได้' });
  }
  const fileUrl = `${protocol}://${host}/uploads/${req.file.filename}`;
  res.json({ url: fileUrl, type: 'image' });
});

// อัพโหลดหลายรูปภาพ
router.post('/images', requireAuth, upload.array('images', 10), (req: AuthRequest, res: Response) => {
  if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
    return res.status(400).json({ message: 'กรุณาเลือกไฟล์รูปภาพ' });
  }

  const files = req.files as Express.Multer.File[];
  const protocol = req.protocol;
  const host = req.get('host');
  if (!host) {
    return res.status(500).json({ message: 'ไม่สามารถระบุ host ได้' });
  }
  const attachments = files.map((file) => ({
    url: `${protocol}://${host}/uploads/${file.filename}`,
    type: 'image',
  }));

  res.json({ attachments });
});

export { router as uploadRouter };

