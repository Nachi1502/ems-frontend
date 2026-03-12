export interface Teacher {
  id: string;
  tenantId: string;
  userId: string;
  employeeId: string | null;
  phone: string | null;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
  };
}

export interface TeachersListResponse {
  data: Teacher[];
  total: number;
  page: number;
  limit: number;
}

export interface TeachersListParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface CreateTeacherPayload {
  userId: string;
  employeeId?: string;
  phone?: string;
}

export interface AssignSectionPayload {
  teacherId: string;
  sectionId: string;
  subjectId: string;
}

export function getTeacherDisplayName(teacher: Teacher): string {
  if (teacher.user) {
    const parts = [teacher.user.firstName, teacher.user.lastName].filter(Boolean);
    if (parts.length) return parts.join(" ");
    return teacher.user.email ?? "—";
  }
  return teacher.employeeId ?? teacher.id.slice(0, 8) + "…";
}
