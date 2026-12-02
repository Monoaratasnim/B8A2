
import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/AppError";
import { sendError } from "../utils/response";

export const errorMiddleware: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next
) => {
  // Handle application errors
  if (error instanceof AppError) {
    return sendError(
      res,
      error.statusCode,
      error.message,
      error.errors
    );
  }

  // Handle malformed JSON from express.json()
  if (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "entity.parse.failed"
  ) {
    return sendError(
      res,
      400,
      "Invalid JSON body"
    );
  }

  // Handle unexpected server errors
  console.error(error);

  return sendError(
    res,
    500,
    "Internal Server Error"
  );
};