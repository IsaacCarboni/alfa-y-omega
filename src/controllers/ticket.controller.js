import { TicketService } from '../services/ticket.service.js';
import { clearEventsCache } from '../utils/cache.util.js';
import { cleanupFile } from '../utils/uploader.js';
import CustomError from '../services/errors/CustomError.js';
import EErrors from '../services/errors/enums.js';
import logger from '../utils/logger.js';

export class TicketController {
  // 1️⃣ Crear ticket / reserva
  static async createTicket(req, res, next) {
    try {
      const { eid } = req.params;
      const { quantity = 1 } = req.body;
      const user = req.user;

      const newTicket = await TicketService.createTicket(eid, user, quantity);

      clearEventsCache().catch((err) =>
        logger.error(`Error no bloqueante al limpiar el caché: ${err.message}`)
      );

      return res.status(201).json({
        status: 'success',
        message: 'Inscripción realizada con éxito.',
        payload: newTicket,
      });
    } catch (error) {
      return next(error);
    }
  }

  // 2️⃣ Obtener tickets del usuario autenticado
  static async getMyTickets(req, res, next) {
    try {
      const userId = req.user?._id || req.user?.id;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Identificador de usuario no válido.',
        });
      }

      const tickets = await TicketService.getMyTickets(userId);

      return res.status(200).json({
        status: 'success',
        payload: tickets,
      });
    } catch (error) {
      return next(error);
    }
  }

  // 3️⃣ Obtener participantes de un evento (Organizador/Admin)
  static async getEventTickets(req, res, next) {
    try {
      const { eid } = req.params;
      const user = req.user;

      const tickets = await TicketService.getEventTickets(eid, user);

      return res.status(200).json({
        status: 'success',
        payload: tickets,
      });
    } catch (error) {
      return next(error);
    }
  }

  // 4️⃣ Cancelar ticket y liberar cupo
  static async cancelTicket(req, res, next) {
    try {
      const { tid } = req.params;
      const user = req.user;

      const cancelledTicket = await TicketService.cancelTicket(tid, user);

      clearEventsCache().catch((err) =>
        logger.error(`Error no bloqueante al limpiar el caché: ${err.message}`)
      );

      return res.status(200).json({
        status: 'success',
        message: 'Inscripción cancelada exitosamente. El cupo ha sido liberado.',
        payload: cancelledTicket,
      });
    } catch (error) {
      return next(error);
    }
  }

  // 5️⃣ Subir comprobante asociado a un ticket (Módulo 7)
  static async uploadReceipt(req, res, next) {
    try {
      const { tid } = req.params;

      if (!req.file) {
        logger.warn(`Carga de comprobante sin archivo en ticket ${tid}`);
        CustomError.createError({
          name: 'MissingFileError',
          message: 'Debés adjuntar un archivo en el campo "receipt".',
          code: EErrors.INVALID_TYPES_ERROR,
        });
      }

      const updatedTicket = await TicketService.uploadReceipt(tid, req.file, req.user);

      logger.info(`Comprobante subido (${req.file.filename}) y asociado al ticket ${tid}`);

      return res.status(200).json({
        status: 'success',
        message: 'Comprobante subido y registrado correctamente.',
        payload: updatedTicket,
      });
    } catch (error) {
      await cleanupFile(req.file?.path);
      return next(error);
    }
  }
}