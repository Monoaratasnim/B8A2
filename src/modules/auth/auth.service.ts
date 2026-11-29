import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { pool } from "../../config/db";
import { env } from "../../config/env";
import { AppError } from "../../utils/AppError";
import type {
  SignupInput,
  LoginInput,
  AuthUser,
  LoginUser,
  AuthResponseUser,
} from "./auth.interface";

const SALT_ROUNDS = 10;

const createAuthResponseUser = (
  user: AuthUser
): AuthResponseUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
});

const generateToken = (user: AuthResponseUser): string => {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    }
  );
};

const signup = async (input: SignupInput): Promise<AuthUser> => {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const password = await bcrypt.hash(input.password, SALT_ROUNDS);
  const role = input.role ?? "attendee";

  try {
    const result = await pool.query<AuthUser>(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at`,
      [name, email, password, role]
    );

    return result.rows[0];
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new AppError("Email already exists", 409);
    }

    throw error;
  }
};

const login = async (
  input: LoginInput
): Promise<{
  token: string;
  user: AuthResponseUser;
}> => {
  const email = input.email.trim().toLowerCase();

  const result = await pool.query<LoginUser>(
    `SELECT id, name, email, password, role, created_at, updated_at
     FROM users
     WHERE email = $1
     LIMIT 1`,
    [email]
  );

  const user = result.rows[0];

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordValid = await bcrypt.compare(
    input.password,
    user.password
  );

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  const responseUser = createAuthResponseUser(user);
  const token = generateToken(responseUser);

  return {
    token,
    user: responseUser,
  };
};

export const authService = {
  signup,
  login,
};