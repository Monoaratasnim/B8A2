import type { RequestHandler } from "express";
import { authService } from "./auth.service";
import type {
  SignupInput,
  LoginInput,
} from "./auth.interface";
import { sendSuccess } from "../../utils/response";

export const signup: RequestHandler = async (
  _req,
  res
) => {
  const input = res.locals.validated.body as SignupInput;

  const user = await authService.signup(input);

  return sendSuccess(
    res,
    201,
    "User registered successfully",
    user
  );
};

export const login: RequestHandler = async (
  _req,
  res
) => {
  const input = res.locals.validated.body as LoginInput;

  const result = await authService.login(input);

  return sendSuccess(
    res,
    200,
    "Login successful",
    result
  );
};