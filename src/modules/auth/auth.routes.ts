import { Router } from "express";
import { signup, login } from "./auth.controller";
import { signupSchema, loginSchema } from "./auth.validation";
import { validateRequest } from "../../middleware/validation.middleware";

const router = Router();

router.post(
  "/signup",
  validateRequest(signupSchema),
  signup
);

router.post(
  "/login",
  validateRequest(loginSchema),
  login
);

export default router;