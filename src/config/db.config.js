import mongoose from 'mongoose';
import logger from '../utils/logger.js';

/**
 * Inicializa la conexión asíncrona a MongoDB según el entorno activo
 * (`test` vs `development` / `production`) y valida que exista una URI válida.
 */
const connectDB = async () => {
  try {
    const mongoUri =
      process.env.NODE_ENV === 'test'
        ? process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/alfa_omega_test'
        : process.env.MONGODB_URI;

    if (!mongoUri || mongoUri.includes('tu_conexion')) {
      throw new Error(
        'Cadena de conexión a MongoDB inválida o no configurada en las variables de entorno.'
      );
    }

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });

    const envLabel = process.env.NODE_ENV === 'test' ? 'TEST' : process.env.NODE_ENV || 'DEV';
    logger.info(`Conexión establecida con éxito a la base de datos (${envLabel}).`);
  } catch (error) {
    logger.error(`Error crítico en el módulo de base de datos: ${error.message}`);
    logger.warn(
      'Verifique la conectividad de red, las variables de entorno y la lista blanca de IP en MongoDB.'
    );

    process.exit(1);
  }
};

export { connectDB };