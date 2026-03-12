export interface Period {
  id: string;
  tenantId: string;
  name: string;
  startTime: string;
  endTime: string;
  createdAt: string;
}

export interface TimetableEntry {
  id: string;
  tenantId: string;
  sectionId: string;
  subjectId: string;
  teacherId: string;
  periodId: string;
  dayOfWeek: number;
  section?: { id: string; name: string; class?: { id: string; name: string } };
  subject?: { id: string; name: string };
  teacher?: { id: string; user?: { firstName?: string; lastName?: string } };
  period?: Period;
}

export interface PeriodsListResponse {
  data: Period[];
  total: number;
  page: number;
  limit: number;
}

export interface CreatePeriodPayload {
  name: string;
  startTime: string;
  endTime: string;
}

export interface CreateTimetableEntryPayload {
  sectionId: string;
  subjectId: string;
  teacherId: string;
  periodId: string;
  dayOfWeek: number;
}
