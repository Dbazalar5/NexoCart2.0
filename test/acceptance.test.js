import test from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcrypt";
import request from "supertest";
import { createApp } from "../src/app.js";

class MemoryUsers {
  constructor() { this.items = []; this.counter = 0; }
  async create(data) { const item = { _id: `u${++this.counter}`, ...data }; this.items.push(item); return { ...item }; }
  async findByEmail(email, withPassword = false) { const found = this.items.find((x) => x.email === email); if (!found) return null; const copy = { ...found }; if (!withPassword) delete copy.password; return copy; }
  async findById(id) { const found = this.items.find((x) => x._id === id); if (!found) return null; const copy = { ...found }; delete copy.password; return copy; }
}

class MemoryEvents {
  constructor() { this.items = []; this.counter = 0; }
  async create(data) { const item = { _id: `e${++this.counter}`, status: "draft", ...data, createdAt: new Date() }; this.items.push(item); return { ...item }; }
  async findById(id) { return this.items.find((x) => x._id === id) || null; }
  async update(id, data) { const item = this.items.find((x) => x._id === id); if (!item) return null; Object.assign(item, data); return { ...item }; }
  async list(filter, { page, limit, sort }) {
    let data = this.items.filter((event) => Object.entries(filter).every(([key, value]) => {
      if (key === "date") return (!value.$gte || new Date(event.date) >= value.$gte) && (!value.$lte || new Date(event.date) <= value.$lte);
      return event[key] === value;
    }));
    const [field, direction] = Object.entries(sort)[0];
    data.sort((a, b) => (a[field] > b[field] ? direction : a[field] < b[field] ? -direction : 0));
    return { data: data.slice((page - 1) * limit, page * limit).map((x) => ({ ...x })), total: data.length };
  }
}

class MemoryTickets {
  constructor(events, users) { this.items = []; this.counter = 0; this.events = events; this.users = users; }
  async create(data) { const item = { _id: `t${++this.counter}`, createdAt: new Date(), cancelledAt: null, ...data }; this.items.push(item); return { ...item }; }
  async findById(id) { return this.items.find((x) => x._id === id) || null; }
  async findActive(user, event) { return this.items.find((x) => x.user === user && x.event === event && x.status === "active") || null; }
  async occupiedSeats(event) { return this.items.filter((x) => x.event === event && x.status === "active").reduce((sum, x) => sum + x.quantity, 0); }
  async listByUser(user) { return this.items.filter((x) => x.user === user).map((x) => ({ ...x, event: { ...this.events.items.find((e) => e._id === x.event) } })); }
  async listByEvent(event) { return this.items.filter((x) => x.event === event).map((x) => ({ ...x, user: { ...this.users.items.find((u) => u._id === x.user), password: undefined } })); }
  async cancel(id, at) { const item = this.items.find((x) => x._id === id); item.status = "cancelled"; item.cancelledAt = at; return { ...item }; }
}

const config = { port: 8080, jwtSecret: "test-secret-with-enough-length", jwtExpiresIn: "1h", nodeEnv: "test", mail: { from: "test@eventhub.local" } };
const users = new MemoryUsers();
const events = new MemoryEvents();
const tickets = new MemoryTickets(events, users);
const sentEmails = [];
const mailer = { async sendTicketConfirmation(message) { sentEmails.push(message); return { messageId: "test-email" }; } };

await users.create({ first_name: "Oriana", last_name: "Uno", email: "org1@test.com", password: await bcrypt.hash("Organizer123!", 4), role: "organizer" });
await users.create({ first_name: "Oscar", last_name: "Dos", email: "org2@test.com", password: await bcrypt.hash("Organizer123!", 4), role: "organizer" });
await users.create({ first_name: "Ada", last_name: "Admin", email: "admin@test.com", password: await bcrypt.hash("Admin123!", 4), role: "admin" });

const app = createApp({ config, userRepository: users, eventRepository: events, ticketRepository: tickets, mailer });
const userAgent = request.agent(app);
const organizerAgent = request.agent(app);
const organizer2Agent = request.agent(app);
const adminAgent = request.agent(app);
const future = (days) => new Date(Date.now() + days * 86400000).toISOString();
let mainEventId, activeTicketId, foreignEventId;

test("1. registro público ignora role, login crea cookie y current no expone password", async () => {
  const registration = await userAgent.post("/api/sessions/register").send({ first_name: "Ana", last_name: "User", email: "ana@test.com", password: "Segura123!", role: "admin" });
  assert.equal(registration.status, 201);
  assert.equal(registration.body.payload.role, "user");
  assert.equal("password" in registration.body.payload, false);
  const login = await userAgent.post("/api/sessions/login").send({ email: "ana@test.com", password: "Segura123!" });
  assert.equal(login.status, 200);
  assert.match(login.headers["set-cookie"][0], /eventhub_token=.*HttpOnly/);
  assert.equal(JSON.stringify(login.body).includes("password"), false);
  const current = await userAgent.get("/api/sessions/current");
  assert.equal(current.status, 200);
  assert.equal(current.body.payload.email, "ana@test.com");
  assert.equal(JSON.stringify(current.body).includes("password"), false);
});

test("2. user no puede crear eventos: 403", async () => {
  const response = await userAgent.post("/api/events").send({ title: "Prohibido" });
  assert.equal(response.status, 403);
});

test("3. organizer crea evento publicado y user se inscribe con email", async () => {
  assert.equal((await organizerAgent.post("/api/sessions/login").send({ email: "org1@test.com", password: "Organizer123!" })).status, 200);
  const created = await organizerAgent.post("/api/events").send({ title: "Congreso Tech 2026", description: "Tecnología y comunidad", category: "tech", date: future(30), location: "Lima", capacity: 2, price: 25, status: "published" });
  assert.equal(created.status, 201); mainEventId = created.body.payload.id;
  const enrolled = await userAgent.post(`/api/events/${mainEventId}/tickets`).send({ quantity: 1 });
  assert.equal(enrolled.status, 201); activeTicketId = enrolled.body.payload.id;
  assert.match(enrolled.body.payload.reservationCode, /^EVT-/);
  assert.equal(sentEmails.length, 1);
  assert.equal(await tickets.occupiedSeats(mainEventId), 1);
  assert.equal(JSON.stringify(enrolled.body).includes("password"), false);
});

test("4. inscripción activa duplicada devuelve 409", async () => {
  const response = await userAgent.post(`/api/events/${mainEventId}/tickets`).send({ quantity: 1 });
  assert.equal(response.status, 409);
  assert.match(response.body.message, /inscripción activa/);
});

test("5. evento sin cupo devuelve 409 claro", async () => {
  const sold = await organizerAgent.post("/api/events").send({ title: "Cupo completo", description: "Sin lugares", category: "music", date: future(20), location: "Lima", capacity: 1, price: 0, status: "published" });
  await tickets.create({ user: "u3", event: sold.body.payload.id, quantity: 1, status: "active", reservationCode: "EVT-SOLD" });
  const response = await userAgent.post(`/api/events/${sold.body.payload.id}/tickets`).send({ quantity: 1 });
  assert.equal(response.status, 409);
  assert.match(response.body.message, /cupo suficiente/);
});

test("6. cancelar no elimina, libera cupo y permite una nueva inscripción", async () => {
  const cancelled = await userAgent.patch(`/api/tickets/${activeTicketId}/cancel`);
  assert.equal(cancelled.status, 200);
  assert.equal(cancelled.body.payload.status, "cancelled");
  assert.equal(await tickets.occupiedSeats(mainEventId), 0);
  const again = await userAgent.post(`/api/events/${mainEventId}/tickets`).send({ quantity: 2 });
  assert.equal(again.status, 201);
  assert.equal(await tickets.occupiedSeats(mainEventId), 2);
});

test("7. organizer no puede modificar evento ajeno", async () => {
  await organizer2Agent.post("/api/sessions/login").send({ email: "org2@test.com", password: "Organizer123!" });
  const created = await organizer2Agent.post("/api/events").send({ title: "Evento ajeno", description: "Propiedad de org2", category: "business", date: future(45), location: "Cusco", capacity: 20, price: 10, status: "draft" });
  foreignEventId = created.body.payload.id;
  const response = await organizerAgent.put(`/api/events/${foreignEventId}`).send({ title: "Intento" });
  assert.equal(response.status, 403);
});

test("8. admin modifica evento de otro organizador", async () => {
  await adminAgent.post("/api/sessions/login").send({ email: "admin@test.com", password: "Admin123!" });
  const response = await adminAgent.put(`/api/events/${foreignEventId}`).send({ title: "Actualizado por admin" });
  assert.equal(response.status, 200);
  assert.equal(response.body.payload.title, "Actualizado por admin");
});

test("9. respuestas de tickets con populate tampoco contienen password", async () => {
  const mine = await userAgent.get("/api/tickets/my-tickets");
  assert.equal(mine.status, 200);
  assert.equal(JSON.stringify(mine.body).includes("password"), false);
  const eventTickets = await organizerAgent.get(`/api/events/${mainEventId}/tickets`);
  assert.equal(eventTickets.status, 200);
  assert.equal(JSON.stringify(eventTickets.body).includes("password"), false);
});

test("10. listado filtrado y paginado devuelve la estructura requerida", async () => {
  for (let index = 0; index < 8; index++) await events.create({ title: `Publicado ${index}`, description: "Evento", category: "tech", date: future(60 + index), location: "Lima", capacity: 10, price: index, status: "published", organizer: "u1" });
  const response = await request(app).get("/api/events?status=published&page=2&limit=5");
  assert.equal(response.status, 200);
  assert.equal(response.body.page, 2);
  assert.equal(response.body.limit, 5);
  assert.ok(response.body.total >= 9);
  assert.equal(response.body.totalPages, Math.ceil(response.body.total / 5));
  assert.ok(Array.isArray(response.body.data));
});

test("11. logout invalida la cookie del cliente y current devuelve 401", async () => {
  assert.equal((await userAgent.post("/api/sessions/logout")).status, 200);
  assert.equal((await userAgent.get("/api/sessions/current")).status, 401);
});

test("12. validaciones rechazan fecha pasada, capacity 0 y precio negativo", async () => {
  const invalid = await organizerAgent.post("/api/events").send({ title: "Inválido", description: "No válido", category: "test", date: new Date(Date.now() - 1000).toISOString(), location: "Lima", capacity: 0, price: -1 });
  assert.equal(invalid.status, 400);
});
