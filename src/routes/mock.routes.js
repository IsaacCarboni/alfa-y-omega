import { Router } from 'express';
import { mockController } from '../controllers/mock.controller.js';

const router = Router();

/**
 * @swagger
 * /api/mocks/users:
 *   get:
 *     summary: Obtener usuarios falsos (Mocking)
 *     tags: [Mocks]
 *     description: Retorna una lista de usuarios ficticios generados con Faker en memoria.
 *     responses:
 *       200:
 *         description: Usuarios mock obtenidos con éxito.
 *       500:
 *         description: Error interno del servidor.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /api/mocks/products:
 *   get:
 *     summary: Obtener productos falsos (Mocking)
 *     tags: [Mocks]
 *     description: Retorna una lista de productos o cortes ficticios generados con Faker en memoria.
 *     responses:
 *       200:
 *         description: Productos mock obtenidos con éxito.
 *       500:
 *         description: Error interno del servidor.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /api/mocks/seed:
 *   post:
 *     summary: Insertar registros de prueba en la base de datos
 *     tags: [Mocks]
 *     description: Genera e inserta datos masivos de prueba directamente en MongoDB.
 *     responses:
 *       201:
 *         description: Datos de prueba insertados exitosamente.
 *       400:
 *         description: Error en los parámetros o datos de inserción.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error interno del servidor.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/users', mockController.getMockUsers);
router.get('/products', mockController.getMockProducts);
router.post('/seed', mockController.seedData);

export default router;