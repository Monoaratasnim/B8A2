import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import type {
  CreateBookingInput,
  BookingRecord,
  BookingWithEvent,
} from "./booking.interface";

const createBooking = async (
  input: CreateBookingInput,
  attendeeId: number
): Promise<BookingRecord> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query<{
      id: number;
      organizer_id: number;
      date: Date;
      price: string;
      available_seats: number;
    }>(
      `SELECT id, organizer_id, date, price, available_seats
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [input.event_id]
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new AppError("Event not found", 404);
    }

    if (event.organizer_id === attendeeId) {
      throw new AppError("Organizers cannot book their own events", 403);
    }

    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError("Cannot book an event that has already passed", 400);
    }

    if (event.available_seats < input.tickets_booked) {
      throw new AppError("Not enough available seats", 400);
    }

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1
       WHERE id = $2`,
      [input.tickets_booked, event.id]
    );

    const bookingResult = await client.query<BookingRecord>(
      `INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )
      VALUES (
        $1,
        $2,
        $3,
        $4 * $3,
        'confirmed'
      )
      RETURNING *`,
      [
        event.id,
        attendeeId,
        input.tickets_booked,
        event.price,
      ]
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getMyBookings = async (
  attendeeId: number
): Promise<BookingWithEvent[]> => {
  const result = await pool.query<BookingWithEvent>(
    `SELECT
      b.id,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event
     FROM bookings b
     INNER JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [attendeeId]
  );

  return result.rows;
};

const cancelBooking = async (
  bookingId: number,
  attendeeId: number
): Promise<BookingRecord> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query<BookingRecord>(
      `SELECT *
       FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId]
    );

    const booking = bookingResult.rows[0];

    if (!booking) {
      throw new AppError("Booking not found", 404);
    }

    if (booking.attendee_id !== attendeeId) {
      throw new AppError("You are not authorized to cancel this booking", 403);
    }

    if (booking.status === "cancelled") {
      throw new AppError("Booking is already cancelled", 409);
    }

    const eventResult = await client.query<{
      id: number;
      date: Date;
    }>(
      `SELECT id, date
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [booking.event_id]
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new AppError("Event not found", 404);
    }

    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError("Cannot cancel a booking after the event has passed", 400);
    }

    const updatedBookingResult = await client.query<BookingRecord>(
      `UPDATE bookings
       SET status = 'cancelled'
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");

    return updatedBookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBooking,
  getMyBookings,
  cancelBooking,
};