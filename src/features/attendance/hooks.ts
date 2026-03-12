"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchActiveAcademicYear,
  fetchClasses,
  fetchSections,
  fetchSectionStudents,
  markAttendance,
} from "./api";
import type { MarkAttendancePayload } from "@/types/attendance";

export const attendanceKeys = {
  all: ["attendance"] as const,
  activeYear: ["academic-years", "active"] as const,
  classes: (academicYearId?: string) =>
    ["classes", academicYearId] as const,
  sections: (classId: string) => ["sections", classId] as const,
  sectionStudents: (sectionId: string) =>
    ["attendance", "section", sectionId, "students"] as const,
};

export function useActiveAcademicYear() {
  return useQuery({
    queryKey: attendanceKeys.activeYear,
    queryFn: fetchActiveAcademicYear,
  });
}

export function useClasses(academicYearId: string | undefined) {
  return useQuery({
    queryKey: attendanceKeys.classes(academicYearId),
    queryFn: () => fetchClasses(academicYearId),
    enabled: !!academicYearId,
  });
}

export function useSections(classId: string | undefined) {
  return useQuery({
    queryKey: attendanceKeys.sections(classId ?? ""),
    queryFn: () => fetchSections(classId!),
    enabled: !!classId,
  });
}

export function useSectionStudents(sectionId: string | undefined) {
  return useQuery({
    queryKey: attendanceKeys.sectionStudents(sectionId ?? ""),
    queryFn: () => fetchSectionStudents(sectionId!),
    enabled: !!sectionId,
  });
}

export function useMarkAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: MarkAttendancePayload) => markAttendance(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attendanceKeys.all });
    },
  });
}
