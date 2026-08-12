import bcrypt from "bcrypt";
import { AppError } from "../utils/app-error.js";

export class SessionService {
  constructor(userRepository) { this.users = userRepository; }
  async register(input) {
    const { first_name, last_name, email, password } = input;
    if (!first_name || !last_name || !email || !password) throw new AppError(400, "Todos los campos son obligatorios");
    if (password.length < 8) throw new AppError(400, "La contraseña debe tener al menos 8 caracteres");
    if (await this.users.findByEmail(email)) throw new AppError(409, "El email ya está registrado");
    return this.users.create({ first_name, last_name, email: email.toLowerCase(), password: await bcrypt.hash(password, 10), role: "user" });
  }
  async login(email, password) {
    const user = await this.users.findByEmail(email.toLowerCase(), true);
    if (!user || !(await bcrypt.compare(password, user.password))) throw new AppError(401, "Credenciales inválidas");
    const { password: ignored, ...safeUser } = user;
    return safeUser;
  }
  async current(id) {
    const user = await this.users.findById(id);
    if (!user) throw new AppError(401, "Sesión inválida");
    return user;
  }
}
