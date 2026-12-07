import { expect } from 'chai';
import supertest from 'supertest';
import fs from 'fs';
import path from 'path';
import app from '../app.js';
import { EventModel } from '../src/models/event.model.js';
import { TicketModel } from '../src/models/ticket.model.js';
import { UserModel } from '../src/models/user.model.js';

/**
 * Usamos `supertest.agent(app)` para mantener automáticamente las cookies
 * (como `currentUser`) entre el login y las peticiones protegidas.
 */
const agent = supertest.agent(app);

describe('=== Suite de Pruebas: Módulo de Tickets (/api/tickets) ===', () => {
  const tempDir = path.join(process.cwd(), 'test/tmp-tickets');
  const validReceiptPath = path.join(tempDir, 'comprobante-test.pdf');
  const invalidReceiptPath = path.join(tempDir, 'comprobante-malo.exe');

  let authToken = '';
  let testUserId = '';
  let createdEventId = '';
  let createdTicketId = '';
  let uploadedReceiptPath = '';
  const fakeId = '650c1f2e8b1d2c3a4b5c6d7e';

  before(async () => {
    // 1. Crear carpeta y archivos temporales para probar uploads multipart
    fs.mkdirSync(tempDir, { recursive: true });
    fs.writeFileSync(
      validReceiptPath,
      '%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF'
    );
    fs.writeFileSync(invalidReceiptPath, 'archivo-no-valido');

    // 2. Registrar e iniciar sesión con un usuario de prueba único
    const testUser = {
      first_name: 'Tester',
      last_name: 'Tickets',
      email: `ticket_test_${Date.now()}_${Math.floor(Math.random() * 1000)}@test.com`,
      password: 'Password123!',
    };

    const registerRes = await agent.post('/api/sessions/register').send(testUser);
    testUserId =
      registerRes.body?.payload?._id ||
      registerRes.body?.payload?.id ||
      '';

    const loginRes = await agent.post('/api/sessions/login').send({
      email: testUser.email,
      password: testUser.password,
    });

    authToken = loginRes.body?.token || loginRes.body?.payload?.token || '';

    if (!testUserId) {
      const createdUser = await UserModel.findOne({ email: testUser.email }).lean();
      testUserId = createdUser?._id?.toString() || '';
    }

    // 3. Crear un evento publicado y un ticket real para probar la carga válida de comprobante
    if (testUserId) {
      const testEvent = await EventModel.create({
        title: `Evento Test Tickets ${Date.now()}`,
        description: 'Evento generado automáticamente para test funcional de comprobantes.',
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        location: 'Córdoba, Argentina',
        capacity: 50,
        price: 1000,
        category: 'conferencia',
        status: 'published',
        organizer: testUserId,
      });

      createdEventId = testEvent._id.toString();

      const ticketRes = await withAuth(
        agent.post(`/api/events/${createdEventId}/tickets`).send({ quantity: 1 })
      );

      createdTicketId =
        ticketRes.body?.payload?._id ||
        ticketRes.body?.payload?.id ||
        '';
    }
  });

  after(async () => {
    // Limpiar archivos temporales y archivo subido en el test
    fs.rmSync(tempDir, { recursive: true, force: true });
    if (uploadedReceiptPath && fs.existsSync(uploadedReceiptPath)) {
      fs.unlinkSync(uploadedReceiptPath);
    }

    // Limpiar datos de prueba en MongoDB
    if (createdTicketId) await TicketModel.findByIdAndDelete(createdTicketId);
    if (createdEventId) await EventModel.findByIdAndDelete(createdEventId);
    if (testUserId) await UserModel.findByIdAndDelete(testUserId);
  });

  /**
   * Helper para adjuntar autenticación por cookie (via `agent`)
   * y por header Bearer si el endpoint de login también retorna token.
   */
  const withAuth = (reqBuilder) => {
    if (authToken) {
      reqBuilder.set('Authorization', `Bearer ${authToken}`);
    }
    return reqBuilder;
  };

  it('GET /api/tickets/my-tickets - Debería retornar 401 si no se envía token', async () => {
    // Cliente sin sesión ni cookie para verificar rechazo de acceso no autenticado
    const response = await supertest(app).get('/api/tickets/my-tickets');
    expect(response.status).to.equal(401);
  });

  it('GET /api/tickets/my-tickets - Debería retornar respuesta válida para usuario autenticado', async () => {
    const response = await withAuth(agent.get('/api/tickets/my-tickets'));
    expect([200, 404]).to.include(response.status);
  });

  it('POST /api/events/:eid/tickets - Debería manejar intento de inscripción a evento inexistente', async () => {
    const response = await withAuth(
      agent.post(`/api/events/${fakeId}/tickets`).send({ quantity: 1 })
    );
    expect([400, 404]).to.include(response.status);
  });

  it('PATCH /api/tickets/:tid/cancel - Debería manejar cancelación de ticket no registrado', async () => {
    const response = await withAuth(agent.patch(`/api/tickets/${fakeId}/cancel`));
    expect([400, 404]).to.include(response.status);
  });

  describe('POST /api/tickets/:tid/receipt (Módulo 7 - Subida de comprobantes)', () => {
    it('Debería rechazar con 400 un comprobante con extensión/mimetype no permitido', async () => {
      const targetTicketId = createdTicketId || fakeId;

      const response = await withAuth(
        agent
          .post(`/api/tickets/${targetTicketId}/receipt`)
          .attach('receipt', invalidReceiptPath)
      );

      expect(response.status).to.equal(400);
      expect(response.body).to.have.property('status', 'error');
    });

    it('Debería retornar 404 si el ticket no existe', async () => {
      const response = await withAuth(
        agent
          .post(`/api/tickets/${fakeId}/receipt`)
          .attach('receipt', validReceiptPath)
      );

      expect(response.status).to.equal(404);
    });

    it('Debería subir un comprobante PDF válido (200) y guardar metadatos en receipts', async () => {
      expect(createdTicketId, 'Se esperaba un ticket creado en el hook before').to.be.a('string').and.not.be.empty;

      const response = await withAuth(
        agent
          .post(`/api/tickets/${createdTicketId}/receipt`)
          .attach('receipt', validReceiptPath)
      );

      expect(response.status).to.equal(200);
      expect(response.body).to.have.property('status', 'success');
      expect(response.body.payload)
        .to.have.property('receipts')
        .that.is.an('array');
      expect(response.body.payload.receipts.length).to.be.greaterThan(0);

      const lastReceipt = response.body.payload.receipts.at(-1);
      uploadedReceiptPath = lastReceipt?.path || '';
    });
  });
});