import dotenv from 'dotenv';
import logger from '../utils/logger.js';

// Carga las variables desde .env en entornos locales (en Docker entran por entorno)
dotenv.config();

const requiredEnvVars = ['PORT', 'MONGODB_URI', 'NODE_ENV', 'JWT_SECRET'];

// Falla rápido al arrancar si falta alguna variable crítica
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar] || !String(process.env[envVar]).trim()) {
    logger.error(`[ERROR CRÍTICO] Falta la variable de entorno obligatoria: [${envVar}]`);
    logger.warn('Definila en tu archivo .env o en las variables del contenedor antes de iniciar.');
    process.exit(1);
  }
}

export const config = Object.freeze({
  port: Number(process.env.PORT) || 8080,
  mongoUri: process.env.MONGODB_URI,
  mongoUriTest: process.env.MONGO_URI_TEST || '',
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