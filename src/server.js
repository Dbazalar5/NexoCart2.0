import "dotenv/config";
import { createApp } from "./app.js";
import { getConfig } from "./config/env.js";
import { connectDatabase } from "./config/database.js";

const config = getConfig();
try {
  await connectDatabase(config.mongoUrl);
  createApp({ config }).listen(config.port, () => process.stdout.write(`EventHub API disponible en http://localhost:${config.port}\n`));
} catch (error) {
  process.stderr.write(`No se pudo iniciar EventHub: ${error.message}\n`);
  process.exit(1);
}
