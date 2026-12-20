import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Carga variables de entorno locales si existen (no pisa las ya definidas en el proceso)
dotenv.config();

// Garantiza valores mínimos en entorno de test para que la validación de env.config.js no corte la suite
process.env.NODE_ENV = process.env.NODE_ENV || 'test';
process.env.PORT = process.env.PORT || '8080';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key';

const testMongoUri =
  process.env.MONGO_URI_TEST ||
  process.env.MONGODB_URI ||
  'mongodb://127.0.0.1:27017/alfa_omega_test';

process.env.MONGODB_URI = process.env.MONGODB_URI || testMongoUri;

before(async function () {
  // Margen amplio para el hook, pero con timeouts cortos en el driver para fallar rápido si hay red caída
  this.timeout(15000);

  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(testMongoUri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    console.log('📦 [Mocha Setup] Conectado exitosamente a la Base de Datos de Test.');
  }
});

after(async function () {
  this.timeout(10000);

  // Cierra la conexión al finalizar todos los tests para evitar procesos colgados
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close(true);
    console.log('🔌 [Mocha Setup] Conexión de test cerrada.');
  }
});