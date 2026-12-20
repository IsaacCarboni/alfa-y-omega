import { UserModel } from '../models/user.model.js';
import CustomError from '../services/errors/CustomError.js';
import EErrors from '../services/errors/enums.js';

export const userRepository = {
  findByEmail: async (email) => {
    try {
      return await UserModel.findOne({ email }).lean();
    } catch (error) {
      CustomError.createError({
        name: 'DatabaseError',
        cause: error,
        message: 'Error al buscar el usuario por email en la base de datos.',
        code: EErrors.DATABASE_ERROR,
      });
    }
  },

  findById: async (id) => {
    try {
      return await UserModel.findById(id).lean();
    } catch (error) {
      CustomError.createError({
        name: 'DatabaseError',
        cause: error,
        message: 'Error al buscar el usuario por ID en la base de datos.',
        code: EErrors.DATABASE_ERROR,
      });
    }
  },

  create: async (userData) => {
    try {
      const created = await UserModel.create(userData);
      return created.toObject ? created.toObject() : created;
    } catch (error) {
      CustomError.createError({
        name: 'DatabaseError',
        cause: error,
        message: 'Error al crear el usuario en la base de datos.',
        code: EErrors.DATABASE_ERROR,
      });
    }
  },

  update: async (id, updateData) => {
    try {
      return await UserModel.findByIdAndUpdate(id, updateData, {
        returnDocument: 'after',
        runValidators: true,
      }).lean();
    } catch (error) {
      CustomError.createError({
        name: 'DatabaseError',
        cause: error,
        message: 'Error al actualizar el usuario en la base de datos.',
        code: EErrors.DATABASE_ERROR,
      });
    }
  },
};