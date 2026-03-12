"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, Skeleton, useToast } from "@/components/ui";
import { fetchStudents } from "@/features/students/api";
import { fetchPendingFees } from "@/features/fees/api";
import { studentsKeys } from "@/features/students/hooks";
import { useAnnouncementsDashboard } from "@/features/announcements/hooks";

export function DashboardSummary() {
  const { error: showError } = useToast();

  const studentsQuery = useQuery({
    queryKey: [...studentsKeys.list({ page: 1, limit: 1 }), "count"],
    queryFn: () => fetchStudents({ page: 1, limit: 1 }),
  });

  const feesQuery = useQuery({
    queryKey: ["fees", "pending", "summary"],
    queryFn: fetchPendingFees,
  });

  useEffect(() => {
    if (studentsQuery.isError) {
      showError("Failed to load student count. Please try again.");
    }
  }, [studentsQuery.isError, showError]);

  useEffect(() => {
    if (feesQuery.isError) {
      showError("Failed to load pending fees. Please try again.");
    }
  }, [feesQuery.isError, showError]);

  const studentsTotal = studentsQuery.data?.total ?? 0;
  const pendingList = feesQuery.data ?? [];
  const pendingCount = pendingList.length;
  const pendingSum = pendingList.reduce((s, row) => s + (row.balance ?? 0), 0);
  const { data: dashboardAnnouncements } = useAnnouncementsDashboard(5);
  const announcements = dashboardAnnouncements?.data ?? [];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium text-foreground-muted">
            Total Students
          </CardTitle>
        </CardHeader>
        <CardContent>
          {studentsQuery.isLoading ? (
            <Skeleton className="h-8 w-20" />
          ) : (
            <p className="text-2xl font-semibold text-foreground">{studentsTotal}</p>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium text-foreground-muted">
            Pending Fee Records
          </CardTitle>
        </CardHeader>
        <CardContent>
          {feesQuery.isLoading ? (
            <Skeleton className="h-8 w-20" />
          ) : (
            <p className="text-2xl font-semibold text-foreground">{pendingCount}</p>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium text-foreground-muted">
            Total Pending Amount
          </CardTitle>
        </CardHeader>
        <CardContent>
          {feesQuery.isLoading ? (
            <Skeleton className="h-8 w-24" />
          ) : (
            <p className="text-2xl font-semibold text-foreground">
              ₹{pendingSum.toLocaleString("en-IN")}
            </p>
          )}
        </CardContent>
      </Card>
      {announcements.length > 0 && (
        <Card className="sm:col-span-2 lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base font-medium text-foreground-muted">
              Recent announcements
            </CardTitle>
            <Link
              href="/announcements"
              className="text-sm font-medium text-[var(--primary)] hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {announcements.map((a) => (
                <li key={a.id} className="border-b border-border pb-2 last:border-0 last:pb-0">
                  <span className="font-medium text-foreground">{a.title}</span>
                  <p className="mt-1 line-clamp-2 text-sm text-foreground-muted">
                    {a.message}
                  </p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
