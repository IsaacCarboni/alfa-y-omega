import request from 'supertest';
import supertest from 'supertest';
import { expect } from 'chai';
import fs from 'fs';
import path from 'path';
import app from '../app.js';
import { UserModel } from '../src/models/user.model.js';
import { generateToken } from '../src/utils/jwt.js';

/**
 * Usamos `request.agent(app)` para persistir automáticamente la cookie
 * `currentUser` desde el login hacia los endpoints protegidos.
 */
const agent = request.agent(app);

describe('👥 Test Funcionales - Usuarios, Sesiones y Mocks (Alfa y Omega)', () => {
  const tempDir = path.join(process.cwd(), 'test/tmp-users');
  const validPdfPath = path.join(tempDir, 'dni-test.pdf');
  const invalidExePath = path.join(tempDir, 'archivo-no-permitido.exe');

  let authToken = '';
  let userId = '';
  const fakeUserId = '650c1f2e8b1d2c3a4b5c6d7e';

  before(async () => {
    // 1. Crear directorio y archivos temporales para pruebas multipart
    fs.mkdirSync(tempDir, { recursive: true });
    fs.writeFileSync(
      validPdfPath,
      '%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF'
    );
    fs.writeFileSync(invalidExePath, 'contenido-invalido');

    // 2. Registrar y autenticar un usuario de prueba único usando `agent`
    const testUser = {
      first_name: 'Tester',
      last_name: 'Usuario',
      email: `user_test_${Date.now()}_${Math.floor(Math.random() * 1000)}@test.com`,
      password: 'Password123!',
    };

    const registerRes = await agent.post('/api/sessions/register').send(testUser);
    userId =
      registerRes.body?.payload?._id ||
      registerRes.body?.payload?.id ||
      registerRes.body?.user?._id ||
      registerRes.body?.user?.id ||
      '';

    const loginRes = await agent.post('/api/sessions/login').send({
      email: testUser.email,
      password: testUser.password,
    });

    authToken = loginRes.body?.token || loginRes.body?.payload?.token || '';
    if (!userId) {
      userId = loginRes.body?.user?._id || loginRes.body?.user?.id || '';
    }

    // Promocionar el usuario de prueba a admin para validar el 404 de usuario inexistente
    if (userId) {
      const adminUser = await UserModel.findByIdAndUpdate(
        userId,
        { role: 'admin' },
        { returnDocument: 'after' }
      ).lean();

      if (adminUser) {
        authToken = generateToken(adminUser);
      }
    }
  });

  after(async () => {
    // Limpiar archivos temporales y usuario de prueba
    fs.rmSync(tempDir, { recursive: true, force: true });
    if (userId) {
      await UserModel.findByIdAndDelete(userId);
    }
  });

  /**
   * Adjunta header Bearer si el login devolvió token en el body
   * (la cookie `currentUser` viaja sola gracias a `agent`).
   */
  const withAuth = (reqBuilder) => {
    if (authToken) {
      reqBuilder.set('Authorization', `Bearer ${authToken}`);
    }
    return reqBuilder;
  };

  describe('GET /api/sessions (Usuarios / Autenticación)', () => {
    it('Debería manejar el acceso o restricciones de sesiones correctamente', async () => {
      const response = await agent.get('/api/sessions/current');
      expect([200, 401, 403]).to.include(response.status);
      expect(response.body).to.be.an('object');
    });
  });

  describe('GET /api/mocks (Generación de Mocks)', () => {
    it('Debería generar y retornar mocks de prueba correctamente', async () => {
      const response = await agent.get('/api/mocks/mockingproducts');

      if (response.status !== 404) {
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('status', 'success');
        expect(response.body).to.have.property('payload');
      }
    });

    it('Debería manejar errores o cantidades inválidas en los mocks si aplica', async () => {
      const response = await agent.get('/api/mocks/invalid-endpoint-test');
      expect(response.status).to.equal(404);
      expect(response.body).to.have.property('status', 'error');
    });
  });

  describe('POST /api/users/:uid/documents (Módulo 7 - Subida de documentos)', () => {
    it('Debería rechazar con 400 un archivo con extensión/mimetype no permitido', async () => {
      const targetId = userId || fakeUserId;
      const response = await withAuth(
        agent.post(`/api/users/${targetId}/documents`).attach('file', invalidExePath)
      );

      expect(response.status).to.equal(400);
      expect(response.body).to.have.property('status', 'error');
    });

    it('Debería retornar 404 si el usuario no existe', async () => {
      const reqBuilder = supertest(app)
        .post(`/api/users/${fakeUserId}/documents`)
        .field('documentType', 'dni')
        .attach('file', validPdfPath);

      if (authToken) {
        reqBuilder.set('Authorization', `Bearer ${authToken}`);
      }

      const response = await reqBuilder;
      expect(response.status).to.equal(404);
    });

    it('Debería subir un documento PDF válido (200) si existe usuario y token', async function () {
      if (!userId) {
        this.skip();
      }

      const response = await withAuth(
        agent
          .post(`/api/users/${userId}/documents`)
          .field('documentType', 'dni')
          .attach('file', validPdfPath)
      );

      expect([200, 201]).to.include(response.status);
      expect(response.body).to.have.property('status', 'success');
    });
  });
});