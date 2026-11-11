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
            // Validamos de manera flexible que devuelva una propiedad descriptiva del error
            expect(response.body).to.have.any.keys('error', 'message');
        });
it('Debería crear un producto exitosamente enviando datos válidos', async () => {
            const productoValido = {
                name: `Asado Especial Test ${Date.now()}`,
                title: `Asado Especial Test ${Date.now()}`, // Por si acaso tu controlador usa title o name
                code: `PRD_${Date.now()}`,
                description: 'Corte de carne seleccionado para test funcional',
                price: 15500,
                pricePerKg: 15500, // <--- Requerido por tu esquema
                stock: 20,
                category: 'Carnes Vacunas',
                batchNumber: `LOTE_${Date.now()}`, // <--- Requerido por tu esquema
                expirationDate: new Date(Date.now() + 864000000), // <--- Requerido por tu esquema (fecha futura)
                status: 'disponible' // <--- Ajustado según el enum de tu modelo (probá 'disponible', 'active' o 'activo' si este te da error)
            };

            const response = await request(app)
                .post('/api/products')
                .send(productoValido);

            if (response.status !== 200 && response.status !== 201) {
                console.log('Error detallado al crear producto:', response.body);
            }

            expect([200, 201]).to.include(response.status);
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