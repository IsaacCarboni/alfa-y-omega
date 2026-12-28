# Alfa y Omega - API Backend

API RESTful desarrollada con **Node.js** y **Express** (ES Modules) bajo arquitectura en 3 capas (con patrón Repository y DTOs) para la gestión de inventario, productos, eventos, sesiones y tickets.

## Tecnologías utilizadas

- **Node.js & Express.js:** Entorno de ejecución y framework HTTP.
- **MongoDB & Mongoose:** Persistencia NoSQL con esquemas, validaciones e índices.
- **Redis:** Caché en memoria para acelerar lecturas y reducir carga sobre la base de datos.
- **Passport.js & JWT:** Autenticación mediante JWT (cookie `HTTP-Only` y cabecera `Bearer`) con control de acceso basado en roles (RBAC).
- **Winston & Winston Daily Rotate File:** Logging estructurado por niveles con rotación diaria de archivos.
- **Multer:** Carga y validación de archivos (documentos de usuario y comprobantes) con control de tamaño y tipo MIME.
- **Swagger / OpenAPI 3.0:** Documentación interactiva disponible en `/api/docs`.
- **Docker & Docker Compose:** Build multi-stage y orquestación de servicios con `healthcheck`.
- **Mocha, Chai & Supertest:** Pruebas funcionales y de integración automatizadas.

## Arquitectura (3 capas + Repository + DTOs)

- **Routes (`src/routes/`):** Definen los endpoints, middlewares de autenticación/autorización, carga de archivos y anotaciones JSDoc para OpenAPI.
- **Controllers (`src/controllers/`):** Reciben `req`/`res`, delegan en la capa de servicios y devuelven respuestas JSON consistentes.
- **Services (`src/services/`):** Encapsulan las reglas de negocio, validaciones de dominio y disparo de errores tipados (`CustomError`).
- **Repositories & Models (`src/repositories/`, `src/models/`):** Abstraen el acceso a MongoDB mediante Mongoose para aislar el dominio de cambios en la persistencia.
- **DTOs (`src/dtos/`):** Transforman y filtran las respuestas para evitar exponer campos sensibles.

## Variables de entorno

Copiá `.env.example` a `.env` y completá los valores antes de iniciar:

- `PORT`: Puerto HTTP del servidor (por defecto `8080`).
- `NODE_ENV`: Entorno de ejecución (`development`, `test` o `production`).
- `MONGODB_URI`: URI de conexión a MongoDB.
- `MONGO_URI_TEST`: URI de conexión para la base de pruebas (opcional; cae en `MONGODB_URI` o instancia local de test).
- `JWT_SECRET`: Secreto para firma y verificación de tokens JWT.
- `JWT_EXPIRES_IN`: Tiempo de expiración del token (por ejemplo, `24h`).
- `REDIS_URL` / `REDIS_HOST` / `REDIS_PORT`: Parámetros de conexión a Redis.
- `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`, `MAIL_FROM`: Configuración SMTP para notificaciones.

## Mocking, seeding y manejo de errores

- **Datos simulados en memoria:** `GET /api/mocks/users?qty=10`, `GET /api/mocks/products?qty=20`, `GET /api/mocks/events?qty=10` y `GET /api/mocks/tickets?qty=10` generan registros ficticios con Faker respetando modelos y constantes sin persistir en MongoDB.
- **Carga controlada en MongoDB:** `POST /api/mocks/seed?entity=users&qty=10` (acepta `users`, `products`, `events` y `tickets`, con tope `qty` de `1` a `100` y relaciones reales entre organizador, usuario y evento) inserta datos de prueba en la colección correspondiente.
- **Ejemplo de seeding (`POST /api/mocks/seed?entity=products&qty=2`):**

  ```json
  {
    "status": "success",
    "message": "Seeding completado exitosamente en la colección [products]",
    "success": true,
    "inserted": 2,
    "collection": "products"
  }
Contrato uniforme de errores: El middleware centralizado normaliza las respuestas en formato { "status": "error", "error": "...", "message": "..." }. Cantidades inválidas, cero, negativas, fuera de tope (> 100) o entidades no soportadas devuelven 400 con el error de dominio correspondiente.

Instalación y ejecución local
Instalar dependencias:

Bash
npm install
Crear .env a partir de .env.example y completar las variables requeridas.

Iniciar el servidor:

Bash
npm run dev
# Producción:
npm start
Testing automatizado
Ejecutar la suite de pruebas funcionales contra el entorno de test:

Bash
npm test
Documentación interactiva y criterios en producción
Con el servicio en ejecución:

Swagger UI: http://localhost:8080/api/docs

Healthcheck: GET /api/health (informa estado, entorno, uptime, timestamp y estado de dependencias sin exponer datos sensibles).

Endpoints internos en producción: Cuando NODE_ENV=production, las rutas /api/mocks y /api/logger-test quedan bloqueadas con 403 mediante middleware; /api/docs permanece accesible para consulta de contrato, y las rutas operativas mantienen autenticación y RBAC.

Ejecución con Docker
Verificá que .env esté configurado en la raíz (puerto por defecto 8080):

Bash
# Construir y levantar mongodb, redis y app
docker compose up -d --build

# Ver estado de los contenedores
docker compose ps

# Detener y limpiar contenedores
docker compose down
Logs, uploads y archivos excluidos
Exclusiones del repositorio: No se versionan node_modules/, .env, .git/, logs/, coverage/ ni artefactos temporales (según .gitignore y .dockerignore).

Logs (logs/): Winston registra eventos y errores por nivel con rotación diaria; se mantiene fuera del control de versiones.

Uploads (src/public/uploads/): Almacena archivos gestionados por Multer (documents y receipts). Antes de cada entrega debe mantenerse libre de archivos residuales de prueba.

Frontend (Dashboard)
Incluye un panel en React + Vite (http://localhost:5173) conectado mediante cookies HTTP-Only para iniciar sesión, consultar el inventario y cargar cortes/lotes.

Endpoints principales
Health: GET /api/health

Sesiones: POST /api/sessions/register, POST /api/sessions/login, GET /api/sessions/current, POST /api/sessions/logout

Usuarios: GET /api/users, GET /api/users/:id, POST /api/users, POST /api/users/:uid/documents

Productos: GET /api/products, GET /api/products/expiring, POST /api/products, GET /api/products/:pid, PUT /api/products/:pid, DELETE /api/products/:pid

Eventos: GET /api/events, GET /api/events/:id, POST /api/events, PUT /api/events/:id, PATCH /api/events/:id/status

Tickets: POST /api/events/:eid/tickets, GET /api/tickets/my-tickets, GET /api/events/:eid/tickets, PATCH /api/tickets/:tid/cancel, POST /api/tickets/:tid/receipt

Mocks y utilidades: GET /api/mocks/users, GET /api/mocks/products, GET /api/mocks/events, GET /api/mocks/tickets, POST /api/mocks/seed, GET /api/logger-test

Autor
Isaac Carboni