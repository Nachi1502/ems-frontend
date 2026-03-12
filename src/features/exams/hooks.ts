"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchExams,
  fetchExam,
  createExam,
  addExamSubject,
  enterMarks,
  postMarks,
} from "./api";
import type {
  ExamsListParams,
  CreateExamPayload,
  AddExamSubjectPayload,
  MarksEntryPayload,
} from "@/types/exams";

export const examsKeys = {
  all: ["exams"] as const,
  list: (params: ExamsListParams) => [...examsKeys.all, "list", params] as const,
  detail: (id: string) => [...examsKeys.all, id] as const,
};

export function useExams(params: ExamsListParams = {}) {
  return useQuery({
    queryKey: examsKeys.list(params),
    queryFn: () => fetchExams(params),
  });
}

export function useExam(id: string | undefined) {
  return useQuery({
    queryKey: examsKeys.detail(id ?? ""),
    queryFn: () => fetchExam(id!),
    enabled: !!id,
  });
}

export function useCreateExam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateExamPayload) => createExam(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: examsKeys.all });
    },
  });
}

export function useAddExamSubject(examId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AddExamSubjectPayload) =>
      addExamSubject(examId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: examsKeys.detail(examId) });
      queryClient.invalidateQueries({ queryKey: examsKeys.all });
    },
  });
}

export function useEnterMarks() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: MarksEntryPayload) => enterMarks(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: examsKeys.all });
    },
  });
}

export function usePostMarks() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (examId: string) => postMarks(examId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: examsKeys.all });
    },
  });
}
