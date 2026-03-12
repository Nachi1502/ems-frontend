export type UserRole = "admin" | "teacher" | "staff" | "student";

export interface AuthUser {
  token: string;
  role: UserRole;
}
