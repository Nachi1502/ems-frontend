export interface StudentEnrollment {
  id: string;
  studentId: string;
  classId: string;
  sectionId: string;
  academicYearId: string;
  status: string;
  class?: { id: string; name: string };
  section?: { id: string; name: string };
  academicYear?: { id: string; name: string };
}

export interface Student {
  id: string;
  tenantId: string;
  admissionNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string | null;
  email: string | null;
  phone: string | null;
  guardianName: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  enrollments?: StudentEnrollment[];
}

export interface StudentsListResponse {
  data: Student[];
  total: number;
  page: number;
  limit: number;
}

export interface StudentsListParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface CreateStudentPayload {
  admissionNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  email?: string;
  phone?: string;
  guardianName?: string;
}

export function getStudentFullName(student: Student): string {
  return [student.firstName, student.lastName].filter(Boolean).join(" ") || "—";
}

export function getStudentEnrollmentDisplay(student: Student): {
  className: string;
  sectionName: string;
  academicYearName: string;
} {
  const enrollment = student.enrollments?.[0];
  if (!enrollment) {
    return { className: "—", sectionName: "—", academicYearName: "—" };
  }
  return {
    className: enrollment.class?.name ?? "—",
    sectionName: enrollment.section?.name ?? "—",
    academicYearName: enrollment.academicYear?.name ?? "—",
  };
}

export interface AssignClassPayload {
  studentId: string;
  classId: string;
  sectionId: string;
  academicYearId: string;
}
