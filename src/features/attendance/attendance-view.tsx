"use client";

import { useState, useMemo, useEffect } from "react";
import {
  PageHeader,
  Button,
  Input,
  Card,
  useToast,
  Skeleton,
} from "@/components/ui";
import {
  useActiveAcademicYear,
  useClasses,
  useSections,
  useSectionStudents,
  useMarkAttendance,
} from "./hooks";
import type { SectionStudent, AttendanceStatus } from "@/types/attendance";
import { getStudentFullName } from "@/types/students";

const today = new Date().toISOString().slice(0, 10);

export function AttendanceView() {
  const { toast, error: showError } = useToast();
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [date, setDate] = useState(today);
  const [statusByStudent, setStatusByStudent] = useState<
    Record<string, AttendanceStatus>
  >({});

  const { data: activeYear, isError: activeYearError } = useActiveAcademicYear();
  const academicYearId = activeYear?.id;

  const { data: classesData, isLoading: classesLoading, isError: classesError } = useClasses(
    academicYearId
  );
  const classes = classesData?.data ?? [];

  useEffect(() => {
    if (activeYearError) {
      showError("Failed to load active academic year. Please try again.");
    }
  }, [activeYearError, showError]);

  useEffect(() => {
    if (classesError) {
      showError("Failed to load classes. Please try again.");
    }
  }, [classesError, showError]);

  const { data: sectionsData, isLoading: sectionsLoading } = useSections(
    classId || undefined
  );
  const sections = sectionsData?.data ?? [];

  const { data: students = [], isLoading: studentsLoading } = useSectionStudents(
    sectionId || undefined
  );

  const mutation = useMarkAttendance();

  const statusMap = useMemo(() => {
    const next: Record<string, AttendanceStatus> = { ...statusByStudent };
    students.forEach((s) => {
      if (next[s.id] === undefined) next[s.id] = "PRESENT";
    });
    return next;
  }, [students, statusByStudent]);

  function setStatus(studentId: string, status: AttendanceStatus) {
    setStatusByStudent((prev) => ({ ...prev, [studentId]: status }));
  }

  function handleClassChange(value: string) {
    setClassId(value);
    setSectionId("");
    setStatusByStudent({});
  }

  function handleSectionChange(value: string) {
    setSectionId(value);
    setStatusByStudent({});
  }

  async function handleSubmit() {
    if (!sectionId || !date) {
      showError("Please select section and date.");
      return;
    }
    const records = students.map((s) => ({
      studentId: s.id,
      status: statusMap[s.id] ?? "PRESENT",
    }));
    try {
      await mutation.mutateAsync({ sectionId, date, records });
      toast("Attendance saved successfully.", "success");
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : null;
      showError(
        typeof message === "string" ? message : "Failed to save attendance."
      );
    }
  }

  const canSubmit =
    sectionId && date && students.length > 0 && !mutation.isPending;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Attendance"
        subtitle="Mark attendance by class, section, and date."
      />

      <Card className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="att-class"
              className="mb-1 block text-sm font-medium text-foreground"
            >
              Class
            </label>
            <select
              id="att-class"
              value={classId}
              onChange={(e) => handleClassChange(e.target.value)}
              className="flex h-10 w-full rounded-xl border border-[var(--input)] bg-surface px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2 disabled:opacity-50"
              disabled={classesLoading}
            >
              <option value="">Select class</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="att-section"
              className="mb-1 block text-sm font-medium text-foreground"
            >
              Section
            </label>
            <select
              id="att-section"
              value={sectionId}
              onChange={(e) => handleSectionChange(e.target.value)}
              className="flex h-10 w-full rounded-xl border border-[var(--input)] bg-surface px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2 disabled:opacity-50"
              disabled={!classId || sectionsLoading}
            >
              <option value="">Select section</option>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="att-date"
              className="mb-1 block text-sm font-medium text-foreground"
            >
              Date
            </label>
            <Input
              id="att-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>
      </Card>

      {sectionId && (
        <Card>
          <h2 className="mb-4 text-sm font-semibold text-foreground">
            Students — Present / Absent / Late / Leave
          </h2>
          {studentsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-4 py-2"
                >
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-9 w-32" />
                </div>
              ))}
            </div>
          ) : students.length === 0 ? (
            <p className="py-6 text-center text-sm text-foreground-muted">
              No students in this section.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {students.map((student) => (
                <StudentRow
                  key={student.id}
                  student={student}
                  status={statusMap[student.id] ?? "PRESENT"}
                  onStatusChange={(status) => setStatus(student.id, status)}
                />
              ))}
            </ul>
          )}
          {students.length > 0 && (
            <div className="mt-6 flex justify-end border-t border-border pt-4">
              <Button
                onClick={handleSubmit}
                disabled={!canSubmit}
                isLoading={mutation.isPending}
              >
                Submit attendance
              </Button>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

function StudentRow({
  student,
  status,
  onStatusChange,
}: {
  student: SectionStudent;
  status: AttendanceStatus;
  onStatusChange: (status: AttendanceStatus) => void;
}) {
  const name = getStudentFullName(student);
  return (
    <li className="flex items-center justify-between gap-4 py-3 first:pt-0">
      <span className="text-sm font-medium text-foreground">{name}</span>
      <div className="flex shrink-0 flex-wrap gap-1 rounded-lg border border-border p-0.5">
        <button
          type="button"
          onClick={() => onStatusChange("PRESENT")}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
            status === "PRESENT"
              ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
              : "text-foreground-muted hover:bg-background/80 hover:text-foreground"
          }`}
        >
          Present
        </button>
        <button
          type="button"
          onClick={() => onStatusChange("ABSENT")}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
            status === "ABSENT"
              ? "bg-[var(--danger)] text-[var(--danger-foreground)]"
              : "text-foreground-muted hover:bg-background/80 hover:text-foreground"
          }`}
        >
          Absent
        </button>
        <button
          type="button"
          onClick={() => onStatusChange("LATE")}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
            status === "LATE"
              ? "bg-amber-500/90 text-white"
              : "text-foreground-muted hover:bg-background/80 hover:text-foreground"
          }`}
        >
          Late
        </button>
        <button
          type="button"
          onClick={() => onStatusChange("LEAVE")}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
            status === "LEAVE"
              ? "bg-blue-500/90 text-white"
              : "text-foreground-muted hover:bg-background/80 hover:text-foreground"
          }`}
        >
          Leave
        </button>
      </div>
    </li>
  );
}
