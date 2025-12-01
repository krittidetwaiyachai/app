import { Request, Response, NextFunction } from 'express';
import { body, param, query, validationResult } from 'express-validator';

export const handleValidationErrors = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      message: 'Validation failed', 
      errors: errors.array() 
    });
  }
  next();
};

// Complaint validation
export const validateCreateComplaint = [
  body('title')
    .trim()
    .notEmpty().withMessage('หัวข้อเรื่องจำเป็นต้องกรอก')
    .isLength({ min: 3, max: 200 }).withMessage('หัวข้อเรื่องต้องมีความยาว 3-200 ตัวอักษร'),
  body('description')
    .optional()
    .trim()
    .custom((value) => {
      if (value && value.length > 0) {
        if (value.length > 5000) {
          throw new Error('รายละเอียดต้องมีความยาวไม่เกิน 5000 ตัวอักษร');
        }
      }
      return true;
    }),
  body('categoryId')
    .notEmpty().withMessage('ประเภทปัญหาจำเป็นต้องเลือก')
    .isString().withMessage('ประเภทปัญหาไม่ถูกต้อง'),
  body('priority')
    .isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).withMessage('ความเร่งด่วนไม่ถูกต้อง'),
  body('projectId')
    .optional()
    .trim()
    .custom((value) => {
      if (value && value.length > 0) {
        if (value.length < 1 || value.length > 100) {
          throw new Error('ชื่อโครงการต้องมีความยาว 1-100 ตัวอักษร');
        }
      }
      return true;
    }),
  body('attachments')
    .optional()
    .isArray().withMessage('ไฟล์แนบต้องเป็น array')
    .custom((value) => {
      if (Array.isArray(value) && value.length > 10) {
        throw new Error('สามารถอัพโหลดรูปภาพได้สูงสุด 10 รูปเท่านั้น');
      }
      return true;
    }),
  body('attachments.*.url')
    .optional()
    .isString().withMessage('URL ไฟล์ไม่ถูกต้อง'),
  body('attachments.*.type')
    .optional()
    .isString().withMessage('ประเภทไฟล์ไม่ถูกต้อง'),
  handleValidationErrors,
];

export const validateUpdateComplaint = [
  param('id')
    .notEmpty().withMessage('ID จำเป็นต้องกรอก')
    .isString().withMessage('ID ไม่ถูกต้อง'),
  body('status')
    .optional()
    .isIn(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']).withMessage('สถานะไม่ถูกต้อง'),
  body('priority')
    .optional()
    .isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).withMessage('ความเร่งด่วนไม่ถูกต้อง'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 5000 }).withMessage('รายละเอียดต้องมีความยาว 10-5000 ตัวอักษร'),
  handleValidationErrors,
];

export const validateComplaintId = [
  param('id')
    .notEmpty().withMessage('ID จำเป็นต้องกรอก')
    .isString().withMessage('ID ไม่ถูกต้อง'),
  handleValidationErrors,
];

export const validateActivity = [
  param('id')
    .notEmpty().withMessage('ID จำเป็นต้องกรอก')
    .isString().withMessage('ID ไม่ถูกต้อง'),
  param('activityId')
    .notEmpty().withMessage('Activity ID จำเป็นต้องกรอก')
    .isString().withMessage('Activity ID ไม่ถูกต้อง'),
  body('comment')
    .optional()
    .trim()
    .isLength({ min: 1, max: 2000 }).withMessage('ความคิดเห็นต้องมีความยาว 1-2000 ตัวอักษร'),
  handleValidationErrors,
];

export const validateStatusUpdate = [
  param('id')
    .notEmpty().withMessage('ID จำเป็นต้องกรอก')
    .isString().withMessage('ID ไม่ถูกต้อง'),
  body('status')
    .notEmpty().withMessage('สถานะจำเป็นต้องกรอก')
    .isIn(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']).withMessage('สถานะไม่ถูกต้อง'),
  handleValidationErrors,
];

export const validateInternalNote = [
  param('id')
    .notEmpty().withMessage('ID จำเป็นต้องกรอก')
    .isString().withMessage('ID ไม่ถูกต้อง'),
  body('note')
    .trim()
    .notEmpty().withMessage('บันทึกภายในจำเป็นต้องกรอก')
    .isLength({ min: 1, max: 2000 }).withMessage('บันทึกภายในต้องมีความยาว 1-2000 ตัวอักษร'),
  handleValidationErrors,
];

export const validateAssign = [
  param('id')
    .notEmpty().withMessage('ID จำเป็นต้องกรอก')
    .isString().withMessage('ID ไม่ถูกต้อง'),
  body('assigneeId')
    .optional()
    .isString().withMessage('Assignee ID ไม่ถูกต้อง'),
  handleValidationErrors,
];

export const validatePriorityUpdate = [
  param('id')
    .notEmpty().withMessage('ID จำเป็นต้องกรอก')
    .isString().withMessage('ID ไม่ถูกต้อง'),
  body('priority')
    .notEmpty().withMessage('ความเร่งด่วนจำเป็นต้องกรอก')
    .isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).withMessage('ความเร่งด่วนไม่ถูกต้อง'),
  body('reason')
    .trim()
    .notEmpty().withMessage('เหตุผลจำเป็นต้องกรอก')
    .isLength({ min: 5, max: 500 }).withMessage('เหตุผลต้องมีความยาว 5-500 ตัวอักษร'),
  handleValidationErrors,
];

// Auth validation
export const validateLogin = [
  body('phoneNumber')
    .trim()
    .notEmpty().withMessage('เบอร์โทรศัพท์จำเป็นต้องกรอก')
    .matches(/^[0-9]{10}$/).withMessage('เบอร์โทรศัพท์ต้องเป็นตัวเลข 10 หลัก'),
  handleValidationErrors,
];

export const validateRegister = [
  body('name')
    .trim()
    .notEmpty().withMessage('ชื่อจำเป็นต้องกรอก')
    .isLength({ min: 2, max: 100 }).withMessage('ชื่อต้องมีความยาว 2-100 ตัวอักษร'),
  body('email')
    .trim()
    .notEmpty().withMessage('อีเมลจำเป็นต้องกรอก')
    .isEmail().withMessage('อีเมลไม่ถูกต้อง'),
  body('password')
    .notEmpty().withMessage('รหัสผ่านจำเป็นต้องกรอก')
    .isLength({ min: 6 }).withMessage('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร'),
  body('phoneNumber')
    .trim()
    .notEmpty().withMessage('เบอร์โทรศัพท์จำเป็นต้องกรอก')
    .matches(/^[0-9]{10}$/).withMessage('เบอร์โทรศัพท์ต้องเป็นตัวเลข 10 หลัก'),
  handleValidationErrors,
];

// Query validation
export const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page ต้องเป็นตัวเลขมากกว่า 0'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit ต้องเป็นตัวเลขระหว่าง 1-100'),
  handleValidationErrors,
];

