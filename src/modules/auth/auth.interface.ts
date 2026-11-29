import type { UserRole } from "../../types";

export interface SignupInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export interface LoginUser extends AuthUser {
  password: string;
}

export interface AuthResponseUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}