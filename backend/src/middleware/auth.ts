import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthUser } from '../types';

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export const requireAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  // Support both Authorization header and query parameter (for SSE)
  const header = req.headers.authorization;
  const tokenFromHeader = header?.split(' ')[1];
  const tokenFromQuery = req.query.token as string | undefined;
  const token = tokenFromHeader || tokenFromQuery;

  if (!token) {
    return res.status(401).json({ message: 'missing token' });
  }

  const jwtSecret = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? undefined : 'devsecret');
  if (!jwtSecret) {
    return res.status(500).json({ message: 'Server configuration error' });
  }

  try {
    const payload = jwt.verify(token, jwtSecret) as AuthUser;
    req.user = payload;
    next();
  } catch (err) {
    // ป้องกัน token หมดอายุ/ไม่ถูกต้อง
    return res.status(401).json({ message: 'invalid token' });
  }
};
