"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchPeriods,
  createPeriod,
  createTimetableEntry,
  fetchTimetableBySection,
  fetchTimetableByTeacher,
} from "./api";
import type {
  CreatePeriodPayload,
  CreateTimetableEntryPayload,
} from "@/types/timetable";

export const timetableKeys = {
  all: ["timetable"] as const,
  periods: (params?: object) => [...timetableKeys.all, "periods", params ?? {}] as const,
  bySection: (sectionId: string) =>
    [...timetableKeys.all, "section", sectionId] as const,
  byTeacher: (teacherId: string) =>
    [...timetableKeys.all, "teacher", teacherId] as const,
};

export function usePeriods(params?: { page?: number; limit?: number }) {
  return useQuery({
    queryKey: timetableKeys.periods(params),
    queryFn: () => fetchPeriods(params),
  });
}

export function useCreatePeriod() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePeriodPayload) => createPeriod(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: timetableKeys.all });
    },
  });
}

export function useCreateTimetableEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTimetableEntryPayload) =>
      createTimetableEntry(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: timetableKeys.all });
    },
  });
}

export function useTimetableBySection(sectionId: string | undefined) {
  return useQuery({
    queryKey: timetableKeys.bySection(sectionId ?? ""),
    queryFn: () => fetchTimetableBySection(sectionId!),
    enabled: !!sectionId,
  });
}

export function useTimetableByTeacher(teacherId: string | undefined) {
  return useQuery({
    queryKey: timetableKeys.byTeacher(teacherId ?? ""),
    queryFn: () => fetchTimetableByTeacher(teacherId!),
    enabled: !!teacherId,
  });
}
