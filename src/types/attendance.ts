import type { Student } from "./students";

export type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE" | "LEAVE";

export interface ClassItem {
  id: string;
  tenantId: string;
  academicYearId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface SectionItem {
  id: string;
  classId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface MarkAttendancePayload {
  sectionId: string;
  date: string; // YYYY-MM-DD
  records: Array<{ studentId: string; status: AttendanceStatus }>;
}

export interface SectionStudent extends Student {}
