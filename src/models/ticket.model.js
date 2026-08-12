import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true, index: true },
  status: { type: String, enum: ["active", "cancelled"], default: "active", index: true },
  quantity: { type: Number, required: true, min: 1 },
  reservationCode: { type: String, required: true, unique: true },
  cancelledAt: { type: Date, default: null }
}, { timestamps: { createdAt: true, updatedAt: false }, versionKey: false, collection: "tickets" });

ticketSchema.index({ user: 1, event: 1 }, { unique: true, partialFilterExpression: { status: "active" } });
export const TicketModel = mongoose.model("Ticket", ticketSchema);
