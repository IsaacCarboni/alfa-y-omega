import supertest from 'supertest';
import { expect } from 'chai';
import app from '../app.js';

describe('🛠️ Test Funcionales - Utilidades, Logger y Swagger (Alfa y Omega)', () => {
  describe('GET /api/docs (Swagger UI)', () => {
    it('Debería responder exitosamente cargando la interfaz de documentación', async () => {
      const response = await supertest(app).get('/api/docs/');
      expect(response.status).to.equal(200);
    });
  });

  describe('GET /api/logger-test (Winston)', () => {
    it('Debería ejecutar la prueba de logs o bloquear en producción', async () => {
      const response = await supertest(app).get('/api/logger-test');

      if (process.env.NODE_ENV === 'production') {
        expect(response.status).to.equal(403);
      } else {
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('status', 'success');
        expect(response.body).to.have.property('message');
      }
    });
  });

  describe('Manejo de Rutas Inexistentes (Fallback 404)', () => {
    it('Debería retornar un error 404 estructurado bajo el formato del módulo de errores', async () => {
      const response = await supertest(app).get('/api/ruta-totalmente-inventada-999');

      expect(response.status).to.equal(404);
      expect(response.body).to.have.property('status', 'error');
      expect(response.body).to.have.property('message');
    });
  });
});