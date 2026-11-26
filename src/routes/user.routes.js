import { Router } from 'express';
import { UserController } from '../controllers/user.controller.js';
import { uploader } from '../utils/uploader.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

// Rutas generales de usuarios
router.get('/', UserController.getUsers);
router.get('/:id', UserController.getUserById);
router.post('/', UserController.createUser);

/**
 * @openapi
 * /api/users/{uid}/documents:
 *   post:
 *     summary: Sube un documento asociado a un usuario
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uid
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del usuario
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Archivo permitido (JPEG, JPG, PNG, PDF, DOC, DOCX - máx. 5 MB)
 *     responses:
 *       200:
 *         description: Documento subido y metadatos guardados en MongoDB
 *       400:
 *         description: Archivo faltante, tipo no permitido o supera los 5 MB
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Usuario no encontrado
 */
router.post(
  '/:uid/documents',
  authMiddleware,
  uploader.single('file'),
  UserController.uploadDocument
);

export default router;