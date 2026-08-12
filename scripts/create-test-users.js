import "dotenv/config";
import bcrypt from "bcrypt";
import { connectDatabase } from "../src/config/database.js";
import { getConfig } from "../src/config/env.js";
import { UserDAO } from "../src/dao/user.dao.js";

const config = getConfig();
await connectDatabase(config.mongoUrl);
const dao = new UserDAO();
for (const user of [
  { first_name: "Olivia", last_name: "Organizer", email: "organizer@eventhub.test", password: "Organizer123!", role: "organizer" },
  { first_name: "Ada", last_name: "Admin", email: "admin@eventhub.test", password: "Admin123!", role: "admin" }
]) {
  if (!(await dao.findByEmail(user.email))) await dao.create({ ...user, password: await bcrypt.hash(user.password, 10) });
}
process.stdout.write("Usuarios organizer y admin creados.\n");
process.exit(0);
