import { api, unwrap, unwrapPaginated } from "@/lib/api";
import type { CalendarEvent } from "@/types/calendar";

export interface EventsListResponse {
  data: CalendarEvent[];
  total: number;
  page: number;
  limit: number;
}

export async function fetchEvents(params?: {
  page?: number;
  limit?: number;
  from?: string;
  to?: string;
  type?: string;
}): Promise<EventsListResponse> {
  const res = await api.get("/events", { params });
  return unwrapPaginated(res) as EventsListResponse;
}

export async function createEvent(payload: {
  title: string;
  date: string;
  type: string;
}): Promise<CalendarEvent> {
  const res = await api.post("/events", payload);
  return unwrap(res) as CalendarEvent;
}
