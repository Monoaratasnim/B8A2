import { z } from "zod";

const eventFields = {
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().min(1, "Description is required"),
  category: z.string().trim().min(1, "Category is required"),
  date: z.string().refine(
    (value) => !Number.isNaN(Date.parse(value)),
    "Invalid event date"
  ),
  location: z.string().trim().min(1, "Location is required"),
  total_seats: z.number().int().positive("Total seats must be greater than 0"),
  price: z.number().nonnegative("Price cannot be negative"),
};

export const createEventSchema = z.object(eventFields);

export const updateEventSchema = z
  .object(eventFields)
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required"
  );

export const eventIdSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/, "Event ID must be a positive integer"),
});

export const eventSearchSchema = z.object({
  search: z.string().trim().optional(),
});