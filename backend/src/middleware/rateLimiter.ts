import rateLimit from 'express-rate-limit';

// General API rate limiter - เพิ่ม limit สำหรับ GET requests
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // limit each IP to 1000 requests per windowMs (เพิ่มจาก 100)
  message: 'จำนวนคำขอมากเกินไป กรุณาลองใหม่อีกครั้งในภายหลัง',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  // Trust proxy but validate X-Forwarded-For header
  validate: {
    trustProxy: false, // Disable automatic trust proxy validation
  },
});

// Lenient rate limiter for GET requests (categories, complaints list)
export const getRequestLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 60, // limit each IP to 60 GET requests per minute
  message: 'จำนวนคำขอมากเกินไป กรุณาลองใหม่อีกครั้งในภายหลัง',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
});

// Strict rate limiter for auth endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: 'จำนวนครั้งในการเข้าสู่ระบบมากเกินไป กรุณาลองใหม่อีกครั้งในภายหลัง',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
  // Trust proxy but validate X-Forwarded-For header
  validate: {
    trustProxy: false, // Disable automatic trust proxy validation
  },
});

// Rate limiter for complaint creation
export const complaintCreationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // limit each IP to 20 complaints per hour
  message: 'คุณสร้างเรื่องร้องเรียนมากเกินไป กรุณาลองใหม่อีกครั้งในภายหลัง',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
  skipFailedRequests: false, // Count failed requests to prevent abuse
});

