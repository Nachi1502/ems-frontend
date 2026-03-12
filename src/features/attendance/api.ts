import { api, unwrap, unwrapPaginated } from "@/lib/api";
import type {
  ClassItem,
  SectionItem,
  SectionStudent,
  MarkAttendancePayload,
} from "@/types/attendance";

export interface ClassesListResponse {
  data: ClassItem[];
  total: number;
  page: number;
  limit: number;
}

export interface SectionsListResponse {
  data: SectionItem[];
  total: number;
  page: number;
  limit: number;
}

export async function fetchActiveAcademicYear(): Promise<{
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}> {
  const res = await api.get("/academic-years/active");
  return unwrap(res) as Awaited<ReturnType<typeof fetchActiveAcademicYear>>;
}

export async function fetchClasses(academicYearId?: string): Promise<ClassesListResponse> {
  const res = await api.get("/classes", {
    params: { academicYearId, limit: 200 },
  });
  return unwrapPaginated(res) as ClassesListResponse;
}

export async function fetchSections(classId: string): Promise<SectionsListResponse> {
  const res = await api.get("/sections", {
    params: { classId, limit: 200 },
  });
  return unwrapPaginated(res) as SectionsListResponse;
}

export async function fetchSectionStudents(
  sectionId: string
): Promise<SectionStudent[]> {
  const res = await api.get(`/attendance/section/${sectionId}/students`);
  const data = unwrap(res) as SectionStudent[] | undefined;
  return Array.isArray(data) ? data : [];
}

export async function markAttendance(
  payload: MarkAttendancePayload
): Promise<unknown> {
  const res = await api.post("/attendance/mark", payload);
  return unwrap(res);
}
