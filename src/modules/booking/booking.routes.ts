import { Router } from "express";
import {
  createBooking,
  getMyBookings,
  cancelBooking,
} from "./booking.controller";
import {
  createBookingSchema,
  bookingIdSchema,
} from "./booking.validation";
import {
  authenticate,
  authorizeRoles,
} from "../../middleware/auth.middleware";
import { validateRequest } from "../../middleware/validation.middleware";

const router = Router();

router.post(
  "/",
  authenticate,
  authorizeRoles("attendee", "organizer"),
  validateRequest(createBookingSchema),
  createBooking
);

router.get(
  "/",
  authenticate,
  getMyBookings
);

router.patch(
  "/:id/cancel",
  authenticate,
  validateRequest(bookingIdSchema, "params"),
  cancelBooking
);

export default router;