import { userDTO } from "./user.dto.js";

export function eventDTO(event) {
  return { id: String(event._id || event.id), title: event.title, description: event.description, category: event.category, date: event.date, location: event.location, capacity: event.capacity, price: event.price, status: event.status, organizer: event.organizer && typeof event.organizer === "object" ? userDTO(event.organizer) : event.organizer ? String(event.organizer) : null };
}
