
import { z } from "zod";

export const createBookingSchema = z.object({
  event_id: z.number().int().positive("Event ID must be a positive integer"),
  tickets_booked: z
    .number()
    .int()
    .min(1, "Must be at least 1"),
});

export const bookingIdSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/, "Booking ID must be a positive integer"),
});
