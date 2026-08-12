import { EventModel } from "../models/event.model.js";

export class EventDAO {
  create(data) { return EventModel.create(data); }
  findById(id) { return EventModel.findById(id).populate("organizer", "first_name last_name email role").lean(); }
  async list(filter, { page, limit, sort }) {
    const [data, total] = await Promise.all([
      EventModel.find(filter).populate("organizer", "first_name last_name email role").sort(sort).skip((page - 1) * limit).limit(limit).lean(),
      EventModel.countDocuments(filter)
    ]);
    return { data, total };
  }
  update(id, data) { return EventModel.findByIdAndUpdate(id, data, { new: true, runValidators: true }).populate("organizer", "first_name last_name email role").lean(); }
}
