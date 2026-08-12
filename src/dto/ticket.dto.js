import { eventDTO } from "./event.dto.js";
import { userDTO } from "./user.dto.js";

export function ticketDTO(ticket) {
  return { id: String(ticket._id || ticket.id), event: ticket.event && typeof ticket.event === "object" ? eventDTO(ticket.event) : String(ticket.event), user: ticket.user && typeof ticket.user === "object" ? userDTO(ticket.user) : String(ticket.user), status: ticket.status, quantity: ticket.quantity, reservationCode: ticket.reservationCode, createdAt: ticket.createdAt, cancelledAt: ticket.cancelledAt || null };
}
