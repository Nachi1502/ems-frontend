"use client";

import { useQuery } from "@tanstack/react-query";
import {
  fetchAttendanceSummary,
  fetchFeesSummary,
  fetchMarksSummary,
} from "./api";

export const reportsKeys = {
  all: ["reports"] as const,
  attendance: (params?: object) =>
    [...reportsKeys.all, "attendance", params ?? {}] as const,
  fees: (params?: object) =>
    [...reportsKeys.all, "fees", params ?? {}] as const,
  marks: (params?: object) =>
    [...reportsKeys.all, "marks", params ?? {}] as const,
};

export function useAttendanceSummary(params?: {
  sectionId?: string;
  classId?: string;
  from?: string;
  to?: string;
}) {
  return useQuery({
    queryKey: reportsKeys.attendance(params),
    queryFn: () => fetchAttendanceSummary(params),
  });
}

export function useFeesSummary(params?: {
  classId?: string;
  academicYearId?: string;
}) {
  return useQuery({
    queryKey: reportsKeys.fees(params),
    queryFn: () => fetchFeesSummary(params),
  });
}

export function useMarksSummary(params?: {
  examId?: string;
  sectionId?: string;
  academicYearId?: string;
}) {
  return useQuery({
    queryKey: reportsKeys.marks(params),
    queryFn: () => fetchMarksSummary(params),
  });
}
