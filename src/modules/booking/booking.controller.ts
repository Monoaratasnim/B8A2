import type { RequestHandler } from "express";
import { bookingService } from "./booking.service";
import type { CreateBookingInput } from "./booking.interface";
import { sendSuccess } from "../../utils/response";
import { AppError } from "../../utils/AppError";

export const createBooking: RequestHandler = async (req, res) => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const input = res.locals.validated.body as CreateBookingInput;

  const booking = await bookingService.createBooking(
    input,
    req.user.id
  );

  return sendSuccess(
    res,
    201,
    "Tickets booked successfully",
    booking
  );
};

export const getMyBookings: RequestHandler = async (req, res) => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const bookings = await bookingService.getMyBookings(req.user.id);

  return sendSuccess(
    res,
    200,
    "Bookings retrieved successfully",
    bookings
  );
};

export const cancelBooking: RequestHandler = async (req, res) => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const bookingId = Number(req.params.id);

  const booking = await bookingService.cancelBooking(
    bookingId,
    req.user.id
  );

  return sendSuccess(
    res,
    200,
    "Booking cancelled successfully",
    booking
  );
};