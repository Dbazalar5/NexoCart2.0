export class TicketRepository {
  constructor(dao) { this.dao = dao; }
  create(data) { return this.dao.create(data); }
  findById(id) { return this.dao.findById(id); }
  findActive(user, event) { return this.dao.findActive(user, event); }
  occupiedSeats(event) { return this.dao.occupiedSeats(event); }
  listByUser(user) { return this.dao.listByUser(user); }
  listByEvent(event) { return this.dao.listByEvent(event); }
  cancel(id, at) { return this.dao.cancel(id, at); }
}
