import passport from "passport";
import jwt from "jsonwebtoken";
import { userDTO } from "../dto/user.dto.js";

const passportAction = (strategy, handler) => (req, res, next) => passport.authenticate(strategy, { session: false }, (error, user) => {
  if (error) return next(error);
  if (!user) return res.status(401).json({ status: "error", message: "No autorizado" });
  return handler(req, res, user);
})(req, res, next);

export class SessionController {
  constructor(config) { this.config = config; }
  register = passportAction("register", (_req, res, user) => res.status(201).json({ status: "success", payload: userDTO(user) }));
  login = passportAction("login", (_req, res, user) => {
    const safe = userDTO(user);
    const token = jwt.sign({ sub: safe.id, email: safe.email, role: safe.role }, this.config.jwtSecret, { expiresIn: this.config.jwtExpiresIn });
    return res.cookie("eventhub_token", token, { httpOnly: true, sameSite: "strict", secure: this.config.nodeEnv === "production", maxAge: 24 * 60 * 60 * 1000 }).json({ status: "success", payload: safe });
  });
  current = (req, res) => res.json({ status: "success", payload: userDTO(req.user) });
  logout = (_req, res) => res.clearCookie("eventhub_token", { httpOnly: true, sameSite: "strict", secure: this.config.nodeEnv === "production" }).json({ status: "success", message: "Sesión cerrada" });
}
