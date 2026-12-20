import { expect } from 'chai';
import supertest from 'supertest';
import app from '../app.js';

const requester = supertest(app);

describe('=== Suite de Pruebas: Servidor y Autenticación (/api/sessions) ===', () => {
  const dynamicEmail = `test_${Date.now()}_${Math.floor(Math.random() * 100000)}@test.com`;
  const userPassword = 'Password123!';

  it('GET /api/health - Debería retornar estado activo y servicios verificados', async () => {
    const response = await requester.get('/api/health');

    expect(response.status).to.equal(200);
    expect(response.body).to.have.property('status', 'ok');
    expect(response.body?.services).to.have.property('mongodb', 'up');
  });

  it('POST /api/sessions/register - Debería registrar un nuevo usuario exitosamente', async () => {
    const mockUser = {
      first_name: 'Isaac',
      last_name: 'Carboni',
      email: dynamicEmail,
      password: userPassword,
    };

    const response = await requester.post('/api/sessions/register').send(mockUser);

    expect([200, 201]).to.include(response.status);
    expect(response.body).to.be.an('object');
  });

  it('POST /api/sessions/login - Debería autenticar al usuario y retornar un token o cookie', async () => {
    const credentials = {
      email: dynamicEmail,
      password: userPassword,
    };

    const response = await requester.post('/api/sessions/login').send(credentials);

    expect(response.status).to.equal(200);
    const tokenExists =
      response.body.token || response.body.payload?.token || response.headers['set-cookie'];
    expect(tokenExists).to.exist;
  });
});