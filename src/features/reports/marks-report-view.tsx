"use client";

import { useState, useEffect } from "react";
import {
  PageHeader,
  Card,
  useToast,
  Skeleton,
} from "@/components/ui";
import { useMarksSummary } from "./hooks";
import { useExams } from "../exams/hooks";
import { selectClass } from "@/lib/form-styles";

export function MarksReportView() {
  const { error: showError } = useToast();
  const { data: examsData } = useExams({ limit: 100 });
  const exams = examsData?.data ?? [];
  const [examId, setExamId] = useState("");

  const { data, isLoading, isError } = useMarksSummary({
    examId: examId || undefined,
  });

  useEffect(() => {
    if (isError) showError("Failed to load report.");
  }, [isError, showError]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Marks summary"
        subtitle="View marks aggregates by exam."
      />
      <Card>
        <div className="mb-6">
          <label className="mb-1 block text-xs text-foreground-muted">Exam</label>
          <select
            value={examId}
            onChange={(e) => setExamId(e.target.value)}
            className={selectClass}
          >
            <option value="">All</option>
            {exams.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </div>
        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : data ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-lg border border-border bg-background/50 p-4">
                <p className="text-xs text-foreground-muted">Total marks</p>
                <p className="text-xl font-semibold text-foreground">
                  {Number(data.summary.totalMarks).toFixed(1)}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-background/50 p-4">
                <p className="text-xs text-foreground-muted">Total max</p>
                <p className="text-xl font-semibold text-foreground">
                  {Number(data.summary.totalMaxMarks).toFixed(1)}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-background/50 p-4">
                <p className="text-xs text-foreground-muted">Overall avg</p>
                <p className="text-xl font-semibold text-foreground">
                  {(Number(data.summary.overallAverage) * 100).toFixed(1)}%
                </p>
              </div>
              <div className="rounded-lg border border-border bg-background/50 p-4">
                <p className="text-xs text-foreground-muted">Records</p>
                <p className="text-xl font-semibold text-foreground">
                  {data.summary.recordCount}
                </p>
              </div>
            </div>
            {data.byExamSubject?.length > 0 && (
              <div>
                <h3 className="mb-2 font-medium">By exam subject</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="p-2 text-left">Subject / Section</th>
                        <th className="p-2 text-right">Total</th>
                        <th className="p-2 text-right">Max</th>
                        <th className="p-2 text-right">Students</th>
                        <th className="p-2 text-right">Avg</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.byExamSubject.map((r) => (
                        <tr key={r.examSubjectId} className="border-b border-border">
                          <td className="p-2">
                            {r.subjectId.slice(0, 8)} / {r.sectionId.slice(0, 8)}…
                          </td>
                          <td className="p-2 text-right">{Number(r.totalMarks).toFixed(1)}</td>
                          <td className="p-2 text-right">{Number(r.maxMarks).toFixed(1)}</td>
                          <td className="p-2 text-right">{r.studentCount}</td>
                          <td className="p-2 text-right">
                            {r.average != null
                              ? Number(r.average).toFixed(1)
                              : "—"}
                          </td>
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
            No data.
          </p>
        )}
      </Card>
    </div>
  );
}
