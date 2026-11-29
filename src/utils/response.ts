import type { Response } from "express";
import type { ApiErrorDetail } from "../types";

export const sendSuccess = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data: T
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const sendError = (
  res: Response,
  statusCode: number,
  message: string,
  errors?: ApiErrorDetail[]
) => {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
  });
};