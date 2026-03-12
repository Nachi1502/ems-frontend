import { api, unwrap, unwrapPaginated } from "@/lib/api";
import type {
  StudentsListResponse,
  StudentsListParams,
  CreateStudentPayload,
  AssignClassPayload,
  Student,
} from "@/types/students";

export async function fetchStudents(
  params: StudentsListParams = {}
): Promise<StudentsListResponse> {
  const res = await api.get("/students", { params });
  return unwrapPaginated(res) as StudentsListResponse;
}

export async function createStudent(
  payload: CreateStudentPayload
): Promise<Student> {
  const res = await api.post("/students", payload);
  return unwrap(res) as Student;
}

export async function deleteStudent(id: string): Promise<void> {
  const res = await api.delete(`/students/${id}`);
  unwrap(res);
}

export async function assignClass(payload: AssignClassPayload): Promise<void> {
  const res = await api.post("/students/assign-class", payload);
  unwrap(res);
}
