import { Router } from 'express';
import { TicketController } from '../controllers/ticket.controller.js';
import { authMiddleware, handleRoles } from '../middlewares/auth.middleware.js';
import { uploader } from '../utils/uploader.js';

const router = Router();

// POST /api/events/:eid/tickets -> Inscribirse a un evento (Autenticado)
router.post('/events/:eid/tickets', authMiddleware, TicketController.createTicket);

// GET /api/tickets/my-tickets -> Consultar mis entradas (Autenticado)
router.get('/tickets/my-tickets', authMiddleware, TicketController.getMyTickets);

// GET /api/events/:eid/tickets -> Consultar participantes (Solo Organizer / Admin)
router.get(
  '/events/:eid/tickets',
  authMiddleware,
  handleRoles(['organizer', 'admin']),
  TicketController.getEventTickets
);

// PATCH /api/tickets/:tid/cancel -> Cancelar ticket y liberar cupo (Autenticado)
router.patch('/tickets/:tid/cancel', authMiddleware, TicketController.cancelTicket);

/**
 * @openapi
 * /api/tickets/{tid}/receipt:
 *   post:
 *     summary: Sube un comprobante asociado a un ticket
 *     tags:
 *       - Tickets
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tid
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del ticket
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - receipt
 *             properties:
 *               receipt:
 *                 type: string
 *                 format: binary
 *                 description: Comprobante (JPEG, JPG, PNG, PDF, DOC, DOCX - máx. 5 MB)
 *     responses:
 *       200:
 *         description: Comprobante subido y metadatos guardados en el ticket
 *       400:
 *         description: Archivo faltante, formato inválido o supera los 5 MB
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Sin autorización sobre el ticket
 *       404:
 *         description: Ticket no encontrado
 */
router.post(
  '/tickets/:tid/receipt',
  authMiddleware,
  uploader.single('receipt'),
  TicketController.uploadReceipt
);

export default router;