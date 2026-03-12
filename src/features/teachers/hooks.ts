"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchTeachers,
  createTeacher,
  assignSection,
} from "./api";
import type {
  TeachersListParams,
  CreateTeacherPayload,
  AssignSectionPayload,
} from "@/types/teachers";

export const teachersKeys = {
  all: ["teachers"] as const,
  list: (params: TeachersListParams) =>
    [...teachersKeys.all, "list", params] as const,
};

export function useTeachers(params: TeachersListParams = {}) {
  return useQuery({
    queryKey: teachersKeys.list(params),
    queryFn: () => fetchTeachers(params),
  });
}

export function useCreateTeacher() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTeacherPayload) => createTeacher(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teachersKeys.all });
    },
  });
}

export function useAssignSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AssignSectionPayload) => assignSection(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teachersKeys.all });
    },
  });
}
