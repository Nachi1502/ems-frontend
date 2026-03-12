export type AnnouncementAudienceType = "SCHOOL" | "CLASS" | "SECTION" | "STAFF";

export interface Announcement {
  id: string;
  tenantId: string;
  title: string;
  message: string;
  audienceType: AnnouncementAudienceType;
  classId: string | null;
  sectionId: string | null;
  createdBy: string;
  createdAt: string;
}

export interface AnnouncementsListResponse {
  data: Announcement[];
  total: number;
  page: number;
  limit: number;
}

export interface CreateAnnouncementPayload {
  title: string;
  message: string;
  audienceType: AnnouncementAudienceType;
  classId?: string;
  sectionId?: string;
}
