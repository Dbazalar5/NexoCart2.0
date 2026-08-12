export function getConfig() {
  return {
    port: Number(process.env.PORT) || 8080,
    mongoUrl: process.env.MONGO_URL || "mongodb://127.0.0.1:27017/eventhub",
    jwtSecret: process.env.JWT_SECRET || "development-only-secret-change-me",
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1h",
    nodeEnv: process.env.NODE_ENV || "development",
    mail: {
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PORT) || 587,
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
      from: process.env.MAIL_FROM || "EventHub <no-reply@eventhub.local>"
    }
  };
}
