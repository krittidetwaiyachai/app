import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import { authRouter } from './routes/auth';
import { complaintRouter } from './routes/complaints';
import { categoryRouter } from './routes/categories';
import { dashboardRouter } from './routes/dashboard';
import { statsRouter } from './routes/stats';
import { uploadRouter } from './routes/upload';
import { notificationsRouter } from './routes/notifications';
import { exportRouter } from './routes/export';
import { projectRouter } from './routes/projects';
import path from 'path';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { apiLimiter, authLimiter } from './middleware/rateLimiter';
import logger from './lib/logger';
import { env } from './lib/env';
import { swaggerSpec } from './config/swagger';
import { checkAndUpdateOverdue } from './lib/overdueChecker';

// Load .env from multiple possible locations
// Try /var/www/promtpost/backend/.env first (where PM2 runs from)
dotenv.config({ path: '/var/www/promtpost/backend/.env' });
// Also try loading from current directory as fallback
dotenv.config();

const app = express();

// Trust proxy - Required when behind nginx reverse proxy
// Use 1 to trust first proxy (nginx) only, not all proxies
app.set('trust proxy', 1);

// CORS configuration
const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // Build allowed origins list
    const allowedOrigins: (string | RegExp)[] = [
      'http://localhost:5173',
      'http://localhost:3000',
      /^http:\/\/192\.168\.\d+\.\d+:5173$/, // Allow local network IPs
      /^http:\/\/10\.\d+\.\d+\.\d+:5173$/,  // Allow 10.x.x.x network
      /^http:\/\/172\.(1[6-9]|2[0-9]|3[0-1])\.\d+\.\d+:5173$/, // Allow 172.16-31.x.x network
    ];

    // Add FRONTEND_URL and its www version if configured
    if (process.env.FRONTEND_URL) {
      allowedOrigins.push(process.env.FRONTEND_URL);
      // Add www version if not already included
      const frontendUrl = process.env.FRONTEND_URL;
      if (frontendUrl.startsWith('https://')) {
        const domain = frontendUrl.replace('https://', '');
        if (!domain.startsWith('www.')) {
          allowedOrigins.push(`https://www.${domain}`);
        }
      } else if (frontendUrl.startsWith('http://')) {
        const domain = frontendUrl.replace('http://', '');
        if (!domain.startsWith('www.')) {
          allowedOrigins.push(`http://www.${domain}`);
        }
      }
    }
    
    // In development, allow all local network access
    if (env.NODE_ENV === 'development') {
      const isLocalNetwork = allowedOrigins.some(allowed => {
        if (typeof allowed === 'string') {
          return origin === allowed;
        }
        if (allowed instanceof RegExp) {
          return allowed.test(origin);
        }
        return false;
      });
      
      if (isLocalNetwork || origin.includes('localhost') || origin.includes('127.0.0.1')) {
        return callback(null, true);
      }
    }
    
    // Check against allowed origins
    const isAllowed = allowedOrigins.some(allowed => {
      if (typeof allowed === 'string') {
        return origin === allowed;
      }
      if (allowed instanceof RegExp) {
        return allowed.test(origin);
      }
      return false;
    });
    
    if (isAllowed) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files from uploads directory
// ใช้ absolute path ที่ตรงกับ nginx config: /var/www/promtpost/backend/uploads
const uploadsDir = process.env.UPLOAD_DIR || '/var/www/promtpost/backend/uploads';
app.use('/uploads', express.static(uploadsDir));

// Swagger API Documentation
if (env.NODE_ENV !== 'production') {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
  }));
  logger.info('Swagger documentation available at /api-docs');
}

// Apply rate limiting
app.use('/api/', apiLimiter);

app.get('/api/health', (_req, res) => res.json({ ok: true, timestamp: new Date().toISOString() }));
app.use('/api/auth', authLimiter, authRouter);
app.use('/api/complaints', complaintRouter);
app.use('/api/categories', categoryRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/stats', statsRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/export', exportRouter);
app.use('/api/projects', projectRouter);

// Error handling (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

// Listen on all interfaces (0.0.0.0) to allow network access
app.listen(env.PORT, '0.0.0.0', () => {
  logger.info(`API server running at http://0.0.0.0:${env.PORT}`, {
    environment: env.NODE_ENV,
    port: env.PORT,
    networkAccess: true,
  });

  // Start periodic overdue checker (every 15 minutes)
  setInterval(async () => {
    try {
      await checkAndUpdateOverdue();
    } catch (error) {
      logger.error('Error in overdue checker', { error });
    }
  }, 15 * 60 * 1000); // 15 minutes

  // Run once on startup
  checkAndUpdateOverdue().catch((error) => {
    logger.error('Error in initial overdue check', { error });
  });
});
