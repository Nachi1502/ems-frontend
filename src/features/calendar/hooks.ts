"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchEvents, createEvent } from "./api";

export const calendarKeys = {
  all: ["calendar", "events"] as const,
  list: (params?: object) =>
    [...calendarKeys.all, "list", params ?? {}] as const,
};

export function useEvents(params?: {
  page?: number;
  limit?: number;
  from?: string;
  to?: string;
  type?: string;
}) {
  return useQuery({
    queryKey: calendarKeys.list(params),
    queryFn: () => fetchEvents(params),
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: calendarKeys.all });
    },
  });
}
