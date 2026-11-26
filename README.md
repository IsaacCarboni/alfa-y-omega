# Alfa y Omega - Sistema de Gestión de Stock e Inventario

API RESTful backend desarrollada en Node.js y Express para la administración modular de inventario comercial, control de stock por lotes, fechas de caducidad y trazabilidad de productos.

## Tecnologías Utilizadas

- **Node.js & Express.js:** Entorno de ejecución en el servidor (ES Modules) y framework HTTP.
- **Redis:** In-Memory Data Store para caché de lecturas, optimizando los tiempos de respuesta.
- **MongoDB Atlas & Mongoose:** Persistencia NoSQL con modelado mediante Schemas estrictos e índices compuestos.
- **Winston & Winston Daily Rotate File:** Sistema de logging profesional estructurado por niveles y persistencia con rotación de archivos.
- **Docker & Docker Compose:** Orquestación de contenedores en entorno aislado.
- **Swagger / OpenAPI 3.0:** Documentación interactiva de la API integrada mediante JSDoc.
- **Passport.js & JWT:** Autenticación centralizada y segura.
- **Multer:** Middleware para procesamiento y carga de imágenes de productos sanitizadas.
- **Nodemailer:** Servicio transaccional para envío de notificaciones.
- **Bcrypt:** Hashing criptográfico para protección de contraseñas.
- **Dotenv:** Manejo y validación centralizada de variables de entorno al arranque.
- **Mocha, Chai & Supertest:** Suite completa de pruebas funcionales y de integración automatizadas.

## Justificación de Arquitectura (Service vs Repository)

En cumplimiento con los requerimientos de arquitectura en 3 capas del proyecto:

- **Capa de Servicio (`src/services/`):** Concentra la lógica de negocio pura del dominio. Se encarga de procesar las reglas (cálculo de vencimientos de stock, validaciones de inventario, filtros de permisos) sin conocer detalles técnicos de la base de datos ni depender de Mongoose.
- **Capa de Repositorio (`src/repositories/`):** Abstrae la persistencia y acceso a datos. Es la única capa con conocimiento de Mongoose y MongoDB Atlas.

## Estructura del Proyecto

El proyecto sigue el patrón de arquitectura desacoplada y el principio de responsabilidad única (SRP):

- `src/config/`: Configuración y validación del entorno (`env.config.js`, `db.config.js`, `redis.config.js`, `swagger.js`, `passport.config.js`).
- `src/controllers/`: Manejo de peticiones HTTP, parseo de parámetros/queries y respuestas sanitizadas.
- `src/services/`: Lógica de negocio pura y control de alertas de stock/vencimientos.
- `src/repositories/`: Capa de abstracción de datos para desacoplar Mongoose/MongoDB.
- `src/dtos/`: Data Transfer Objects para filtrar y proteger datos sensibles.
- `src/models/`: Esquemas Mongoose (`user.model.js`, `product.model.js`, etc.).
- `src/middlewares/`: Autenticación JWT, control de accesos por roles (RBAC), manejo centralizado de errores y caché con Redis.
- `src/routes/`: Definición de enrutadores (`session.routes.js`, `products.routes.js`, `mock.routes.js`, `logger.routes.js`, etc.).
- `src/utils/`: Helpers de hashing, firma de JWTs, cargador de archivos (`uploader`) y logger centralizado con Winston (`logger.js`).
- `test/`: Suite robusta de pruebas funcionales (Mocha, Chai, Supertest).

## Sistema de Logging, Monitoreo y Caché

- **Logging profesional:** El proyecto implementa un logger centralizado utilizando Winston, clasificado por niveles de importancia (`fatal`, `error`, `warning`, `info`, `http`, `debug`). Los errores críticos se almacenan automáticamente en la carpeta `logs/` mediante `winston-daily-rotate-file`.
- **Endpoint de prueba:** `GET /api/logger-test` (valida la emisión de logs en todos los niveles según el entorno).
- **Caché con Redis:** Las consultas frecuentes de lectura se almacenan en caché en Redis para acelerar los tiempos de respuesta. Las mutaciones (`POST`, `PUT`, `DELETE`) invalidan automáticamente la caché para garantizar la consistencia de los datos.

## Reglas de Negocio Principales

- **Gestión de Stock y Trazabilidad:** Monitoreo de productos, volumen en kilos/unidades y control de fechas de vencimiento con alertas programadas.
- **Control Dinámico de Inventario:** Actualización automática de existencias tras cada operación comercial.
- **Borrado Lógico:** Las bajas de productos preservan la integridad referencial y el registro histórico.

## Endpoints Principales

### Autenticación (`/api/sessions`)

- `POST /api/sessions/register` — Registro de usuarios.
- `POST /api/sessions/login` — Autenticación y generación de sesión / token JWT.
- `GET /api/sessions/current` — Perfil de sesión activa mediante DTO.

### Inventario y Productos (`/api/products`)

- `GET /api/products` — Catálogo completo de productos y cortes con filtros y paginación.
- `GET /api/products/expiring` — Reporte de productos próximos a vencer.
- `POST /api/products` — Registro de nuevos productos con imagen vía Multer.
- `GET /api/products/{pid}` — Detalle de un producto por ID.
- `PUT /api/products/{pid}` — Actualización de precios o stock.
- `DELETE /api/products/{pid}` — Baja de producto del inventario.

### Mocking y Datos de Prueba (`/api/mocks`)

- `GET /api/mocks/users` — Generación de usuarios de prueba en memoria (Faker).
- `GET /api/mocks/products` — Generación de productos de prueba en memoria (Faker).
- `POST /api/mocks/seed` — Carga masiva (seeding) de registros en MongoDB.

## Documentación Interactiva (Swagger)

Accedé a la documentación interactiva OpenAPI 3.0 con el servidor iniciado:

http://localhost:8080/api/docs

## Testing Automatizado

El proyecto cuenta con una suite completa de pruebas funcionales automatizadas utilizando Mocha, Chai y Supertest para garantizar la estabilidad de los módulos (Productos, Eventos, Sesiones y Tickets).

Para ejecutar los tests localmente:

```bash
npm test
Ejecución con Docker
Crear el archivo .env en la raíz basándose en .env.example.

Desplegar los servicios:

Bash
docker compose up --build
Detener los contenedores:

Bash
docker compose down
Autor: Isaac Carboni