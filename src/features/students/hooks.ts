"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchStudents, createStudent, deleteStudent, assignClass } from "./api";
import type { StudentsListParams, CreateStudentPayload, AssignClassPayload } from "@/types/students";

export const studentsKeys = {
  all: ["students"] as const,
  list: (params: StudentsListParams) =>
    [...studentsKeys.all, "list", params] as const,
};

export function useStudents(params: StudentsListParams = {}) {
  return useQuery({
    queryKey: studentsKeys.list(params),
    queryFn: () => fetchStudents(params),
  });
}

export function useCreateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateStudentPayload) => createStudent(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentsKeys.all });
    },
  });
}

export function useDeleteStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteStudent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentsKeys.all });
    },
  });
}

export function useAssignClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AssignClassPayload) => assignClass(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentsKeys.all });
    },
  });
}
