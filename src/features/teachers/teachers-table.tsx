"use client";

import {
  TableWrapper,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Skeleton,
  TableBodySkeleton,
} from "@/components/ui";
import { getTeacherDisplayName } from "@/types/teachers";
import type { Teacher } from "@/types/teachers";

interface TeachersTableProps {
  teachers: Teacher[];
  isLoading: boolean;
  isError: boolean;
  onAssignSection?: (teacher: Teacher) => void;
}

export function TeachersTable({
  teachers,
  isLoading,
  isError,
  onAssignSection,
}: TeachersTableProps) {
  if (isLoading) {
    return (
      <TableWrapper>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Employee ID</TableHead>
              <TableHead>Phone</TableHead>
              {onAssignSection && <TableHead className="w-24">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBodySkeleton rows={5} cols={onAssignSection ? 5 : 4} />
        </Table>
      </TableWrapper>
    );
  }

  if (isError || teachers.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-foreground-muted">
        {isError ? "Failed to load teachers." : "No teachers yet."}
      </div>
    );
  }

  return (
    <TableWrapper>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Employee ID</TableHead>
            <TableHead>Phone</TableHead>
            {onAssignSection && <TableHead className="w-24">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {teachers.map((t) => (
            <TableRow key={t.id}>
              <TableCell className="font-medium">
                {getTeacherDisplayName(t)}
              </TableCell>
              <TableCell>{t.user?.email ?? "—"}</TableCell>
              <TableCell>{t.employeeId ?? "—"}</TableCell>
              <TableCell>{t.phone ?? "—"}</TableCell>
              {onAssignSection && (
                <TableCell>
                  <button
                    type="button"
                    onClick={() => onAssignSection(t)}
                    className="text-sm font-medium text-[var(--primary)] hover:underline"
                  >
                    Assign section
                  </button>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableWrapper>
  );
}
