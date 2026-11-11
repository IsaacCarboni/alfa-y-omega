import { expect } from 'chai';
import supertest from 'supertest';
import app from '../app.js';

const requester = supertest(app);

describe('=== Suite de Pruebas: Servidor y Autenticación (/api/sessions) ===', () => {
  const dynamicEmail = `test_${Date.now()}_${Math.random()}@test.com`;
  const userPassword = 'Password123!';

  // 1. TEST DE SALUD DE LA API
  it('GET /api/health - Debería retornar estado activo (status 200)', async () => {
    const response = await requester.get('/api/health');

    expect(response.status).to.equal(200);
    expect(response.body).to.have.property('status', 'up');
  });

  // 2. TEST DE REGISTRO
 it('POST /api/sessions/register - Debería registrar un nuevo usuario exitosamente', async () => {
    const mockUser = {
      first_name: 'Isaac',
      last_name: 'Carboni',
      email: dynamicEmail,
      password: userPassword,
      // age: 30 // Descomentá si tu modelo exige edad
    };

    const response = await requester
      .post('/api/sessions/register')
      .send(mockUser);

    // Imprimimos el body si llega a fallar para ver el mensaje exacto de Mongoose
    if (response.status !== 200 && response.status !== 201) {
      console.log('Error en registro:', response.body);
    }

    expect([200, 201]).to.include(response.status);
    expect(response.body).to.be.an('object');
  });
  
  // 3. TEST DE LOGIN
it('POST /api/sessions/login - Debería autenticar al usuario y retornar un token o cookie', async () => {
    const credentials = {
      email: dynamicEmail,
      password: userPassword,
    };

    const response = await requester
      .post('/api/sessions/login')
      .send(credentials);

    expect(response.status).to.equal(200);
    
    // Verificamos de forma flexible si viene en el body o en las cookies de la respuesta
    const tokenExists = response.body.token || response.body.payload?.token || response.headers['set-cookie'];
    expect(tokenExists).to.exist;
  });
});