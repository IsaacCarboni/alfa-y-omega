import supertest from 'supertest';
import { expect } from 'chai';
import mongoose from 'mongoose';
import app from '../app.js';

describe('🚀 Test Funcionales - Módulo de Productos & Utilidades (Alfa y Omega)', () => {
  before(async () => {
    if (mongoose.connection.readyState !== 1) {
      const mongoUri =
        process.env.MONGO_URI_TEST ||
        process.env.MONGODB_URI ||
        'mongodb://localhost:27017/alfa_omega_test';
      await mongoose.connect(mongoUri);
    }
  });

  beforeEach(async () => {
    await mongoose.connection.collection('products').deleteMany({
      name: { $regex: /^Asado Especial Test/ },
    });
  });

  describe('GET /api/products', () => {
    it('Debería retornar un listado exitoso de productos con la estructura correcta', async () => {
      const response = await supertest(app).get('/api/products');

      expect(response.status).to.equal(200);
      expect(response.body).to.have.property('status', 'success');
      expect(response.body).to.have.property('payload');
    });
  });

  describe('POST /api/products (Casos de Éxito y Error)', () => {
    let createdProductId;

    it('Debería fallar (Error 400) al intentar crear un producto con campos incompletos', async () => {
      const response = await supertest(app)
        .post('/api/products')
        .send({ title: 'Corte incompleto de prueba' });

      expect(response.status).to.equal(400);
      expect(response.body).to.have.property('status', 'error');
      expect(response.body).to.have.any.keys('error', 'message');
    });

    it('Debería crear un producto exitosamente enviando datos válidos', async () => {
      const stamp = Date.now();
      const productoValido = {
        name: `Asado Especial Test ${stamp}`,
        title: `Asado Especial Test ${stamp}`,
        code: `PRD_${stamp}`,
        description: 'Corte de carne seleccionado para test funcional',
        price: 15500,
        pricePerKg: 15500,
        stock: 20,
        category: 'Carnes Vacunas',
        batchNumber: `LOTE_${stamp}`,
        expirationDate: new Date(Date.now() + 864000000),
        status: 'disponible',
      };

      const response = await supertest(app).post('/api/products').send(productoValido);

      expect(response.status).to.equal(201);
      expect(response.body).to.have.property('status', 'success');
      expect(response.body.payload).to.have.property('_id');
      createdProductId = response.body.payload._id;
    });

    after(async () => {
      if (createdProductId) {
        await mongoose.connection
          .collection('products')
          .deleteOne({ _id: new mongoose.Types.ObjectId(createdProductId) });
      }
    });
  });

  describe('GET /api/docs (Swagger)', () => {
    it('Debería responder correctamente a la ruta de la documentación de Swagger', async () => {
      const response = await supertest(app).get('/api/docs/');
      expect(response.status).to.equal(200);
    });
  });

  describe('GET /api/logger-test (Winston)', () => {
    it('Debería generar los logs correctamente o bloquear en producción', async () => {
      const response = await supertest(app).get('/api/logger-test');
      if (process.env.NODE_ENV === 'production') {
        expect(response.status).to.equal(403);
      } else {
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('status', 'success');
      }
    });
  });

  describe('Rutas Inexistentes (Fallback 404)', () => {
    it('Debería retornar un error 404 estructurado ante una ruta que no existe', async () => {
      const response = await supertest(app).get('/api/ruta-que-no-existe-12345');

      expect(response.status).to.equal(404);
      expect(response.body).to.have.property('status', 'error');
      expect(response.body).to.have.property('message');
    });
  });
});