import { UserModel } from "../models/user.model.js";

export class UserDAO {
  create(data) { return UserModel.create(data); }
  findByEmail(email, withPassword = false) { return UserModel.findOne({ email }).select(withPassword ? "+password" : "-password").lean(); }
  findById(id) { return UserModel.findById(id).select("-password").lean(); }
}
