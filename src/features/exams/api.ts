import { api, unwrap, unwrapPaginated } from "@/lib/api";
import type {
  ExamsListResponse,
  ExamsListParams,
  CreateExamPayload,
  AddExamSubjectPayload,
  MarksEntryPayload,
  Exam,
} from "@/types/exams";

export async function fetchExams(
  params: ExamsListParams = {}
): Promise<ExamsListResponse> {
  const res = await api.get("/exams", { params });
  return unwrapPaginated(res) as ExamsListResponse;
}

export async function fetchExam(id: string): Promise<Exam> {
  const res = await api.get(`/exams/${id}`);
  return unwrap(res) as Exam;
}

export async function createExam(payload: CreateExamPayload): Promise<Exam> {
  const res = await api.post("/exams", payload);
  return unwrap(res) as Exam;
}

export async function addExamSubject(
  examId: string,
  payload: AddExamSubjectPayload
): Promise<unknown> {
  const res = await api.post(`/exams/${examId}/subjects`, payload);
  return unwrap(res);
}

export async function enterMarks(payload: MarksEntryPayload): Promise<unknown> {
  const res = await api.post("/marks/entry", payload);
  return unwrap(res);
}

export async function postMarks(examId: string): Promise<unknown> {
  const res = await api.post("/marks/post", { examId });
  return unwrap(res);
}
