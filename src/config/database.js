import mongoose from "mongoose";

export async function connectDatabase(mongoUrl) {
  mongoose.set("strictQuery", true);
  await mongoose.connect(mongoUrl);
  return mongoose.connection;
}
