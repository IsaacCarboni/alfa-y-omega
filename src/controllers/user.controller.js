import { userService } from '../services/user.service.js';
import logger from '../utils/logger.js'; // 👈 Asegurate de tener la ruta correcta a tu logger de Winston

/**
 * @class UserController
 * @description Controladores HTTP para la gestión de usuarios.
 * Mapea las peticiones de Express con los métodos del servicio de usuarios.
 */
export class UserController {
  /**
   * Obtiene la lista de usuarios registrados.
   * @route GET /api/users
   */
  static async getUsers(req, res, next) {
    try {
      const users = await userService.getAllUsers();
      res.status(200).json({ status: 'success', payload: users });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtiene la información detallada de un usuario por su ID.
   * @route GET /api/users/:id
   */
  static async getUserById(req, res, next) {
    try {
      const { id } = req.params;
      const user = await userService.getUserById(id);
      res.status(200).json({ status: 'success', payload: user });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Registra un nuevo usuario en la plataforma.
   * @route POST /api/users
   */
  static async createUser(req, res, next) {
    try {
      const newUser = await userService.createUser(req.body);
      res.status(201).json({ status: 'success', payload: newUser });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Sube y registra los metadatos de un documento para un usuario.
   * @route POST /api/users/:uid/documents
   */
  static async uploadDocument(req, res, next) {
    try {
      const { uid } = req.params;
      const { documentType } = req.body;

      // 1. Validar que Multer haya procesado y adjuntado el archivo
      if (!req.file) {
        logger.warn(`Intento de carga fallido: No se adjuntó archivo para el usuario ${uid}`);
        return res.status(400).json({ status: 'error', error: 'No se ha proporcionado ningún archivo.' });
      }

      // 2. Validar que se envíe el tipo de documento requerido
      if (!documentType) {
        return res.status(400).json({ status: 'error', error: 'El campo documentType es obligatorio.' });
      }

      // 3. Construir el objeto de metadatos (¡nunca guardamos el archivo binario en la base de datos!)
      const fileData = {
        name: req.file.originalname,
        reference: req.file.filename,
        path: req.file.path,
        size: req.file.size,
        mimetype: req.file.mimetype,
        documentType,
        uploadedAt: new Date()
      };

      // 4. Delegar la lógica de negocio y persistencia al servicio
      const updatedUser = await userService.addUserDocument(uid, fileData);

      logger.info(`Documento (${documentType}) subido y registrado con éxito para el usuario ID: ${uid}`);

      return res.status(200).json({
        status: 'success',
        message: 'Documento subido y registrado correctamente.',
        payload: updatedUser
      });

    } catch (error) {
      next(error); // Deriva al middleware centralizado de errores
    }
  }
}