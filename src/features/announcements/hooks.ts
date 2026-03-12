"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchAnnouncements,
  fetchAnnouncementsDashboard,
  createAnnouncement,
} from "./api";
import type { CreateAnnouncementPayload } from "@/types/announcements";

export const announcementsKeys = {
  all: ["announcements"] as const,
  list: (params?: object) =>
    [...announcementsKeys.all, "list", params ?? {}] as const,
  dashboard: (limit?: number) =>
    [...announcementsKeys.all, "dashboard", limit] as const,
};

export function useAnnouncements(params?: {
  page?: number;
  limit?: number;
  audienceType?: string;
}) {
  return useQuery({
    queryKey: announcementsKeys.list(params),
    queryFn: () => fetchAnnouncements(params),
  });
}

export function useAnnouncementsDashboard(limit?: number) {
  return useQuery({
    queryKey: announcementsKeys.dashboard(limit),
    queryFn: () => fetchAnnouncementsDashboard(limit),
  });
}

export function useCreateAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAnnouncementPayload) =>
      createAnnouncement(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: announcementsKeys.all });
    },
  });
}
