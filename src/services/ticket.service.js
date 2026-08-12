import { AppError } from "../utils/app-error.js";
import { createReservationCode } from "../utils/reservation-code.js";

export class TicketService {
  constructor(ticketRepository, eventService, mailer) { this.tickets = ticketRepository; this.events = eventService; this.mailer = mailer; }
  async create(eventId, quantity, user) {
    quantity = Number(quantity || 1);
    if (!Number.isInteger(quantity) || quantity < 1) throw new AppError(400, "quantity debe ser un entero mayor que 0");
    const event = await this.events.getById(eventId);
    if (event.status !== "published") throw new AppError(409, "El evento no está publicado");
    if (await this.tickets.findActive(user.id || user._id, eventId)) throw new AppError(409, "Ya tenés una inscripción activa a este evento");
    const occupied = await this.tickets.occupiedSeats(eventId);
    if (occupied + quantity > event.capacity) throw new AppError(409, "No hay cupo suficiente para esta inscripción");
    let ticket;
    try { ticket = await this.tickets.create({ user: user.id || user._id, event: eventId, quantity, status: "active", reservationCode: createReservationCode() }); }
    catch (error) { if (error.code === 11000) throw new AppError(409, "Ya tenés una inscripción activa a este evento"); throw error; }
    await this.mailer.sendTicketConfirmation({ to: user.email, firstName: user.first_name, event, ticket });
    return ticket;
  }
  listMine(user) { return this.tickets.listByUser(user.id || user._id); }
  async listForEvent(eventId, user) {
    const event = await this.events.getById(eventId);
    const owner = event.organizer?._id || event.organizer?.id || event.organizer;
    if (user.role !== "admin" && String(owner) !== String(user.id || user._id)) throw new AppError(403, "No tenés permiso para ver las inscripciones");
    return this.tickets.listByEvent(eventId);
  }
  async cancel(ticketId, user) {
    const ticket = await this.tickets.findById(ticketId);
    if (!ticket) throw new AppError(404, "Ticket no encontrado");
    if (ticket.status === "cancelled") throw new AppError(409, "El ticket ya está cancelado");
    if (user.role !== "admin" && String(ticket.user) !== String(user.id || user._id)) throw new AppError(403, "No tenés permiso para cancelar este ticket");
    return this.tickets.cancel(ticketId, new Date());
  }
}
