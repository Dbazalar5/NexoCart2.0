import { Router } from "express";
import { authenticate } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/async-handler.js";

export function ticketRouter(controller) {
  const router = Router();
  router.get("/my-tickets", authenticate, asyncHandler(controller.mine));
  router.patch("/:tid/cancel", authenticate, asyncHandler(controller.cancel));
  return router;
}
