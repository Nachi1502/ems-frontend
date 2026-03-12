import { api, unwrap, unwrapPaginated } from "@/lib/api";
import type {
  PeriodsListResponse,
  CreatePeriodPayload,
  CreateTimetableEntryPayload,
} from "@/types/timetable";

export async function fetchPeriods(params: {
  page?: number;
  limit?: number;
} = {}): Promise<PeriodsListResponse> {
  const res = await api.get("/periods", { params });
  return unwrapPaginated(res) as PeriodsListResponse;
}

export async function createPeriod(
  payload: CreatePeriodPayload
): Promise<unknown> {
  const res = await api.post("/periods", payload);
  return unwrap(res);
}

export async function createTimetableEntry(
  payload: CreateTimetableEntryPayload
): Promise<unknown> {
  const res = await api.post("/timetable", payload);
  return unwrap(res);
}

export async function fetchTimetableBySection(sectionId: string): Promise<{
  section: { id: string; name: string; class?: { id: string; name: string } };
  entries: Array<{
    id: string;
    subject?: { id: string; name: string };
    teacher?: { id: string; user?: { firstName?: string; lastName?: string } };
    period?: { id: string; name: string; startTime: string; endTime: string };
    dayOfWeek: number;
  }>;
}> {
  const res = await api.get(`/timetable/section/${sectionId}`);
  return unwrap(res) as Awaited<ReturnType<typeof fetchTimetableBySection>>;
}

export async function fetchTimetableByTeacher(teacherId: string): Promise<{
  teacher: { id: string; user?: { firstName?: string; lastName?: string } };
  entries: Array<{
    id: string;
    section?: { id: string; name: string; class?: { id: string; name: string } };
    subject?: { id: string; name: string };
    period?: { id: string; name: string; startTime: string; endTime: string };
    dayOfWeek: number;
  }>;
}> {
  const res = await api.get(`/timetable/teacher/${teacherId}`);
  return unwrap(res) as Awaited<ReturnType<typeof fetchTimetableByTeacher>>;
}
