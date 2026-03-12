import type { UserRole } from "./index";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthLoginResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
    tenantId?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    createdAt: string;
    updatedAt: string;
    profiles: Array<{
      id: string;
      userId: string;
      tenantId: string;
      organizationId: string;
      roleId: string;
      role?: { id: string; key: string; name: string };
      createdAt: string;
      updatedAt: string;
    }>;
  };
  activeProfile: {
    id: string;
    userId: string;
    tenantId: string;
    organizationId: string;
    roleId: string;
    role?: { id: string; key: string; name: string };
    createdAt: string;
    updatedAt: string;
  };
}

export function getRoleFromAuthResponse(res: AuthLoginResponse): UserRole {
  const key = res.activeProfile?.role?.key?.toLowerCase();
  if (key === "school_admin") return "admin";
  const allowed: UserRole[] = ["admin", "teacher", "staff", "student"];
  if (key && allowed.includes(key as UserRole)) return key as UserRole;
  return "staff";
}

export interface SignupOptions {
  tenantId: string;
  organizationId: string;
  roleId: string;
  tenantName: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  profiles: Array<{ tenantId: string; organizationId: string; roleId: string }>;
}
