import { userRepository } from '../repositories/user.repository.js';
import CustomError from './errors/CustomError.js';
import EErrors from './errors/enums.js';

const MAX_PAGE_LIMIT = 100;

/**
 * Capa de servicio para la gestión de usuarios.
 * Centraliza validaciones de negocio, paginación segura y errores de dominio.
 */
export const userService = {
  /**
   * Lista usuarios con paginación y límite máximo para evitar respuestas masivas.
   * @param {Object} options
   * @param {number} [options.page=1]
   * @param {number} [options.limit=20]
   */
  getAllUsers: async ({ page = 1, limit = 20 } = {}) => {
    const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
    const safeLimit = Math.min(
      MAX_PAGE_LIMIT,
      Math.max(1, Number.parseInt(limit, 10) || 20)
    );
    const skip = (safePage - 1) * safeLimit;

    // Si el repositorio expone paginación nativa, la usamos; si no, paginamos en memoria
    if (typeof userRepository.findPaginated === 'function') {
      return await userRepository.findPaginated({ page: safePage, limit: safeLimit, skip });
    }

    const users = typeof userRepository.findAll === 'function'
      ? await userRepository.findAll()
      : await userRepository.getAll();

    const list = Array.isArray(users) ? users : [];
    const total = list.length;
    const items = list.slice(skip, skip + safeLimit);

    return {
      items,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      },
    };
  },

  /**
   * Busca un usuario por email normalizando mayúsculas y espacios.
   */
  getUserByEmail: async (email) => {
    if (!email) return null;

    const normalizedEmail = email.trim().toLowerCase();
    return await userRepository.findByEmail(normalizedEmail);
  },

  /**
   * Busca un usuario por su ID y lanza 404 si no existe.
   */
  getUserById: async (id) => {
    if (!id) {
      CustomError.createError({
        name: 'InvalidParamError',
        message: 'Se requiere un ID válido de usuario.',
        code: EErrors.INVALID_TYPES_ERROR,
      });
    }

    const user = await userRepository.findById(id);
    if (!user) {
      CustomError.createError({
        name: 'NotFoundError',
        message: 'Usuario no encontrado.',
        code: EErrors.RESOURCE_NOT_FOUND,
      });
    }

    return user;
  },

  /**
   * Crea un nuevo usuario normalizando el email antes de persistir.
   */
  createUser: async (userData) => {
    if (!userData) {
      CustomError.createError({
        name: 'UserValidationError',
        message: 'No se recibieron datos para crear el usuario.',
        code: EErrors.INVALID_TYPES_ERROR,
      });
    }

    if (userData.email) {
      userData.email = userData.email.trim().toLowerCase();
    }

    return await userRepository.create(userData);
  },

  /**
   * Asocia metadatos de un archivo subido al arreglo `documents` del usuario.
   */
  addUserDocument: async (userId, fileData) => {
    if (!userId) {
      CustomError.createError({
        name: 'InvalidParamError',
        message: 'Se requiere un ID válido de usuario para asociar el documento.',
        code: EErrors.INVALID_TYPES_ERROR,
      });
    }

    const user = await userRepository.findById(userId);
    if (!user) {
      CustomError.createError({
        name: 'NotFoundError',
        message: 'Usuario no encontrado para asociar el archivo.',
        code: EErrors.RESOURCE_NOT_FOUND,
      });
    }

    const updatedDocuments = [...(user.documents || []), fileData];
    return await userRepository.update(userId, { documents: updatedDocuments });
  },
};