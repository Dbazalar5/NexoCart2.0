import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true, index: true },
  date: { type: Date, required: true, index: true },
  location: { type: String, required: true, trim: true, index: true },
  capacity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ["draft", "published", "cancelled", "finished"], default: "draft", index: true },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true }
}, { timestamps: true, versionKey: false, collection: "events" });

export const EventModel = mongoose.model("Event", eventSchema);
