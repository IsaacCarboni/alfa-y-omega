import { Schema, model } from 'mongoose';

// Sub-esquema para almacenar los metadatos de los archivos subidos por el usuario
const documentSchema = new Schema({
  name: { 
    type: String, 
    required: true 
  },
  reference: { 
    type: String, 
    required: true 
  },
  path: { 
    type: String, 
    required: true 
  },
  size: { 
    type: Number, 
    required: true 
  },
  mimetype: { 
    type: String, 
    required: true 
  },
  documentType: { 
    type: String, 
    required: true 
  },
  uploadedAt: { 
    type: Date, 
    default: Date.now 
  }
}, { _id: false }); // Opcional: _id: false evita que Mongoose cree un _id propio para cada documento del array

const userSchema = new Schema(
  {
    first_name: { 
      type: String, 
      required: [true, 'El nombre es obligatorio.'],
      trim: true 
    },
    last_name: { 
      type: String, 
      required: [true, 'El apellido es obligatorio.'],
      trim: true 
    },
    email: { 
      type: String, 
      required: [true, 'El correo electrónico es obligatorio.'], 
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    password: { 
      type: String, 
      required: [true, 'La contraseña es obligatoria.'] 
    },
    role: { 
      type: String, 
      enum: ['user', 'organizer', 'admin'], 
      default: 'user',
      index: true
    },
    // 👈 Nuevo campo requerido para el Módulo 7: Almacena los metadatos de los archivos
    documents: {
      type: [documentSchema],
      default: []
    }
  }, 
  { 
    timestamps: true 
  }
);

export const UserModel = model('users', userSchema);