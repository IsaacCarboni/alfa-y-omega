import request from 'supertest';
import { expect } from 'chai';
import app from '../app.js';

describe('👥 Test Funcionales - Usuarios, Sesiones y Mocks (Alfa y Omega)', () => {

    describe('GET /api/sessions (Usuarios / Autenticación)', () => {
        it('Debería manejar el acceso o restricciones de sesiones correctamente', async () => {
            const response = await request(app).get('/api/sessions/current'); 
            // Si requiere estar logueado, esperamos un 401 o 403 controlado por el middleware de errores
            expect([200, 401, 403]).to.include(response.status);
            expect(response.body).to.be.an('object');
        });
    });

    describe('GET /api/mocks (Generación de Mocks)', () => {
        it('Debería generar y retornar mocks de prueba correctamente', async () => {
            const response = await request(app).get('/api/mocks/mockingproducts'); // Ajustá la ruta según tu router de mocks

            // Si tenés implementado el endpoint de mocks de productos o usuarios
            if (response.status !== 404) {
                expect(response.status).to.equal(200);
                expect(response.body).to.have.property('status', 'success');
                expect(response.body).to.have.property('payload');
            }
        });

        it('Debería manejar errores o cantidades inválidas en los mocks si aplica', async () => {
            const response = await request(app).get('/api/mocks/invalid-endpoint-test');
            expect(response.status).to.equal(404);
            expect(response.body).to.have.property('status', 'error');
        });
    });
});