# Alfa y Omega - API Backend

API RESTful backend desarrollada con Node.js y Express (ES Modules) bajo arquitectura en 3 capas para la gestión de inventario, productos, eventos, sesiones y tickets.

## Tecnologías Utilizadas

- **Node.js & Express.js:** Entorno de ejecución en el servidor y framework HTTP.
- **MongoDB & Mongoose:** Persistencia NoSQL con schemas, validaciones e índices.
- **Redis:** Caché en memoria para acelerar lecturas y reducir carga en base de datos.
- **Passport.js & JWT:** Autenticación con token JWT (cookie HTTP-Only y Bearer header) y control de acceso por roles (RBAC).
- **Winston & Winston Daily Rotate File:** Logging estructurado por niveles con rotación diaria de archivos.
- **Multer:** Carga y validación de archivos (documentos de usuario y comprobantes) con límites de tamaño y tipo.
- **Swagger / OpenAPI 3.0:** Documentación interactiva disponible en `/api/docs`.
- **Docker & Docker Compose:** Contenedorización multi-stage y orquestación con healthchecks.
- **Mocha, Chai & Supertest:** Pruebas funcionales y de integración automatizadas.

## Arquitectura (3 Capas + DTOs + Repository)

- **Routes (`src/routes/`):** Definen los endpoints, middlewares de autenticación/autorización, upload y documentación JSDoc.
- **Controllers (`src/controllers/`):** Reciben `req`/`res`, delegan en servicios y devuelven respuestas JSON consistentes.
- **Services (`src/services/`):** Contienen las reglas de negocio, validaciones de dominio y disparo de errores personalizados (`CustomError`).
- **Repositories & Models (`src/repositories/`, `src/models/`):** Encapsulan el acceso a MongoDB con Mongoose y protegen el dominio ante cambios de persistencia.
- **DTOs (`src/dtos/`):** Formatean y filtran datos de salida para evitar exponer información sensible.

## Variables de Entorno

Copiá `.env.example` a `.env` y completá los valores antes de ejecutar:

- `PORT`: Puerto del servidor (por defecto `8080`).
- `NODE_ENV`: Entorno de ejecución (`development`, `test` o `production`).
- `MONGODB_URI`: Cadena de conexión a MongoDB.
- `MONGO_URI_TEST`: Cadena de conexión a la base de datos de pruebas (opcional; cae en `MONGODB_URI` o localhost de test).
- `JWT_SECRET`: Clave secreta para firmar tokens JWT.
- `JWT_EXPIRES_IN`: Tiempo de expiración del token (ej. `24h`).
- `REDIS_URL` / `REDIS_HOST` / `REDIS_PORT`: Configuración de conexión a Redis.
- `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`, `MAIL_FROM`: Configuración SMTP para notificaciones por correo.

## Mocking, Seeding y Manejo de Errores

- **Datos simulados en memoria:** `GET /api/mocks/users?qty=10` y `GET /api/mocks/products?qty=20` generan registros ficticios con Faker respetando constantes y modelos sin persistir en MongoDB.
- **Carga controlada en MongoDB:** `POST /api/mocks/seed?entity=users&qty=10` (o `entity=products`) inserta registros de prueba en la colección correspondiente.
- **Estructura uniforme de errores:** Todos los errores pasan por el middleware centralizado y responden en JSON con `{ "status": "error", "error": "...", "message": "..." }`. Al enviar cantidades inválidas, cero o negativas (por ejemplo `GET /api/mocks/users?qty=-5` o `qty=abc`) o entidades no soportadas, se devuelve `400` con el error de dominio correspondiente.

## Instalación y Ejecución Local

1. Instalar dependencias:

```bash
npm install
Crear .env a partir de .env.example y configurar las variables requeridas.

Iniciar en desarrollo o producción:

Bash
npm run dev
# o en producción:
npm start
Testing Automatizado
Para ejecutar la suite de pruebas funcionales contra la base de test:

Bash
npm test
Documentación Interactiva (Swagger) y Criterio en Producción
Con el servidor encendido, accedé a:

Swagger UI: http://localhost:8080/api/docs

Healthcheck: GET /api/health (devuelve estado, entorno, uptime y timestamp sin exponer datos sensibles).

Criterio de endpoints internos en producción: Cuando NODE_ENV=production, los endpoints internos de prueba (/api/mocks y /api/logger-test) quedan bloqueados con respuesta 403 mediante middleware; /api/docs queda disponible para consulta de contrato, mientras que las rutas operativas mantienen autenticación y autorización por roles.

Ejecución con Docker
Asegurate de tener el archivo .env configurado en la raíz (puerto por defecto 8080).

Construir y levantar los servicios (mongodb, redis y app):

Bash
docker compose up --build
Detener y limpiar contenedores:

Bash
docker compose down
Aclaraciones sobre Logs, Uploads y Archivos Excluidos
Archivos excluidos del repositorio: No se versionan node_modules/, .env, .git/, logs/, coverage/ ni archivos temporales (definidos en .gitignore y .dockerignore).

Logs (logs/): Winston registra eventos y errores por niveles y rota archivos diarios. La carpeta está excluida en .gitignore y .dockerignore.

Uploads (src/public/uploads/): Almacena archivos cargados vía Multer (documents y receipts). Los archivos de pruebas locales o temporales no deben versionarse y la carpeta debe mantenerse limpia antes de entregar.

Endpoints Principales
Health: GET /api/health

Sesiones: POST /api/sessions/register, POST /api/sessions/login, GET /api/sessions/current, POST /api/sessions/logout

Usuarios: GET /api/users, GET /api/users/:id, POST /api/users, POST /api/users/:uid/documents

Productos: GET /api/products, GET /api/products/expiring, POST /api/products, GET /api/products/:pid, PUT /api/products/:pid, DELETE /api/products/:pid

Eventos: GET /api/events, GET /api/events/:id, POST /api/events, PUT /api/events/:id, PATCH /api/events/:id/status

Tickets: POST /api/events/:eid/tickets, GET /api/tickets/my-tickets, GET /api/events/:eid/tickets, PATCH /api/tickets/:tid/cancel, POST /api/tickets/:tid/receipt

Mocks y Utilidades: GET /api/mocks/users, GET /api/mocks/products, POST /api/mocks/seed, GET /api/logger-test

Autor: Isaac Carboni