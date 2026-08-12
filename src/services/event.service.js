import { AppError } from "../utils/app-error.js";

const allowedStatuses = ["draft", "published", "cancelled", "finished"];
export class EventService {
  constructor(eventRepository) { this.events = eventRepository; }
  async create(input, user) {
    validateEvent(input, true);
    return this.events.create({ ...input, organizer: user.id || user._id });
  }
  async getById(id) {
    const event = await this.events.findById(id);
    if (!event) throw new AppError(404, "Evento no encontrado");
    return event;
  }
  async list(query) {
    const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 10));
    const filter = {};
    for (const key of ["status", "category", "location"]) if (query[key]) filter[key] = query[key];
    if (query.dateFrom || query.dateTo) filter.date = { ...(query.dateFrom ? { $gte: new Date(query.dateFrom) } : {}), ...(query.dateTo ? { $lte: new Date(query.dateTo) } : {}) };
    const allowedSort = ["date", "price", "createdAt"];
    const sortField = allowedSort.includes(query.sortBy) ? query.sortBy : "date";
    const sort = { [sortField]: query.order === "desc" ? -1 : 1 };
    const { data, total } = await this.events.list(filter, { page, limit, sort });
    return { data, page, limit, total, totalPages: Math.ceil(total / limit) };
  }
  async update(id, input, user) {
    const event = await this.getById(id);
    assertOwnerOrAdmin(event, user);
    if (event.status === "cancelled") throw new AppError(409, "No se puede modificar un evento cancelado");
    validateEvent(input, false);
    const { organizer, _id, id: ignoredId, status, ...safe } = input;
    return this.events.update(id, safe);
  }
  async changeStatus(id, status, user) {
    if (!allowedStatuses.includes(status)) throw new AppError(400, "Estado inválido");
    const event = await this.getById(id);
    assertOwnerOrAdmin(event, user);
    if (event.status === "cancelled") throw new AppError(409, "Un evento cancelado no puede cambiar de estado");
    if (status === "published" && new Date(event.date) <= new Date()) throw new AppError(400, "No se puede publicar un evento con fecha pasada");
    return this.events.update(id, { status });
  }
}

function validateEvent(data, required) {
  const fields = ["title", "description", "category", "date", "location", "capacity", "price"];
  if (required && fields.some((field) => data[field] === undefined || data[field] === "")) throw new AppError(400, "Faltan campos obligatorios del evento");
  if (data.date !== undefined && new Date(data.date) <= new Date()) throw new AppError(400, "La fecha del evento no puede estar en el pasado");
  if (data.capacity !== undefined && (!Number.isInteger(Number(data.capacity)) || Number(data.capacity) <= 0)) throw new AppError(400, "capacity debe ser mayor que 0");
  if (data.price !== undefined && Number(data.price) < 0) throw new AppError(400, "price no puede ser negativo");
}
function assertOwnerOrAdmin(event, user) {
  const organizerId = event.organizer?._id || event.organizer?.id || event.organizer;
  if (user.role !== "admin" && String(organizerId) !== String(user.id || user._id)) throw new AppError(403, "No tenés permiso sobre este evento");
}
