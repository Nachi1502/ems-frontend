export interface Subject {
  id: string;
  tenantId: string;
  name: string;
  code: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SubjectsListResponse {
  data: Subject[];
  total: number;
  page: number;
  limit: number;
}

export interface SubjectsListParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface CreateSubjectPayload {
  name: string;
  code?: string;
}
