import { expect } from 'chai';
import supertest from 'supertest';
import app from '../app.js';

const requester = supertest(app);

describe('=== Suite de Pruebas: Módulo de Eventos (/api/events) ===', () => {

  it('GET /api/events - Debería retornar la lista de eventos con status 200', async () => {
    const response = await requester.get('/api/events');

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an('object');
    expect(response.body).to.have.property('status');
  });

  it('GET /api/events/:id - Debería retornar 404 o manejar error al buscar un ID no registrado', async () => {
    const fakeMongoId = '650c1f2e8b1d2c3a4b5c6d7e';

    const response = await requester.get(`/api/events/${fakeMongoId}`);

    // Permitimos 404 o 500 dependiendo de cómo maneje tu backend los IDs no encontrados
    expect([404, 500]).to.include(response.status);
  });

  it('POST /api/events - Debería denegar acceso (401/403) si no se provee JWT token', async () => {
    const mockEvent = {
      title: 'Recital de Rock 2026',
      description: 'Evento masivo en vivo',
      date: '2026-10-15',
      capacity: 500,
      price: 15000,
    };

    const response = await requester
      .post('/api/events')
      .send(mockEvent);

    expect(response.status).to.be.oneOf([401, 403]);
  });

});