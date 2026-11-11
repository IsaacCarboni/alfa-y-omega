import swaggerJSDoc from 'swagger-jsdoc';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const swaggerOptions = {
    definition: {
        openapi: '3.0.1',
        info: {
            title: 'Documentación de Alfa y Omega API',
            version: '1.0.0',
            description: 'API RESTful para gestión de stock, eventos y pedidos.',
        },
        servers: [
            {
                url: 'http://localhost:8080',
                description: 'Servidor local de desarrollo',
            },
        ],
        components: {
            securitySchemes: {
                cookieAuth: {
                    type: 'apiKey',
                    in: 'cookie',
                    name: 'currentUser',
                },
            },
            // 👇 Agregamos el Schema reutilizable para los errores del middleware
            schemas: {
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        status: {
                            type: 'string',
                            example: 'error',
                            description: 'Estado de la respuesta'
                        },
                        error: {
                            type: 'string',
                            example: 'ValidationError: Campos incompletos o inválidos',
                            description: 'Descripción detallada del error'
                        },
                        statusCode: {
                            type: 'integer',
                            example: 400,
                            description: 'Código de estado HTTP'
                        }
                    }
                }
            }
        },
    },
    // Apunta a los archivos de rutas de JS donde está documentado con JSDoc
    apis: [`${path.join(__dirname, '../routes/**/*.js')}`],
};

const specs = swaggerJSDoc(swaggerOptions);

export default specs;