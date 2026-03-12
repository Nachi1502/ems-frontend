"use client";

import { useState, useEffect } from "react";
import {
  PageHeader,
  Card,
  useToast,
  Skeleton,
} from "@/components/ui";
import { useAttendanceSummary } from "./hooks";
import { useActiveAcademicYear, useClasses, useSections } from "../attendance/hooks";
import { selectClass } from "@/lib/form-styles";

export function AttendanceReportView() {
  const { error: showError } = useToast();
  const { data: activeYear } = useActiveAcademicYear();
  const { data: classesData } = useClasses(activeYear?.id);
  const classes = classesData?.data ?? [];
  const [classId, setClassId] = useState("");
  const { data: sectionsData } = useSections(classId || undefined);
  const sections = sectionsData?.data ?? [];
  const [sectionId, setSectionId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const { data, isLoading, isError } = useAttendanceSummary({
    classId: classId || undefined,
    sectionId: sectionId || undefined,
    from: from || undefined,
    to: to || undefined,
  });

  useEffect(() => {
    if (isError) showError("Failed to load report.");
  }, [isError, showError]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Attendance summary"
        subtitle="View attendance aggregates by section and date range."
      />
      <Card>
        <div className="mb-6 flex flex-wrap gap-4">
          <div>
            <label className="mb-1 block text-xs text-foreground-muted">Class</label>
            <select
              value={classId}
              onChange={(e) => {
                setClassId(e.target.value);
                setSectionId("");
              }}
              className={selectClass}
            >
              <option value="">All</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-foreground-muted">Section</label>
            <select
              value={sectionId}
              onChange={(e) => setSectionId(e.target.value)}
              className={selectClass}
              disabled={!classId}
            >
              <option value="">All</option>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-foreground-muted">From</label>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className={selectClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-foreground-muted">To</label>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className={selectClass}
            />
          </div>
        </div>
        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : data ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              <div className="rounded-lg border border-border bg-background/50 p-4">
                <p className="text-xs text-foreground-muted">Present</p>
                <p className="text-xl font-semibold text-foreground">
                  {data.summary.totalPresent}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-background/50 p-4">
                <p className="text-xs text-foreground-muted">Absent</p>
                <p className="text-xl font-semibold text-foreground">
                  {data.summary.totalAbsent}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-background/50 p-4">
                <p className="text-xs text-foreground-muted">Late</p>
                <p className="text-xl font-semibold text-foreground">
                  {data.summary.totalLate}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-background/50 p-4">
                <p className="text-xs text-foreground-muted">Leave</p>
                <p className="text-xl font-semibold text-foreground">
                  {data.summary.totalLeave}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-background/50 p-4">
                <p className="text-xs text-foreground-muted">Total records</p>
                <p className="text-xl font-semibold text-foreground">
                  {data.summary.totalRecords}
                </p>
              </div>
            </div>
            {data.bySection?.length > 0 && (
              <div>
                <h3 className="mb-2 font-medium">By section</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="p-2 text-left">Section</th>
                        <th className="p-2 text-right">Present</th>
                        <th className="p-2 text-right">Absent</th>
                        <th className="p-2 text-right">Late</th>
                        <th className="p-2 text-right">Leave</th>
                        <th className="p-2 text-right">Days</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.bySection.map((r) => (
                        <tr key={r.sectionId} className="border-b border-border">
                          <td className="p-2">{r.sectionId.slice(0, 8)}…</td>
                          <td className="p-2 text-right">{r.present}</td>
                          <td className="p-2 text-right">{r.absent}</td>
                          <td className="p-2 text-right">{r.late}</td>
                          <td className="p-2 text-right">{r.leave}</td>
                          <td className="p-2 text-right">{r.days}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="py-8 text-center text-foreground-muted">
            No data. Adjust filters.
          </p>
        )}
      </Card>
    </div>
  );
}
