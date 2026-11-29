export type UserRole = "attendee" | "organizer";

export interface AuthenticatedUser {
  id: number;
  role: UserRole;
}

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: ApiErrorDetail[];
}