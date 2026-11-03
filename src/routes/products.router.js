import { Router } from 'express';
import { ProductsController } from '../controllers/products.controller.js';

const router = Router();

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Obtener el listado de productos y cortes
 *     tags: [Products]
 *     description: Retorna la lista completa de cortes de carne y productos disponibles en el inventario.
 *     responses:
 *       200:
 *         description: Lista de productos obtenida exitosamente.
 *       500:
 *         description: Error interno del servidor.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 * 
 *   post:
 *     summary: Registrar un nuevo producto o corte de carne
 *     tags: [Products]
 *     description: Crea un nuevo producto en el inventario.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - category
 *               - pricePerKg
 *               - stockKg
 *             properties:
 *               name:
 *                 type: string
 *                 example: Asado de Tira
 *               category:
 *                 type: string
 *                 example: Carne Vacuna
 *               pricePerKg:
 *                 type: number
 *                 example: 8500
 *               stockKg:
 *                 type: number
 *                 example: 45.5
 *               batchNumber:
 *                 type: string
 *                 example: LOTE-2026-0910
 *               expirationDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-09-13T00:00:00.000Z"
 *     responses:
 *       201:
 *         description: Producto registrado exitosamente.
 *       400:
 *         description: Error en los datos enviados.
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
router.get('/', ProductsController.getProducts);
router.post('/', ProductsController.createProduct);

/**
 * @swagger
 * /api/products/expiring:
 *   get:
 *     summary: Obtener productos próximos a vencer
 *     tags: [Products]
 *     description: Retorna la lista de productos próximos a su fecha de caducidad.
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           default: 3
 *         description: Umbral de días límite antes del vencimiento.
 *     responses:
 *       200:
 *         description: Lista de productos próximos a vencer obtenida con éxito.
 *       500:
 *         description: Error interno del servidor.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/expiring', ProductsController.getExpiring);

/**
 * @swagger
 * /api/products/{pid}:
 *   get:
 *     summary: Obtener detalle de un producto por ID
 *     tags: [Products]
 *     description: Busca y retorna un producto específico mediante su ID de MongoDB.
 *     parameters:
 *       - in: path
 *         name: pid
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del producto en MongoDB.
 *     responses:
 *       200:
 *         description: Producto encontrado.
 *       404:
 *         description: Producto no encontrado.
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
 * 
 *   put:
 *     summary: Actualizar datos o stock de un producto
 *     tags: [Products]
 *     description: Modifica los campos de precio o stock de un producto existente.
 *     parameters:
 *       - in: path
 *         name: pid
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del producto a modificar.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               pricePerKg:
 *                 type: number
 *                 example: 8900
 *               stockKg:
 *                 type: number
 *                 example: 30.0
 *     responses:
 *       200:
 *         description: Producto actualizado correctamente.
 *       404:
 *         description: Producto no encontrado.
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
 * 
 *   delete:
 *     summary: Eliminar un producto del inventario
 *     tags: [Products]
 *     description: Elimina lógicamente o físicamente un producto por su ID.
 *     parameters:
 *       - in: path
 *         name: pid
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del producto a eliminar.
 *     responses:
 *       200:
 *         description: Producto eliminado exitosamente.
 *       404:
 *         description: Producto no encontrado.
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
router.get('/:pid', ProductsController.getProductById);
router.put('/:pid', ProductsController.updateProduct);
router.delete('/:pid', ProductsController.deleteProduct);

export default router;