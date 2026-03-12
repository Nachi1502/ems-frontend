import { api, unwrap, unwrapPaginated } from "@/lib/api";
import type {
  AnnouncementsListResponse,
  CreateAnnouncementPayload,
  Announcement,
} from "@/types/announcements";

export async function fetchAnnouncements(params: {
  page?: number;
  limit?: number;
  audienceType?: string;
} = {}): Promise<AnnouncementsListResponse> {
  const res = await api.get("/announcements", { params });
  return unwrapPaginated(res) as AnnouncementsListResponse;
}

export async function fetchAnnouncementsDashboard(
  limit?: number
): Promise<{ data: Announcement[] }> {
  const res = await api.get("/announcements/dashboard", {
    params: limit ? { limit } : undefined,
  });
  return unwrap(res) as { data: Announcement[] };
}

export async function createAnnouncement(
  payload: CreateAnnouncementPayload
): Promise<Announcement> {
  const res = await api.post("/announcements", payload);
  return unwrap(res) as Announcement;
}
