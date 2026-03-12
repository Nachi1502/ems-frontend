import { api, unwrap, unwrapPaginated } from "@/lib/api";
import type {
  TeachersListResponse,
  TeachersListParams,
  CreateTeacherPayload,
  AssignSectionPayload,
  Teacher,
} from "@/types/teachers";

export async function fetchTeachers(
  params: TeachersListParams = {}
): Promise<TeachersListResponse> {
  const res = await api.get("/teachers", { params });
  return unwrapPaginated(res) as TeachersListResponse;
}

export async function createTeacher(
  payload: CreateTeacherPayload
): Promise<Teacher> {
  const res = await api.post("/teachers", payload);
  return unwrap(res) as Teacher;
}

export async function assignSection(
  payload: AssignSectionPayload
): Promise<unknown> {
  const res = await api.post("/teachers/assign-section", payload);
  return unwrap(res);
}
