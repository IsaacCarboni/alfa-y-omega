import { faker } from '@faker-js/faker/locale/es';
import bcrypt from 'bcrypt';
import { userRepository } from '../repositories/user.repository.js';
import { eventRepository } from '../repositories/event.repository.js';
import { ticketRepository } from '../repositories/ticket.repository.js';
import { productRepository } from '../repositories/product.repository.js';
import { ROLES, PRODUCT_STATUS, EVENT_STATUS, TICKET_STATUS } from '../constants/index.js';

import CustomError from './errors/CustomError.js';
import EErrors from './errors/enums.js';

const MAX_MOCK_QTY = 100;

export class MockService {
  /**
   * Valida que qty sea un entero positivo dentro del tope permitido.
   */
  _validateQty(count, entityLabel) {
    const parsedCount = Number.parseInt(count, 10);

    if (Number.isNaN(parsedCount) || parsedCount <= 0 || parsedCount > MAX_MOCK_QTY) {
      CustomError.createError({
        name: 'InvalidMockQuantityError',
        cause: `Se recibió un valor de cantidad inválido: [${count}] (máximo permitido: ${MAX_MOCK_QTY})`,
        message: `La cantidad (qty) para generar ${entityLabel} debe ser un número entero entre 1 y ${MAX_MOCK_QTY}.`,
        code: EErrors.INVALID_TYPES_ERROR,
      });
    }

    return parsedCount;
  }

  generateUsers(count = 50) {
    const parsedCount = this._validateQty(count, 'usuarios');
    const users = [];
    const rolesArray = Object.values(ROLES);
    const defaultPasswordHash = bcrypt.hashSync('coder123', 10);

    for (let i = 0; i < parsedCount; i++) {
      users.push({
        first_name: faker.person.firstName(),
        last_name: faker.person.lastName(),
        email: faker.internet.email().toLowerCase(),
        password: defaultPasswordHash,
        role: faker.helpers.arrayElement(rolesArray),
        documents: [],
      });
    }
    return users;
  }

  generateProducts(count = 20) {
    const parsedCount = this._validateQty(count, 'productos');
    const products = [];
    const statusArray = Object.values(PRODUCT_STATUS);

    for (let i = 0; i < parsedCount; i++) {
      const status = faker.helpers.arrayElement(statusArray);

      let expirationDate;
      if (status === PRODUCT_STATUS.EXPIRED) {
        expirationDate = faker.date.recent({ days: 15 });
      } else if (status === PRODUCT_STATUS.EXPIRING) {
        expirationDate = faker.date.soon({ days: 7 });
      } else {
        expirationDate = faker.date.future({ years: 1 });
      }

      products.push({
        name: faker.commerce.productName(),
        description: faker.commerce.productDescription(),
        pricePerKg: parseFloat(faker.commerce.price({ min: 4500, max: 25000, dec: 2 })),
        stockKg: parseFloat(faker.number.float({ min: 5, max: 200, fractionDigits: 2 })),
        category: 'Carne Vacuna',
        batchNumber: `LOTE-${faker.string.alphanumeric(6).toUpperCase()}`,
        expirationDate,
        status,
      });
    }
    return products;
  }

  generateEvents(count = 10, organizerIds = []) {
    const parsedCount = this._validateQty(count, 'eventos');
    const events = [];
    const statusArray = Object.values(EVENT_STATUS);

    for (let i = 0; i < parsedCount; i++) {
      const organizer =
        organizerIds.length > 0
          ? faker.helpers.arrayElement(organizerIds)
          : faker.database.mongodbObjectId();

      events.push({
        title: faker.company.catchPhrase(),
        description: faker.lorem.sentence(),
        category: faker.helpers.arrayElement(['Capacitación', 'Degustación', 'Feria', 'Reunión']),
        date: faker.date.future({ years: 1 }),
        location: `${faker.location.city()}, Córdoba`,
        capacity: faker.number.int({ min: 20, max: 300 }),
        price: parseFloat(faker.commerce.price({ min: 0, max: 15000, dec: 2 })),
        status: faker.helpers.arrayElement(statusArray),
        organizer,
      });
    }
    return events;
  }

  generateTickets(count = 10, userIds = [], eventIds = []) {
    const parsedCount = this._validateQty(count, 'tickets');
    const tickets = [];
    const statusArray = Object.values(TICKET_STATUS);

    for (let i = 0; i < parsedCount; i++) {
      const user =
        userIds.length > 0
          ? faker.helpers.arrayElement(userIds)
          : faker.database.mongodbObjectId();

      const event =
        eventIds.length > 0
          ? faker.helpers.arrayElement(eventIds)
          : faker.database.mongodbObjectId();

      const status = faker.helpers.arrayElement(statusArray);

      tickets.push({
        user,
        event,
        status,
        quantity: faker.number.int({ min: 1, max: 5 }),
        reservationCode: `RES-${faker.string.alphanumeric(8).toUpperCase()}`,
        cancelledAt: status === TICKET_STATUS.CANCELLED ? new Date() : null,
        receipts: [],
      });
    }
    return tickets;
  }

  async seedDatabase(entity, qty = 10) {
    const validEntities = ['users', 'products', 'events', 'tickets'];
    const normalizedEntity = entity?.toLowerCase();

    if (!normalizedEntity || !validEntities.includes(normalizedEntity)) {
      CustomError.createError({
        name: 'InvalidEntityError',
        cause: `Entidad solicitada: [${entity}] no soportada o ausente.`,
        message: `La entidad para seeding debe ser una de las siguientes: ${validEntities.join(', ')}.`,
        code: EErrors.INVALID_TYPES_ERROR,
      });
    }

    const parsedQty = this._validateQty(qty, normalizedEntity);
    let insertedCount = 0;

    try {
      switch (normalizedEntity) {
        case 'users': {
          const mockUsers = this.generateUsers(parsedQty);
          for (const user of mockUsers) {
            await userRepository.create(user);
            insertedCount++;
          }
          break;
        }
        case 'products': {
          const mockProducts = this.generateProducts(parsedQty);
          for (const product of mockProducts) {
            await productRepository.create(product);
            insertedCount++;
          }
          break;
        }
        case 'events': {
          // Garantizamos al menos un usuario real como organizador
          const createdUser = await userRepository.create(this.generateUsers(1)[0]);
          const organizerId = createdUser._id ?? createdUser.id;
          const mockEvents = this.generateEvents(parsedQty, [organizerId]);
          for (const event of mockEvents) {
            await eventRepository.createEvent(event);
            insertedCount++;
          }
          break;
        }
        case 'tickets': {
          // Garantizamos relaciones reales con un usuario y un evento existentes
          const createdUser = await userRepository.create(this.generateUsers(1)[0]);
          const userId = createdUser._id ?? createdUser.id;
          const createdEvent = await eventRepository.createEvent(
            this.generateEvents(1, [userId])[0]
          );
          const eventId = createdEvent._id ?? createdEvent.id;
          const mockTickets = this.generateTickets(
            parsedQty,
            [userId],
            [eventId]
          );
          for (const ticket of mockTickets) {
            await ticketRepository.create(ticket);
            insertedCount++;
          }
          break;
        }
      }
    } catch (error) {
      if (error.code) throw error;

      CustomError.createError({
        name: 'DatabaseSeedError',
        cause: error.message,
        message: `Ocurrió un error crítico al intentar insertar los registros en la colección [${normalizedEntity}].`,
        code: EErrors.DATABASE_ERROR,
      });
    }

    return {
      success: true,
      inserted: insertedCount,
      collection: normalizedEntity,
    };
  }
}

export const mockService = new MockService();