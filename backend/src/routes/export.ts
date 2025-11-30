import { Router, Response } from 'express';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import logger from '../lib/logger';

const router = Router();
router.use(requireAuth);

// GET /api/export/excel - Export complaints to Excel
router.get('/excel', async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate, categoryId, status } = req.query;
    
    const where: any = {};
    const user = req.user!;

    // Role-based filtering
    if (user.role === 'RESIDENT') {
      where.createdById = user.id;
    } else if (user.role === 'OFFICER' && user.departmentId) {
      where.OR = [
        { departmentId: user.departmentId },
        { category: { departmentId: user.departmentId } },
        { createdById: user.id },
        { assigneeId: user.id },
      ];
    }

    // Date filter
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate as string);
      if (endDate) where.createdAt.lte = new Date(endDate as string);
    }

    // Category filter
    if (categoryId) {
      where.categoryId = categoryId;
    }

    // Status filter
    if (status) {
      where.status = status;
    }

    const complaints = await prisma.complaint.findMany({
      where,
      include: {
        category: true,
        department: true,
        createdBy: { select: { name: true, phoneNumber: true } },
        assignee: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('รายงานเรื่องร้องเรียน');

    // Add headers
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 15 },
      { header: 'หัวข้อ', key: 'title', width: 30 },
      { header: 'รายละเอียด', key: 'description', width: 40 },
      { header: 'สถานะ', key: 'status', width: 15 },
      { header: 'ความเร่งด่วน', key: 'priority', width: 15 },
      { header: 'หมวดหมู่', key: 'category', width: 20 },
      { header: 'ฝ่าย', key: 'department', width: 20 },
      { header: 'ผู้แจ้ง', key: 'createdBy', width: 20 },
      { header: 'ผู้รับผิดชอบ', key: 'assignee', width: 20 },
      { header: 'โครงการ', key: 'projectId', width: 15 },
      { header: 'เกินกำหนด', key: 'isOverdue', width: 12 },
      { header: 'วันที่สร้าง', key: 'createdAt', width: 20 },
      { header: 'วันที่อัพเดท', key: 'updatedAt', width: 20 },
    ];

    // Style headers
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1A73E8' },
    };
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    // Add data
    complaints.forEach((complaint) => {
      worksheet.addRow({
        id: complaint.id,
        title: complaint.title,
        description: complaint.description,
        status: complaint.status,
        priority: complaint.priority,
        category: complaint.category.name,
        department: complaint.department?.name || '-',
        createdBy: complaint.createdBy?.name || '-',
        assignee: complaint.assignee?.name || '-',
        projectId: complaint.projectId || '-',
        isOverdue: complaint.isOverdue ? 'ใช่' : 'ไม่',
        createdAt: complaint.createdAt.toLocaleString('th-TH'),
        updatedAt: complaint.updatedAt.toLocaleString('th-TH'),
      });
    });

    // Set response headers
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=complaints-${new Date().toISOString().split('T')[0]}.xlsx`
    );

    // Write to response
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    logger.error('Export Excel error', { error, userId: req.user?.id });
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// GET /api/export/pdf - Export complaints to PDF
router.get('/pdf', async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate, categoryId, status } = req.query;
    
    const where: any = {};
    const user = req.user!;

    // Role-based filtering
    if (user.role === 'RESIDENT') {
      where.createdById = user.id;
    } else if (user.role === 'OFFICER' && user.departmentId) {
      where.OR = [
        { departmentId: user.departmentId },
        { category: { departmentId: user.departmentId } },
        { createdById: user.id },
        { assigneeId: user.id },
      ];
    }

    // Date filter
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate as string);
      if (endDate) where.createdAt.lte = new Date(endDate as string);
    }

    // Category filter
    if (categoryId) {
      where.categoryId = categoryId;
    }

    // Status filter
    if (status) {
      where.status = status;
    }

    const complaints = await prisma.complaint.findMany({
      where,
      include: {
        category: true,
        department: true,
        createdBy: { select: { name: true, phoneNumber: true } },
        assignee: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Create PDF
    const doc = new PDFDocument({ margin: 50 });
    
    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=complaints-${new Date().toISOString().split('T')[0]}.pdf`
    );

    doc.pipe(res);

    // Header
    doc.fontSize(20).text('รายงานเรื่องร้องเรียน', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`วันที่พิมพ์: ${new Date().toLocaleString('th-TH')}`, { align: 'center' });
    doc.moveDown(2);

    // Summary
    doc.fontSize(14).text('สรุป', { underline: true });
    doc.fontSize(12).text(`จำนวนทั้งหมด: ${complaints.length} เรื่อง`);
    doc.moveDown();

    // Table header
    let y = doc.y;
    doc.fontSize(10).text('ID', 50, y);
    doc.text('หัวข้อ', 120, y);
    doc.text('สถานะ', 300, y);
    doc.text('ความเร่งด่วน', 370, y);
    doc.text('วันที่สร้าง', 450, y);
    doc.moveDown();
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(0.5);

    // Table rows
    complaints.forEach((complaint, index) => {
      if (doc.y > 700) {
        doc.addPage();
        y = 50;
      }
      
      doc.fontSize(9).text(complaint.id.slice(0, 8), 50, doc.y);
      doc.text(complaint.title.substring(0, 30), 120, doc.y);
      doc.text(complaint.status, 300, doc.y);
      doc.text(complaint.priority, 370, doc.y);
      doc.text(complaint.createdAt.toLocaleDateString('th-TH'), 450, doc.y);
      doc.moveDown();
      
      if (index < complaints.length - 1) {
        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);
      }
    });

    doc.end();
  } catch (error) {
    logger.error('Export PDF error', { error, userId: req.user?.id });
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

export { router as exportRouter };

