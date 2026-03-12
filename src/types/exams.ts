export type ExamStatus = "DRAFT" | "POSTED";

export interface Exam {
  id: string;
  tenantId: string;
  name: string;
  academicYearId: string;
  startDate: string;
  endDate: string;
  status: ExamStatus;
  createdAt: string;
  updatedAt: string;
  academicYear?: { id: string; name: string };
  examSubjects?: ExamSubject[];
}

export interface ExamSubject {
  id: string;
  examId: string;
  subjectId: string;
  sectionId: string;
  subject?: { id: string; name: string; code: string | null };
  section?: { id: string; name: string; class?: { id: string; name: string } };
}

export interface ExamsListResponse {
  data: Exam[];
  total: number;
  page: number;
  limit: number;
}

export interface ExamsListParams {
  page?: number;
  limit?: number;
  academicYearId?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface CreateExamPayload {
  name: string;
  academicYearId: string;
  startDate: string;
  endDate: string;
}

export interface AddExamSubjectPayload {
  subjectId: string;
  sectionId: string;
}

export interface MarksEntryPayload {
  examSubjectId: string;
  records: Array<{ studentId: string; marks: number; maxMarks: number }>;
}
