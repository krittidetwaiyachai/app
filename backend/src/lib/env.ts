import logger from './logger';

interface EnvConfig {
  NODE_ENV: string;
  PORT: number;
  DATABASE_URL: string;
  JWT_SECRET: string;
  LOG_LEVEL?: string;
}

const requiredEnvVars = ['DATABASE_URL', 'JWT_SECRET'] as const;

export const validateEnv = (): EnvConfig => {
  const missing: string[] = [];

  requiredEnvVars.forEach((varName) => {
    if (!process.env[varName]) {
      missing.push(varName);
    }
  });

  if (missing.length > 0) {
    const error = `Missing required environment variables: ${missing.join(', ')}`;
    logger.error(error);
    throw new Error(error);
  }

  const config: EnvConfig = {
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: parseInt(process.env.PORT || '4000', 10),
    DATABASE_URL: process.env.DATABASE_URL!,
    JWT_SECRET: process.env.JWT_SECRET!,
    LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  };

  // Validate PORT
  if (isNaN(config.PORT) || config.PORT < 1 || config.PORT > 65535) {
    throw new Error('PORT must be a number between 1 and 65535');
  }

  // Warn if using default JWT_SECRET in production
  if (config.NODE_ENV === 'production' && process.env.JWT_SECRET === 'devsecret') {
    logger.warn('⚠️  WARNING: Using default JWT_SECRET in production! This is insecure!');
  }

  logger.info('Environment variables validated successfully');
  return config;
};

export const env = validateEnv();

