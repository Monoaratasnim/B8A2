
import express from "express";
import cors from "cors";

import authRoutes from "./modules/auth/auth.routes";
import eventRoutes from "./modules/event/event.routes";
import bookingRoutes from "./modules/booking/booking.routes";

import { errorMiddleware } from "./middleware/error.middleware";
import { sendError } from "./utils/response";

const app = express();

// Global middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/bookings", bookingRoutes);

// Handle undefined routes
app.use((_req, res) => {
  return sendError(res, 404, "Route not found");
});

// Global error handler (must be last)
app.use(errorMiddleware);

export default app;
