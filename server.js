// Valida variables de entorno críticas antes de inicializar DB o rutas
import './src/config/env.config.js';
import app from './app.js';
import { connectDB } from './src/config/db.config.js';
import logger from './src/utils/logger.js';

const PORT = process.env.PORT || 8080;

/**
 * @function startServer
 * @description Inicializa la conexión a la base de datos y arranca el servidor HTTP con Graceful Shutdown.
 */
const startServer = async () => {
  try {
    // 1. Conectamos la base de datos antes de escuchar peticiones
    await connectDB();
    logger.info('Conexión a MongoDB establecida exitosamente');

    // 2. Levantamos el servidor en 0.0.0.0 (esencial para Docker)
    const server = app.listen(PORT, '0.0.0.0', () => {
      logger.info(`🚀 Servidor Alfa y Omega escuchando peticiones en el puerto: ${PORT}`);
    });

    // 3. Graceful Shutdown: apagado limpio del contenedor Docker / proceso local
    const shutdown = (signal) => {
      logger.warn(`⚠️ Recibida señal ${signal}. Cerrando servidor de forma segura...`);
      server.close(() => {
        logger.info('✅ Servidor Alfa y Omega cerrado correctamente.');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));   // Ctrl+C en terminal local
    process.on('SIGTERM', () => shutdown('SIGTERM')); // docker stop / docker-compose down
  } catch (error) {
    logger.error(`❌ Error crítico al iniciar el servidor: ${error.message}`);
    process.exit(1);
  }
};

startServer();