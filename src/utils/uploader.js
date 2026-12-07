import multer from 'multer';
import path from 'path';
import fs from 'fs';
import fsPromises from 'fs/promises';
import EErrors from '../services/errors/enums.js';

const uploadDir = path.join(process.cwd(), 'src/public/uploads');

const ALLOWED_EXTENSIONS = new Set(['.jpeg', '.jpg', '.png', '.pdf', '.doc', '.docx']);
const ALLOWED_MIMETYPES = new Set([
  'image/jpeg',
  'image/png',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let folder = 'documents';

    if (
      req.baseUrl.includes('orders') ||
      req.baseUrl.includes('deliveries') ||
      req.baseUrl.includes('receipts') ||
      req.originalUrl.includes('/tickets')
    ) {
      folder = 'receipts';
    } else if (req.baseUrl.includes('users')) {
      folder = 'documents';
    }

    const fullPath = path.join(uploadDir, folder);

    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }

    cb(null, fullPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const sanitizedOriginalName = file.originalname.replace(/\s+/g, '_');
    cb(null, `${uniqueSuffix}-${sanitizedOriginalName}`);
  },
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const isValidExtension = ALLOWED_EXTENSIONS.has(ext);
  const isValidMimetype = ALLOWED_MIMETYPES.has(file.mimetype);

  if (isValidExtension && isValidMimetype) {
    return cb(null, true);
  }

  const err = new Error(
    'Tipo de archivo inválido. Solo se permiten imágenes (JPEG, JPG, PNG) o documentos (PDF, DOC, DOCX).'
  );
  err.name = 'InvalidFileTypeError';
  err.code = EErrors.INVALID_TYPES_ERROR;

  return cb(err, false);
};

export const uploader = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter,
});

export const cleanupFile = async (filePath) => {
  if (!filePath) return;
  try {
    await fsPromises.unlink(filePath);
  } catch (err) {
    // Si el archivo ya no existe o hubo un detalle al borrar, no tapamos el error original
    if (err.code !== 'ENOENT') {
      console.error(`No se pudo eliminar el archivo temporal ${filePath}:`, err.message);
    }
  }
};