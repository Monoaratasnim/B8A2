import type { RequestHandler } from "express";
import { verify, type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";
import type { AuthenticatedUser, UserRole } from "../types";

const isUserRole = (role: unknown): role is UserRole => {
  return role === "attendee" || role === "organizer";
};

export const authenticate: RequestHandler = (req, _res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return next(new AppError("Authentication required", 401));
  }

  const trimmedAuthorization = authorization.trim();

  const token = /^Bearer\s+/i.test(trimmedAuthorization)
    ? trimmedAuthorization.replace(/^Bearer\s+/i, "").trim()
    : trimmedAuthorization;

  if (!token || /\s/.test(token)) {
    return next(new AppError("Invalid or expired token", 401));
  }

  try {
    const decoded = verify(token, env.JWT_SECRET);

    if (typeof decoded !== "object" || decoded === null) {
      return next(new AppError("Invalid or expired token", 401));
    }

    const payload = decoded as JwtPayload & {
      id?: unknown;
      role?: unknown;
    };

    if (
      typeof payload.id !== "number" ||
      !Number.isInteger(payload.id) ||
      payload.id <= 0 ||
      !isUserRole(payload.role)
    ) {
      return next(new AppError("Invalid or expired token", 401));
    }

    const user: AuthenticatedUser = {
      id: payload.id,
      role: payload.role,
    };

    req.user = user;

    next();
  } catch {
    next(new AppError("Invalid or expired token", 401));
  }
};

export const authorizeRoles = (
  ...allowedRoles: UserRole[]
): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError("Authentication required", 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError("Forbidden", 403));
    }

    next();
  };
};