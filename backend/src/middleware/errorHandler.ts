import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import logger from '../lib/logger';

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
}

export const errorHandler = (
  err: AppError | Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Log error for debugging
  logger.error('Request error', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });

  // Prisma errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({ 
        message: 'ข้อมูลซ้ำกัน กรุณาลองใหม่อีกครั้ง' 
      });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({ 
        message: 'ไม่พบข้อมูล' 
      });
    }
    return res.status(400).json({ 
      message: 'เกิดข้อผิดพลาดในการประมวลผลข้อมูล' 
    });
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    return res.status(400).json({ 
      message: 'ข้อมูลไม่ถูกต้อง' 
    });
  }

  // Custom app errors
  if ('statusCode' in err && err.statusCode) {
    return res.status(err.statusCode).json({ 
      message: err.message || 'เกิดข้อผิดพลาด' 
    });
  }

  // Default error
  res.status(500).json({ 
    message: 'เกิดข้อผิดพลาดภายในระบบ' 
  });
};

export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({ 
    message: 'ไม่พบ endpoint ที่ต้องการ' 
  });
};

