"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  PageHeader,
  Button,
  Card,
  TableWrapper,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableBodySkeleton,
  Badge,
  useToast,
} from "@/components/ui";
import { useExams } from "./hooks";
import { useActiveAcademicYear } from "../attendance/hooks";
import type { Exam } from "@/types/exams";

export function ExamsView() {
  const { toast, error: showError } = useToast();
  const { data: activeYear } = useActiveAcademicYear();
  const { data, isLoading, isError } = useExams({
    academicYearId: activeYear?.id,
    page: 1,
    limit: 100,
  });

  useEffect(() => {
    if (isError) showError("Failed to load exams.");
  }, [isError, showError]);

  const exams = data?.data ?? [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Exams"
        subtitle="Create exams, assign subjects, and manage marks."
        action={
          <Link href="/exams/new">
            <Button>Create exam</Button>
          </Link>
        }
      />
      {isLoading ? (
        <Card>
          <TableBodySkeleton rows={5} cols={5} />
        </Card>
      ) : exams.length === 0 ? (
        <Card className="p-8 text-center text-foreground-muted">
          No exams yet. Create one to get started.
        </Card>
      ) : (
        <TableWrapper>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Academic Year</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {exams.map((exam) => (
                <TableRow key={exam.id}>
                  <TableCell className="font-medium">{exam.name}</TableCell>
                  <TableCell>{exam.academicYear?.name ?? "—"}</TableCell>
                  <TableCell>
                    {exam.startDate?.slice(0, 10)} – {exam.endDate?.slice(0, 10)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={exam.status === "POSTED" ? "success" : "secondary"}>
                      {exam.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/exams/${exam.id}/marks`}
                      className="text-sm font-medium text-[var(--primary)] hover:underline"
                    >
                      Marks
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableWrapper>
      )}
    </div>
  );
}
