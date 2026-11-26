import { userRepository } from '../repositories/user.repository.js';
import CustomError from './errors/CustomError.js';
import EErrors from './errors/enums.js';

/**
 * Capa de servicio para la gestión de usuarios.
 * Centraliza validaciones de negocio, normalización de datos y disparo de errores de dominio,
 * delegando la persistencia y consultas a `userRepository`.
 */
export const userService = {
  /**
   * Busca un usuario por email normalizando previamente el texto.
   * @param {string} email - Correo electrónico ingresado por el usuario.
   * @returns {Promise<Object|null>} Documento plano del usuario o null si no se envía email.
   */
  getUserByEmail: async (email) => {
    if (!email) return null;

    // Normalizamos el email para evitar inconsistencias por mayúsculas o espacios
    const normalizedEmail = email.trim().toLowerCase();
    return await userRepository.findByEmail(normalizedEmail);
  },

  /**
   * Busca un usuario por su identificador único.
   * @param {string} id - ID del usuario.
   * @returns {Promise<Object>} Datos del usuario encontrado.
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
   * Crea un nuevo usuario asegurando la normalización del email antes de persistir.
   * @param {Object} userData - Payload con los datos del usuario.
   * @returns {Promise<Object>} Usuario creado.
   */
  createUser: async (userData) => {
    if (!userData) {
      CustomError.createError({
        name: 'UserValidationError',
        message: 'No se recibieron datos para crear el usuario.',
        code: EErrors.INVALID_TYPES_ERROR,
      });
    }

    // Evitamos guardar correos duplicados por diferencia de formato
    if (userData.email) {
      userData.email = userData.email.trim().toLowerCase();
    }

    return await userRepository.create(userData);
  },

  /**
   * Asocia los metadatos de un archivo subido al arreglo `documents` del usuario.
   * @param {string} userId - ID del usuario destino.
   * @param {Object} fileData - Metadatos del archivo (nombre, referencia, ruta, tamaño, mimetype, tipo).
   * @returns {Promise<Object>} Usuario actualizado con el nuevo documento.
   */
  addUserDocument: async (userId, fileData) => {
    // 1. Validar que llegue un identificador antes de consultar la base de datos
    if (!userId) {
      CustomError.createError({
        name: 'InvalidParamError',
        message: 'Se requiere un ID válido de usuario para asociar el documento.',
        code: EErrors.INVALID_TYPES_ERROR,
      });
    }

    // 2. Verificar existencia del usuario (el repositorio devuelve un objeto plano por .lean())
    const user = await userRepository.findById(userId);
    if (!user) {
      CustomError.createError({
        name: 'NotFoundError',
        message: 'Usuario no encontrado para asociar el archivo.',
        code: EErrors.RESOURCE_NOT_FOUND,
      });
    }

    // 3. Construir la nueva lista de documentos de forma inmutable
    const updatedDocuments = [...(user.documents || []), fileData];

    // 4. Persistir el cambio mediante el método `update` expuesto por `userRepository`
    return await userRepository.update(userId, { documents: updatedDocuments });
  },
};