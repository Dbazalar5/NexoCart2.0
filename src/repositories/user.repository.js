export class UserRepository {
  constructor(dao) { this.dao = dao; }
  create(data) { return this.dao.create(data); }
  findByEmail(email, withPassword) { return this.dao.findByEmail(email, withPassword); }
  findById(id) { return this.dao.findById(id); }
}
