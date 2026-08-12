# EventHub API

API REST para una plataforma de eventos. Permite registrar usuarios, autenticar sesiones mediante JWT en cookies, administrar eventos según roles e inscribirse con control de cupos, cancelación lógica y confirmación por email.

## Tecnologías

- Node.js 20+, Express 5 y MongoDB/Mongoose
- Passport (`register`, `login`, `current`)
- JWT en cookie `httpOnly` y bcrypt
- Nodemailer para confirmaciones
- Arquitectura Router → Controller → Service → Repository → DAO → Model
- DTOs para evitar exponer datos sensibles
- Node Test Runner y Supertest

## Instalación

```bash
git clone https://github.com/Dbazalar5/NexoCart2.0.git
cd NexoCart2.0
npm install
cp .env.example .env
npm start
```

La API queda disponible en `http://localhost:8080`. Requiere una instancia MongoDB local o MongoDB Atlas configurada mediante `MONGO_URL`.

## Variables de entorno

| Variable | Descripción |
|---|---|
| `PORT` | Puerto HTTP, por defecto 8080 |
| `MONGO_URL` | Cadena de conexión a MongoDB |
| `JWT_SECRET` | Clave privada para firmar JWT |
| `JWT_EXPIRES_IN` | Vigencia del token, por ejemplo `1h` |
| `NODE_ENV` | `development`, `test` o `production` |
| `MAIL_HOST` | Servidor SMTP |
| `MAIL_PORT` | Puerto SMTP, normalmente 587 o 465 |
| `MAIL_USER` | Usuario SMTP |
| `MAIL_PASS` | Contraseña SMTP |
| `MAIL_FROM` | Remitente de los emails |

Nunca se debe subir `.env`. `.env.example` contiene solamente valores de referencia.

## Comandos

```bash
npm run dev          # desarrollo con recarga automática
npm start            # producción
npm test             # pruebas automatizadas
npm run seed:users   # crea organizer y admin de prueba
```

## Roles

- `user`: se registra públicamente, consulta eventos, crea y cancela sus tickets.
- `organizer`: crea eventos y administra únicamente los propios.
- `admin`: puede administrar cualquier evento y ticket.

El registro público siempre crea `user`; cualquier `role` recibido en el body es ignorado. Para desarrollo, `npm run seed:users` crea:

| Rol | Email | Contraseña |
|---|---|---|
| organizer | `organizer@eventhub.test` | `Organizer123!` |
| admin | `admin@eventhub.test` | `Admin123!` |

Estas credenciales son solo para desarrollo y deben cambiarse en un despliegue real.

## Autenticación

1. `POST /api/sessions/register` crea un usuario con contraseña hasheada.
2. `POST /api/sessions/login` valida credenciales y guarda `eventhub_token` en una cookie `httpOnly`.
3. El cliente conserva y envía automáticamente la cookie.
4. `GET /api/sessions/current` obtiene el usuario autenticado.
5. `POST /api/sessions/logout` elimina la cookie.

El JWT contiene únicamente `sub`, `email` y `role`. Las respuestas pasan por `userDTO` y nunca incluyen `password`.

## Endpoints

### Sesiones

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/sessions/register` | Público |
| POST | `/api/sessions/login` | Público |
| GET | `/api/sessions/current` | Autenticado |
| POST | `/api/sessions/logout` | Autenticado |

### Eventos

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/api/events` | Público |
| GET | `/api/events/:id` | Público |
| POST | `/api/events` | organizer/admin |
| PUT | `/api/events/:id` | dueño/admin |
| PATCH | `/api/events/:id/status` | dueño/admin |
| POST | `/api/events/:eid/tickets` | Autenticado |
| GET | `/api/events/:eid/tickets` | organizer dueño/admin |

Filtros del listado: `status`, `category`, `location`, `dateFrom`, `dateTo`, `page`, `limit`, `sortBy=date|price|createdAt`, `order=asc|desc`.

### Tickets

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/api/tickets/my-tickets` | Autenticado |
| PATCH | `/api/tickets/:tid/cancel` | dueño/admin |

## Ejemplos

Registro:

```bash
curl -i -X POST http://localhost:8080/api/sessions/register \
  -H 'Content-Type: application/json' \
  -d '{"first_name":"Ana","last_name":"Pérez","email":"ana@example.com","password":"Segura123!","role":"admin"}'
```

El usuario resultante tendrá rol `user`. Login conservando la cookie:

```bash
curl -i -c cookies.txt -X POST http://localhost:8080/api/sessions/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"ana@example.com","password":"Segura123!"}'
```

Crear evento como organizer:

```bash
curl -b organizer-cookies.txt -X POST http://localhost:8080/api/events \
  -H 'Content-Type: application/json' \
  -d '{"title":"Congreso Tech 2026","description":"Tecnología y comunidad","category":"tecnología","date":"2026-11-20T18:00:00.000Z","location":"Lima","capacity":100,"price":25,"status":"published"}'
```

Listado paginado:

```bash
curl 'http://localhost:8080/api/events?status=published&page=2&limit=5&sortBy=date&order=asc'
```

Inscripción:

```bash
curl -b cookies.txt -X POST http://localhost:8080/api/events/EVENT_ID/tickets \
  -H 'Content-Type: application/json' -d '{"quantity":1}'
```

## Flujo de inscripción

El service valida que el evento esté publicado, que no exista un ticket activo del mismo usuario y que la suma de tickets activos más la nueva cantidad no supere `capacity`. Al crear el ticket genera un código `EVT-XXXXXX` y envía el correo. Cancelar cambia el estado a `cancelled`; no elimina el documento y libera ese cupo para futuras inscripciones.

## Arquitectura

```text
src/
├── config/          # entorno, MongoDB, Passport y Nodemailer
├── controllers/     # coordinación request/response
├── dao/             # único lugar que importa modelos Mongoose
├── dto/             # respuestas seguras
├── middlewares/     # autenticación, autorización y errores
├── models/          # schemas User, Event y Ticket
├── repositories/    # abstracción de persistencia
├── routes/          # endpoints Express
├── services/        # reglas de negocio
└── utils/           # errores, async y códigos de reserva
```

Los controllers no importan modelos. Los services solo consumen repositories. Los modelos Mongoose solo se importan desde `dao/`.

## Pruebas

`npm test` ejecuta un flujo integral con repositorios en memoria: registro/login/current/logout, 401, 403 por rol, creación y propiedad de eventos, inscripción, email, duplicado, cupo, cancelación, privilegios de admin, DTOs sin password y listado paginado.

También se incluye `postman/EventHub.postman_collection.json` con las solicitudes principales y variables automáticas para IDs.
