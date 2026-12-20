import multer from 'multer';
import mongoose from 'mongoose';
import EErrors from '../../services/errors/enums.js';
import logger from '../../utils/logger.js';

/**
 * Middleware global y centralizado para el manejo de errores.
 * Registra los fallos con niveles estándar de Winston y devuelve respuestas JSON uniformes
 * sin exponer detalles internos sensibles ni stack traces al cliente.
 */
export default (error, req, res, next) => {
  // Evita intentar escribir cabeceras si la respuesta ya fue enviada
  if (res.headersSent) {
    return next(error);
  }

  // 1. Errores provenientes de Multer (tamaño excedido, tipo inválido, campos, etc.)
  if (error instanceof multer.MulterError) {
    const message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'El archivo excede el tamaño máximo permitido (5 MB).'
        : `Error al subir el archivo: ${error.message}`;

    logger.warn(`[MULTER ERROR] ${error.code}: ${message}`);

    return res.status(400).json({
      status: 'error',
      error: error.code || 'MulterError',
      message,
    });
  }

  // 2. ID de MongoDB mal formado (evita que un CastError termine en 500)
  if (error instanceof mongoose.Error.CastError && error.kind === 'ObjectId') {
    logger.warn(`[INVALID OBJECT ID] ${error.path}: ${error.value}`);
    return res.status(400).json({
      status: 'error',
      error: 'InvalidIdError',
      message: 'El identificador proporcionado no tiene un formato válido.',
    });
  }

  // 3. Registro estructurado según el tipo/código de error de la aplicación
  const causeDetail = error.cause ? JSON.stringify(error.cause) : 'N/A';

  if (error.code === EErrors.INVALID_TYPES_ERROR) {
    logger.warn(
      `[VALIDATION WARNING] ${error.name || 'InvalidTypesError'}: ${error.message} | Causa: ${causeDetail}`
    );
  } else if (
    error.code === EErrors.AUTHENTICATION_ERROR ||
    error.code === EErrors.AUTHORIZATION_ERROR
  ) {
    logger.warn(`[SECURITY WARNING] ${error.name || 'AuthError'}: ${error.message}`);
  } else if (error.code === EErrors.RESOURCE_NOT_FOUND) {
    logger.warn(`[NOT FOUND] ${error.name || 'NotFoundError'}: ${error.message}`);
  } else if (error.code === EErrors.DATABASE_ERROR) {
    logger.error(
      `[DATABASE ERROR] ${error.name || 'DatabaseError'}: ${error.message} | Causa: ${causeDetail}`
    );
  } else {
    logger.error(
      `[UNHANDLED ERROR] ${error.name || 'UnhandledError'}: ${error.message} | Causa: ${causeDetail}`
    );
  }

  // 4. Respuesta HTTP uniforme en formato JSON
  switch (error.code) {
    case EErrors.INVALID_TYPES_ERROR:
      return res.status(400).json({
        status: 'error',
        error: error.name || 'InvalidTypesError',
        message: error.message,
      });

    case EErrors.AUTHENTICATION_ERROR:
      return res.status(401).json({
        status: 'error',
        error: error.name || 'AuthenticationError',
        message: error.message,
      });

    case EErrors.AUTHORIZATION_ERROR:
      return res.status(403).json({
        status: 'error',
        error: error.name || 'AuthorizationError',
        message: error.message,
      });

    case EErrors.RESOURCE_NOT_FOUND:
      return res.status(404).json({
        status: 'error',
        error: error.name || 'NotFoundError',
        message: error.message,
      });

    case EErrors.DATABASE_ERROR:
      return res.status(500).json({
        status: 'error',
        error: error.name || 'DatabaseError',
        message: 'Error al procesar la operación en la base de datos.',
      });

    default:
      return res.status(500).json({
        status: 'error',
        error: 'UnhandledError',
        message: 'Error interno del servidor no controlado.',
      });
  }
};