import { Router } from "express";
import { authenticate, authorize } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/async-handler.js";

export function eventRouter(eventController, ticketController) {
  const router = Router();
  router.get("/", asyncHandler(eventController.list));
  router.get("/:id", asyncHandler(eventController.getOne));
  router.post("/", authenticate, authorize("organizer", "admin"), asyncHandler(eventController.create));
  router.put("/:id", authenticate, authorize("organizer", "admin"), asyncHandler(eventController.update));
  router.patch("/:id/status", authenticate, authorize("organizer", "admin"), asyncHandler(eventController.changeStatus));
  router.post("/:eid/tickets", authenticate, asyncHandler(ticketController.create));
  router.get("/:eid/tickets", authenticate, authorize("organizer", "admin"), asyncHandler(ticketController.byEvent));
  return router;
}
