import { TicketModel } from "../models/ticket.model.js";
import mongoose from "mongoose";

export class TicketDAO {
  create(data) { return TicketModel.create(data); }
  findById(id) { return TicketModel.findById(id).lean(); }
  findActive(user, event) { return TicketModel.findOne({ user, event, status: "active" }).lean(); }
  async occupiedSeats(event) {
    const eventId = new mongoose.Types.ObjectId(event);
    const [result] = await TicketModel.aggregate([{ $match: { event: eventId, status: "active" } }, { $group: { _id: null, total: { $sum: "$quantity" } } }]);
    return result?.total || 0;
  }
  listByUser(user) { return TicketModel.find({ user }).populate("event", "title category date location price status").sort({ createdAt: -1 }).lean(); }
  listByEvent(event) { return TicketModel.find({ event }).populate("user", "first_name last_name email role").sort({ createdAt: -1 }).lean(); }
  cancel(id, cancelledAt) { return TicketModel.findByIdAndUpdate(id, { status: "cancelled", cancelledAt }, { new: true }).lean(); }
}
