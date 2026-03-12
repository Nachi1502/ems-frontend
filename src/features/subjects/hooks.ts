"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchSubjects, fetchSubject, createSubject } from "./api";
import type { SubjectsListParams, CreateSubjectPayload } from "@/types/subjects";

export const subjectsKeys = {
  all: ["subjects"] as const,
  list: (params: SubjectsListParams) =>
    [...subjectsKeys.all, "list", params] as const,
  detail: (id: string) => [...subjectsKeys.all, id] as const,
};

export function useSubjects(params: SubjectsListParams = {}) {
  return useQuery({
    queryKey: subjectsKeys.list(params),
    queryFn: () => fetchSubjects(params),
  });
}

export function useSubject(id: string | undefined) {
  return useQuery({
    queryKey: subjectsKeys.detail(id ?? ""),
    queryFn: () => fetchSubject(id!),
    enabled: !!id,
  });
}

export function useCreateSubject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSubjectPayload) => createSubject(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: subjectsKeys.all });
    },
  });
}
