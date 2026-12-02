import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import type {
  CreateEventInput,
  UpdateEventInput,
  EventRecord,
  EventWithOrganizer,
} from "./event.interface";

const createEvent = async (
  input: CreateEventInput,
  organizerId: number
): Promise<EventRecord> => {
  const result = await pool.query<EventRecord>(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      input.title,
      input.description,
      input.category,
      input.date,
      input.location,
      input.total_seats,
      input.price,
      organizerId,
    ]
  );

  return result.rows[0];
};

const getAllEvents = async (search?: string): Promise<EventRecord[]> => {
  if (search) {
    const result = await pool.query<EventRecord>(
      `SELECT *
       FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`]
    );

    return result.rows;
  }

  const result = await pool.query<EventRecord>(
    `SELECT *
     FROM events
     ORDER BY created_at DESC`
  );

  return result.rows;
};


const getEventById = async (
  eventId: number
): Promise<EventWithOrganizer> => {
  const result = await pool.query<EventWithOrganizer>(
    `SELECT
      e.id,
      e.title,
      e.description,
      e.category,
      e.date,
      e.location,
      e.total_seats,
      e.available_seats,
      e.price,
      e.organizer_id,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer,
      e.created_at,
      e.updated_at
     FROM events e
     INNER JOIN users u ON e.organizer_id = u.id
     WHERE e.id = $1`,
    [eventId]
  );

  if (result.rows.length === 0) {
    throw new AppError("Event not found", 404);
  }

  return result.rows[0];
};

const updateEvent = async (
  eventId: number,
  organizerId: number,
  input: UpdateEventInput
): Promise<EventRecord> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existingResult = await client.query<EventRecord>(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [eventId]
    );

    const existingEvent = existingResult.rows[0];

    if (!existingEvent) {
      throw new AppError("Event not found", 404);
    }

    if (existingEvent.organizer_id !== organizerId) {
      throw new AppError("You are not authorized to update this event", 403);
    }

    const updates: Array<{ column: string; value: unknown }> = [];

    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ] as const;

    for (const field of allowedFields) {
      const value = input[field];

      if (value !== undefined) {
        updates.push({
          column: field,
          value,
        });
      }
    }

    if (input.total_seats !== undefined) {
      const soldResult = await client.query<{ sold_tickets: number }>(
        `SELECT COALESCE(SUM(tickets_booked), 0)::INTEGER AS sold_tickets
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [eventId]
      );

      const soldTickets = soldResult.rows[0].sold_tickets;

      if (input.total_seats < soldTickets) {
        throw new AppError(
          "Total seats cannot be less than confirmed tickets sold",
          400
        );
      }

      updates.push({
        column: "available_seats",
        value: input.total_seats - soldTickets,
      });
    }

    const values: unknown[] = [];
    const setClauses = updates.map((update, index) => {
      values.push(update.value);
      return `${update.column} = $${index + 1}`;
    });

    values.push(eventId);

    const result = await client.query<EventRecord>(
      `UPDATE events
       SET ${setClauses.join(", ")}
       WHERE id = $${values.length}
       RETURNING *`,
      values
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const deleteEvent = async (
  eventId: number,
  organizerId: number
): Promise<void> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existingResult = await client.query<EventRecord>(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [eventId]
    );

    const existingEvent = existingResult.rows[0];

    if (!existingEvent) {
      throw new AppError("Event not found", 404);
    }

    if (existingEvent.organizer_id !== organizerId) {
      throw new AppError("You are not authorized to delete this event", 403);
    }

    const bookingResult = await client.query<{ confirmed_count: number }>(
      `SELECT COUNT(*)::INTEGER AS confirmed_count
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [eventId]
    );

    if (bookingResult.rows[0].confirmed_count > 0) {
      throw new AppError(
        "Cannot delete an event with confirmed bookings",
        400
      );
    }

    await client.query(
      `DELETE FROM events WHERE id = $1`,
      [eventId]
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};