import { api, unwrap } from "@/lib/api";

export async function fetchAttendanceSummary(params?: {
  sectionId?: string;
  classId?: string;
  from?: string;
  to?: string;
}) {
  const res = await api.get("/reports/attendance-summary", { params });
  return unwrap(res) as {
    summary: { totalPresent: number; totalAbsent: number; totalLate: number; totalLeave: number; totalRecords: number };
    bySection: Array<{ sectionId: string; present: number; absent: number; late: number; leave: number; days: number }>;
  };
}

export async function fetchFeesSummary(params?: {
  classId?: string;
  academicYearId?: string;
}) {
  const res = await api.get("/reports/fees-summary", { params });
  return unwrap(res) as {
    summary: { totalDue: number; totalPaid: number; totalPending: number };
    byClass: Array<{ classId: string; due: number; paid: number; pending: number; studentCount: number }>;
  };
}

export async function fetchMarksSummary(params?: {
  examId?: string;
  sectionId?: string;
  academicYearId?: string;
}) {
  const res = await api.get("/reports/marks-summary", { params });
  return unwrap(res) as {
    summary: { totalMarks: number; totalMaxMarks: number; overallAverage: number; recordCount: number };
    byExamSubject: Array<{
      examSubjectId: string;
      examId: string;
      subjectId: string;
      sectionId: string;
      totalMarks: number;
      maxMarks: number;
      studentCount: number;
      average?: number;
    }>;
  };
}
