import { expect } from 'chai';
import request from 'supertest';
import app from '../app.js';

describe('Módulo 2 - Mocking y Seeding', () => {
  it('GET /api/mocks/users?qty=3 devuelve usuarios sin age ni cart', async () => {
    const res = await request(app).get('/api/mocks/users?qty=3');
    expect(res.status).to.equal(200);
    expect(res.body.status).to.equal('success');
    expect(res.body.payload).to.be.an('array').with.lengthOf(3);

    const user = res.body.payload[0];
    expect(user).to.have.property('email');
    expect(user).to.have.property('role');
    expect(user).to.have.property('documents').that.is.an('array');
    expect(user).to.not.have.property('age');
    expect(user).to.not.have.property('cart');
  });

  it('GET /api/mocks/products?qty=2 respeta el schema Product', async () => {
    const res = await request(app).get('/api/mocks/products?qty=2');
    expect(res.status).to.equal(200);
    expect(res.body.payload).to.be.an('array').with.lengthOf(2);

    const prod = res.body.payload[0];
    expect(prod).to.include.keys(
      'name',
      'pricePerKg',
      'stockKg',
      'batchNumber',
      'expirationDate',
      'status'
    );
    expect(['ok', 'por_vencer', 'vencido']).to.include(prod.status);
  });

  it('GET /api/mocks/events?qty=2 y tickets?qty=2 responden 200', async () => {
    const [eventsRes, ticketsRes] = await Promise.all([
      request(app).get('/api/mocks/events?qty=2'),
      request(app).get('/api/mocks/tickets?qty=2'),
    ]);

    expect(eventsRes.status).to.equal(200);
    expect(eventsRes.body.payload).to.have.lengthOf(2);
    expect(ticketsRes.status).to.equal(200);
    expect(ticketsRes.body.payload).to.have.lengthOf(2);
  });

  it('GET /api/mocks/users?qty=101 devuelve 400 por tope MAX_MOCK_QTY', async () => {
    const res = await request(app).get('/api/mocks/users?qty=101');
    expect(res.status).to.equal(400);
  });

  it('POST /api/mocks/seed con entidad inválida devuelve 400', async () => {
    const res = await request(app).post('/api/mocks/seed?entity=shipments&qty=2');
    expect(res.status).to.equal(400);
  });

  it('POST /api/mocks/seed inserta products y events en Mongo', async () => {
    const prodSeed = await request(app).post('/api/mocks/seed?entity=products&qty=2');
    expect(prodSeed.status).to.equal(201);
    expect(prodSeed.body.inserted).to.equal(2);

    const eventSeed = await request(app).post('/api/mocks/seed?entity=events&qty=1');
    expect(eventSeed.status).to.equal(201);
    expect(eventSeed.body.inserted).to.equal(1);
  });
});