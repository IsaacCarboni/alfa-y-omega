import dotenv from 'dotenv';
import logger from '../utils/logger.js';

dotenv.config();

const requiredEnvVars = ['PORT', 'MONGODB_URI', 'NODE_ENV', 'JWT_SECRET'];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    logger.fatal(`[ERROR CRÍTICO] Falta la variable de entorno obligatoria: [${envVar}]`);
    logger.error('Por favor, definila en tu archivo .env antes de iniciar la aplicación.');
    process.exit(1);
  }
}

export const config = Object.freeze({
  port: Number(process.env.PORT) || 8080,
  mongoUri: process.env.MONGODB_URI,
  nodeEnv: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug'),
  jwtSecret: process.env.JWT_SECRET,
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  mail: {
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT) || 587,
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
    from: process.env.MAIL_FROM,
  },
});