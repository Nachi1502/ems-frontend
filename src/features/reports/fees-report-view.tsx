"use client";

import { useState, useEffect } from "react";
import {
  PageHeader,
  Card,
  useToast,
  Skeleton,
} from "@/components/ui";
import { useFeesSummary } from "./hooks";
import { useActiveAcademicYear } from "../attendance/hooks";
import { useClasses } from "../attendance/hooks";
import { selectClass } from "@/lib/form-styles";

export function FeesReportView() {
  const { error: showError } = useToast();
  const { data: activeYear } = useActiveAcademicYear();
  const { data: classesData } = useClasses(activeYear?.id);
  const classes = classesData?.data ?? [];
  const [classId, setClassId] = useState("");

  const { data, isLoading, isError } = useFeesSummary({
    classId: classId || undefined,
    academicYearId: activeYear?.id,
  });

  useEffect(() => {
    if (isError) showError("Failed to load report.");
  }, [isError, showError]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Fees summary"
        subtitle="View fee aggregates by class."
      />
      <Card>
        <div className="mb-6">
          <label className="mb-1 block text-xs text-foreground-muted">Class</label>
          <select
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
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
        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : data ? (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-lg border border-border bg-background/50 p-4">
                <p className="text-xs text-foreground-muted">Total due</p>
                <p className="text-xl font-semibold text-foreground">
                  {Number(data.summary.totalDue).toFixed(2)}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-background/50 p-4">
                <p className="text-xs text-foreground-muted">Total paid</p>
                <p className="text-xl font-semibold text-foreground">
                  {Number(data.summary.totalPaid).toFixed(2)}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-background/50 p-4">
                <p className="text-xs text-foreground-muted">Total pending</p>
                <p className="text-xl font-semibold text-foreground">
                  {Number(data.summary.totalPending).toFixed(2)}
                </p>
              </div>
            </div>
            {data.byClass?.length > 0 && (
              <div>
                <h3 className="mb-2 font-medium">By class</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="p-2 text-left">Class</th>
                        <th className="p-2 text-right">Due</th>
                        <th className="p-2 text-right">Paid</th>
                        <th className="p-2 text-right">Pending</th>
                        <th className="p-2 text-right">Students</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.byClass.map((r) => {
                        const cls = classes.find((c) => c.id === r.classId);
                        return (
                          <tr key={r.classId} className="border-b border-border">
                            <td className="p-2">{cls?.name ?? r.classId.slice(0, 8)}</td>
                            <td className="p-2 text-right">{Number(r.due).toFixed(2)}</td>
                            <td className="p-2 text-right">{Number(r.paid).toFixed(2)}</td>
                            <td className="p-2 text-right">{Number(r.pending).toFixed(2)}</td>
                            <td className="p-2 text-right">{r.studentCount}</td>
                          </tr>
                        );
                      })}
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
