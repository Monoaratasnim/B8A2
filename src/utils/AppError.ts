import type { ApiErrorDetail } from "../types";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors?: ApiErrorDetail[];
  public readonly isOperational = true;

  constructor(
    message: string,
    statusCode: number,
    errors?: ApiErrorDetail[]
  ) {
    super(message);

    this.name = "AppError";
    this.statusCode = statusCode;
    this.errors = errors;

    Error.captureStackTrace(this, this.constructor);
  }
}