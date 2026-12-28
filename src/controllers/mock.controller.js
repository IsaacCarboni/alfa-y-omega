import { mockService } from '../services/mock.service.js';
import CustomError from '../services/errors/CustomError.js';
import EErrors from '../services/errors/enums.js';

/**
 * Parsea y valida la cantidad (`qty`) recibida por query o body.
 * Si el parámetro viene informado, exige que sea un entero válido mayor a 0.
 */
const parsePositiveQty = (rawQty, defaultValue) => {
  if (rawQty === undefined || rawQty === null || rawQty === '') {
    return defaultValue;
  }

  const normalized = String(rawQty).trim();
  if (!/^-?\d+$/.test(normalized)) {
    CustomError.createError({
      name: 'InvalidMockQuantityError',
      cause: `Valor recibido para qty: [${rawQty}]`,
      message: 'La cantidad (qty) debe ser un número entero mayor a 0.',
      code: EErrors.INVALID_TYPES_ERROR,
    });
  }

  return Number.parseInt(normalized, 10);
};

/**
 * Controlador encargado de exponer los endpoints de mocking y seeding,
 * delegando la generación y persistencia a `mockService`.
 */
export class MockController {
  /**
   * GET /api/mocks/users?qty=10
   * Genera usuarios simulados en memoria sin guardarlos en la base de datos.
   */
  getMockUsers = async (req, res, next) => {
    try {
      const qty = parsePositiveQty(req.query.qty, 50);
      const users = mockService.generateUsers(qty);

      return res.status(200).json({
        status: 'success',
        count: users.length,
        payload: users,
      });
    } catch (error) {
      return next(error);
    }
  };

  /**
   * GET /api/mocks/products?qty=10
   * Genera productos simulados en memoria sin guardarlos en la base de datos.
   */
  getMockProducts = async (req, res, next) => {
    try {
      const qty = parsePositiveQty(req.query.qty, 20);
      const products = mockService.generateProducts(qty);

      return res.status(200).json({
        status: 'success',
        count: products.length,
        payload: products,
      });
    } catch (error) {
      return next(error);
    }
  };

  /**
   * GET /api/mocks/events?qty=10
   * Genera eventos simulados en memoria sin guardarlos en la base de datos.
   */
  getMockEvents = async (req, res, next) => {
    try {
      const qty = parsePositiveQty(req.query.qty, 10);
      const events = mockService.generateEvents(qty);

      return res.status(200).json({
        status: 'success',
        count: events.length,
        payload: events,
      });
    } catch (error) {
      return next(error);
    }
  };

  /**
   * GET /api/mocks/tickets?qty=10
   * Genera tickets simulados en memoria sin guardarlos en la base de datos.
   */
  getMockTickets = async (req, res, next) => {
    try {
      const qty = parsePositiveQty(req.query.qty, 10);
      const tickets = mockService.generateTickets(qty);

      return res.status(200).json({
        status: 'success',
        count: tickets.length,
        payload: tickets,
      });
    } catch (error) {
      return next(error);
    }
  };

  /**
   * POST /api/mocks/seed?entity=users&qty=10
   * Inserta datos de prueba de forma controlada en MongoDB.
   */
  seedData = async (req, res, next) => {
    try {
      const rawEntity = req.body?.entity ?? req.query?.entity ?? 'users';
      const rawQty = req.body?.qty ?? req.query?.qty ?? 10;
      const qty = parsePositiveQty(rawQty, 10);

      const result = await mockService.seedDatabase(rawEntity, qty);

      return res.status(201).json({
        status: 'success',
        message: `Seeding completado exitosamente en la colección [${result.collection}]`,
        ...result,
      });
    } catch (error) {
      return next(error);
    }
  };
}

export const mockController = new MockController();