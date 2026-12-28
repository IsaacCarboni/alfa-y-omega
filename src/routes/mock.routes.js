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
 *     parameters:
 *       - in: query
 *         name: qty
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Cantidad de usuarios a generar (por defecto 50).
 *     responses:
 *       200:
 *         description: Usuarios mock obtenidos con éxito.
 *       400:
 *         description: Cantidad inválida.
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
 *     parameters:
 *       - in: query
 *         name: qty
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Cantidad de productos a generar (por defecto 20).
 *     responses:
 *       200:
 *         description: Productos mock obtenidos con éxito.
 *       400:
 *         description: Cantidad inválida.
 *       500:
 *         description: Error interno del servidor.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /api/mocks/events:
 *   get:
 *     summary: Obtener eventos falsos (Mocking)
 *     tags: [Mocks]
 *     description: Retorna una lista de eventos ficticios generados con Faker en memoria.
 *     parameters:
 *       - in: query
 *         name: qty
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Cantidad de eventos a generar (por defecto 10).
 *     responses:
 *       200:
 *         description: Eventos mock obtenidos con éxito.
 *       400:
 *         description: Cantidad inválida.
 *       500:
 *         description: Error interno del servidor.
 *
 * /api/mocks/tickets:
 *   get:
 *     summary: Obtener tickets falsos (Mocking)
 *     tags: [Mocks]
 *     description: Retorna una lista de tickets ficticios generados con Faker en memoria.
 *     parameters:
 *       - in: query
 *         name: qty
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Cantidad de tickets a generar (por defecto 10).
 *     responses:
 *       200:
 *         description: Tickets mock obtenidos con éxito.
 *       400:
 *         description: Cantidad inválida.
 *       500:
 *         description: Error interno del servidor.
 *
 * /api/mocks/seed:
 *   post:
 *     summary: Insertar registros de prueba en la base de datos
 *     tags: [Mocks]
 *     description: Genera e inserta datos masivos de prueba directamente en MongoDB (users, products, events, tickets).
 *     parameters:
 *       - in: query
 *         name: entity
 *         schema:
 *           type: string
 *           enum: [users, products, events, tickets]
 *         description: Entidad a sembrar.
 *       - in: query
 *         name: qty
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Cantidad de registros a insertar (por defecto 10).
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
router.get('/events', mockController.getMockEvents);
router.get('/tickets', mockController.getMockTickets);
router.post('/seed', mockController.seedData);

export default router;