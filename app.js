import express from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import passport from 'passport';
import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUiExpress from 'swagger-ui-express';

import initializePassport from './src/config/passport.config.js';
import eventRoutes from './src/routes/event.routes.js';
import sessionRoutes from './src/routes/session.routes.js';
import ticketRoutes from './src/routes/ticket.routes.js';
import productsRouter from './src/routes/products.router.js';
import mockRouter from './src/routes/mock.routes.js';
import userRoutes from './src/routes/user.routes.js';
import errorHandler from './src/middlewares/errors/index.js';
import logger from './src/utils/logger.js';

dotenv.config();

const app = express();

// 1. Configuración de Middlewares de Seguridad y Red
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: true, credentials: true }));

// 2. Middlewares globales de parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// 3. Inicialización de Estrategias de Autenticación
initializePassport();
app.use(passport.initialize());

// 4. Documentación OpenAPI con Swagger UI (Alfa y Omega)
const swaggerOptions = {
  definition: {
    openapi: '3.0.1',
    info: {
      title: 'Documentación de Alfa y Omega API',
      version: '1.0.0',
      description: 'API RESTful para gestión de stock, eventos y pedidos.',
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 8080}`,
        description: 'Servidor API',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Ingresá tu token JWT para probar rutas protegidas',
        },
      },
      schemas: {
        ErrorResponse: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
              example: 'error',
              description: 'Estado de la respuesta',
            },
            error: {
              type: 'string',
              example: 'ValidationError: Campos incompletos o inválidos',
              description: 'Descripción detallada del error',
            },
            statusCode: {
              type: 'integer',
              example: 400,
              description: 'Código de estado HTTP',
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/**/*.js'],
};

const specs = swaggerJSDoc(swaggerOptions);
app.use('/api/docs', swaggerUiExpress.serve, swaggerUiExpress.setup(specs));

// 5. Healthcheck Endpoint (sin información sensible)
app.get('/api/health', (req, res) => {
  logger.http('Healthcheck consultado correctamente');
  res.status(200).json({
    status: 'ok',
    environment: process.env.NODE_ENV || 'development',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Middleware para restringir endpoints internos de desarrollo/testing en producción
const blockInProduction = (req, res, next) => {
  if (process.env.NODE_ENV === 'production') {
    logger.warn(`Bloqueado acceso a endpoint interno en producción: ${req.originalUrl}`);
    return res.status(403).json({
      status: 'error',
      message: 'Este endpoint está deshabilitado en entorno de producción.',
    });
  }
  return next();
};

// 5.1 Endpoint de prueba del Logger (solo fuera de producción)
app.get('/api/logger-test', blockInProduction, (req, res) => {
  logger.debug('Prueba de log nivel: DEBUG');
  logger.http('Prueba de log nivel: HTTP');
  logger.info('Prueba de log nivel: INFO');
  logger.warn('Prueba de log nivel: WARN');
  logger.error('Prueba de log nivel: ERROR');
  logger.fatal('Prueba de log nivel: FATAL');

  res.status(200).json({
    status: 'success',
    message: '¡Logs generados en todos los niveles correctamente!',
  });
});

// 6. Mapeo de Rutas Principales
app.use('/api/events', eventRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productsRouter);
app.use('/api/mocks', blockInProduction, mockRouter);
app.use('/api', ticketRoutes);

// 7. Manejador Fallback 404
app.use((req, res) => {
  logger.warn(`Ruta no encontrada (404): ${req.method} ${req.originalUrl}`);
  res.status(404).json({ status: 'error', message: `Ruta no encontrada: ${req.originalUrl}` });
});

// 8. Middleware de Errores Centralizado
app.use(errorHandler);

export default app;