import type { RequestHandler } from "express";
import { eventService } from "./event.service";
import type {
  CreateEventInput,
  UpdateEventInput,
} from "./event.interface";
import { sendSuccess } from "../../utils/response";
import { AppError } from "../../utils/AppError";

export const createEvent: RequestHandler = async (req, res) => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const input = res.locals.validated.body as CreateEventInput;

  const event = await eventService.createEvent(input, req.user.id);

  return sendSuccess(res, 201, "Event created successfully", event);
};

export const getAllEvents: RequestHandler = async (_req, res) => {
  const query = res.locals.validated?.query as
    | { search?: string }
    | undefined;

  const events = await eventService.getAllEvents(query?.search);

  return sendSuccess(res, 200, "Events retrieved successfully", events);
};

export const getEventById: RequestHandler = async (req, res) => {
  const eventId = Number(req.params.id);

  const event = await eventService.getEventById(eventId);

  return sendSuccess(res, 200, "Event retrieved successfully", event);
};

export const updateEvent: RequestHandler = async (req, res) => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const input = res.locals.validated.body as UpdateEventInput;
  const eventId = Number(req.params.id);

  const event = await eventService.updateEvent(
    eventId,
    req.user.id,
    input
  );

  return sendSuccess(res, 200, "Event updated successfully", event);
};

export const deleteEvent: RequestHandler = async (req, res) => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const eventId = Number(req.params.id);

  await eventService.deleteEvent(eventId, req.user.id);

  return sendSuccess(res, 200, "Event deleted successfully", null);
};