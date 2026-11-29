import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/AppError";
import { sendError } from "../utils/response";

export const errorMiddleware: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next
) => {
  if (error instanceof AppError) {
    return sendError(
      res,
      error.statusCode,
      error.message,
      error.errors
    );
  }

  console.error(error);

  return sendError(
    res,
    500,
    "Internal Server Error"
  );
};