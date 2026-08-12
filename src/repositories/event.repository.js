export class EventRepository {
  constructor(dao) { this.dao = dao; }
  create(data) { return this.dao.create(data); }
  findById(id) { return this.dao.findById(id); }
  list(filter, options) { return this.dao.list(filter, options); }
  update(id, data) { return this.dao.update(id, data); }
}
