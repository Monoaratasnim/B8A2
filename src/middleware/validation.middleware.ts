import type { RequestHandler } from "express";
import type { ZodTypeAny } from "zod";
import { AppError } from "../utils/AppError";

type RequestTarget = "body" | "params" | "query";

export const validateRequest = (
  schema: ZodTypeAny,
  target: RequestTarget = "body"
): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.length > 0 ? issue.path.join(".") : target,
        message: issue.message,
      }));

      return next(new AppError("Validation Error", 400, errors));
    }

    const existing = (res.locals.validated ?? {}) as Record<
      string,
      unknown
    >;

    res.locals.validated = {
      ...existing,
      [target]: result.data,
    };

    next();
  };
};