import { Router } from "express";
import { authenticate } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/async-handler.js";

export function sessionRouter(controller) {
  const router = Router();
  router.post("/register", controller.register);
  router.post("/login", controller.login);
  router.get("/current", authenticate, asyncHandler(controller.current));
  router.post("/logout", authenticate, asyncHandler(controller.logout));
  return router;
}
