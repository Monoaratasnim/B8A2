import { Router } from "express";
import {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} from "./event.controller";
import {
  createEventSchema,
  updateEventSchema,
  eventIdSchema,
  eventSearchSchema,
} from "./event.validation";
import {
  authenticate,
  authorizeRoles,
} from "../../middleware/auth.middleware";
import { validateRequest } from "../../middleware/validation.middleware";

const router = Router();

router.post(
  "/",
  authenticate,
  authorizeRoles("organizer"),
  validateRequest(createEventSchema),
  createEvent
);

router.get(
  "/",
  validateRequest(eventSearchSchema, "query"),
  getAllEvents
);

router.get(
  "/:id",
  validateRequest(eventIdSchema, "params"),
  getEventById
);

router.patch(
  "/:id",
  authenticate,
  authorizeRoles("organizer"),
  validateRequest(eventIdSchema, "params"),
  validateRequest(updateEventSchema),
  updateEvent
);

router.delete(
  "/:id",
  authenticate,
  authorizeRoles("organizer"),
  validateRequest(eventIdSchema, "params"),
  deleteEvent
);

export default router;