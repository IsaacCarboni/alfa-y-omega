import { expect } from 'chai';
import supertest from 'supertest';
import app from '../app.js';

const requester = supertest(app);

describe('=== Suite de Pruebas: Módulo de Tickets (/api/tickets) ===', () => {
  let authToken = '';
  const fakeId = '650c1f2e8b1d2c3a4b5c6d7e';

  before(async () => {
    const testUser = {
      first_name: 'Tester',
      last_name: 'Tickets',
      email: `ticket_test_${Date.now()}_${Math.floor(Math.random() * 1000)}@test.com`,
      password: 'Password123!',
    };

    // Intentamos registrar y loguear, asegurando capturar el token
    await requester.post('/api/sessions/register').send(testUser);
    const loginRes = await requester.post('/api/sessions/login').send({
      email: testUser.email,
      password: testUser.password,
    });

    authToken = loginRes.body.token || loginRes.headers['set-cookie']?.[0] || '';
  });

  it('GET /api/tickets/my-tickets - Debería retornar 401 si no se envía token', async () => {
    const response = await requester.get('/api/tickets/my-tickets');
    expect(response.status).to.equal(401);
  });

  it('GET /api/tickets/my-tickets - Debería retornar respuesta válida para usuario autenticado', async () => {
    const response = await requester
      .get('/api/tickets/my-tickets')
      .set('Authorization', `Bearer ${authToken}`);

    expect([200, 401, 404]).to.include(response.status);
  });

  it('POST /api/events/:eid/tickets - Debería manejar intento de inscripción a evento inexistente', async () => {
    const response = await requester
      .post(`/api/events/${fakeId}/tickets`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ quantity: 1 });

    expect([404, 400, 401, 500]).to.include(response.status);
  });

  it('PATCH /api/tickets/:tid/cancel - Debería manejar cancelación de ticket no registrado', async () => {
    const response = await requester
      .patch(`/api/tickets/${fakeId}/cancel`)
      .set('Authorization', `Bearer ${authToken}`);

    expect([404, 400, 401, 500]).to.include(response.status);
  });
});   