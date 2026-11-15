import request from 'supertest';
import { expect } from 'chai';
import app from '../app.js';
import mongoose from 'mongoose';

describe('🚀 Test Funcionales - Módulo de Productos & Utilidades (Alfa y Omega)', () => {

    // Hook previo: Asegura que la conexión de Mongoose esté activa antes de ejecutar las pruebas del módulo
    before(async () => {
        if (mongoose.connection.readyState !== 1) {
            const MONGO_URI = process.env.MONGO_URI_TEST || process.env.MONGO_URI || 'mongodb://localhost:27017/alfa_omega_test';
            await mongoose.connect(MONGO_URI);
        }
    });

    // Limpieza preventiva opcional para asegurar idempotencia total ante residuos anteriores
    beforeEach(async () => {
        await mongoose.connection.collection('products').deleteMany({
            name: { $regex: /^Asado Especial Test/ }
        });
    });

    describe('GET /api/products', () => {
        it('Debería retornar un listado exitoso de productos con la estructura correcta', async () => {
            const response = await request(app).get('/api/products');

            expect(response.status).to.equal(200);
            expect(response.body).to.be.an('object');
            expect(response.body).to.have.property('status', 'success');
            expect(response.body).to.have.property('payload');
            expect(response.body.payload).to.be.an('array');
        });
    });

    describe('POST /api/products (Casos de Éxito y Error)', () => {
        
        let createdProductId;

        it('Debería fallar (Error 400) al intentar crear un producto con campos incompletos', async () => {
            const productoIncompleto = {
                title: 'Corte incompleto de prueba'
            };

            const response = await request(app)
                .post('/api/products')
                .send(productoIncompleto);

            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('status', 'error');
            expect(response.body).to.have.any.keys('error', 'message');
        });

        it('Debería crear un producto exitosamente enviando datos válidos', async () => {
            const productoValido = {
                name: `Asado Especial Test ${Date.now()}`,
                title: `Asado Especial Test ${Date.now()}`,
                code: `PRD_${Date.now()}`,
                description: 'Corte de carne seleccionado para test funcional',
                price: 15500,
                pricePerKg: 15500,
                stock: 20,
                category: 'Carnes Vacunas',
                batchNumber: `LOTE_${Date.now()}`,
                expirationDate: new Date(Date.now() + 864000000),
                status: 'disponible'
            };

            const response = await request(app)
                .post('/api/products')
                .send(productoValido);

            if (response.status !== 201) {
                console.log('Error detallado al crear producto:', response.body);
            }

            // Aserción endurecida: Exigimos el status exacto 201 Created según la documentación
            expect(response.status).to.equal(201);
            expect(response.body).to.have.property('status', 'success');
            expect(response.body.payload).to.have.property('_id');
            
            createdProductId = response.body.payload._id;
        });

        // Hook de limpieza post-test: Elimina únicamente el registro de prueba creado
        after(async () => {
            if (createdProductId) {
                try {
                    await mongoose.connection.collection('products').deleteOne({
                        _id: new mongoose.Types.ObjectId(createdProductId)
                    });
                } catch (error) {
                    console.error('Error limpiando el producto de prueba:', error);
                }
            }
        });
    });

    describe('GET /api/docs (Swagger)', () => {
        it('Debería responder correctamente a la ruta de la documentación de Swagger', async () => {
            const response = await request(app).get('/api/docs/');
            expect(response.status).to.equal(200);
        });
    });

    describe('GET /api/logger-test (Winston)', () => {
        it('Debería generar los logs correctamente en todos los niveles y retornar éxito', async () => {
            const response = await request(app).get('/api/logger-test');
            expect(response.status).to.equal(200);
            expect(response.body).to.have.property('status', 'success');
        });
    });

    describe('Rutas Inexistentes (Fallback 404)', () => {
        it('Debería retornar un error 404 estructurado ante una ruta que no existe', async () => {
            const response = await request(app).get('/api/ruta-que-no-existe-12345');
            
            expect(response.status).to.equal(404);
            expect(response.body).to.have.property('status', 'error');
            expect(response.body).to.have.property('message');
        });
    });

    // Hook final del archivo: Cierra la conexión local si fuera necesario
    after(async () => {
        if (mongoose.connection.readyState !== 0 && mongoose.connection.readyState !== 1) {
            await mongoose.connection.close();
        }
    });
});