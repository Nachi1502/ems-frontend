import { api, unwrap, unwrapPaginated } from "@/lib/api";
import type {
  SubjectsListResponse,
  SubjectsListParams,
  CreateSubjectPayload,
  Subject,
} from "@/types/subjects";

export async function fetchSubjects(
  params: SubjectsListParams = {}
): Promise<SubjectsListResponse> {
  const res = await api.get("/subjects", { params });
  return unwrapPaginated(res) as SubjectsListResponse;
}

export async function fetchSubject(id: string): Promise<Subject> {
  const res = await api.get(`/subjects/${id}`);
  return unwrap(res) as Subject;
}

export async function createSubject(
  payload: CreateSubjectPayload
): Promise<Subject> {
  const res = await api.post("/subjects", payload);
  return unwrap(res) as Subject;
}
