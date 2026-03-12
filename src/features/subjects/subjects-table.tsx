"use client";

import {
  TableWrapper,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableBodySkeleton,
} from "@/components/ui";
import type { Subject } from "@/types/subjects";

interface SubjectsTableProps {
  subjects: Subject[];
  isLoading: boolean;
  isError: boolean;
}

export function SubjectsTable({
  subjects,
  isLoading,
  isError,
}: SubjectsTableProps) {
  if (isLoading) {
    return (
      <TableWrapper>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Code</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableBodySkeleton rows={5} cols={2} />
          </TableBody>
        </Table>
      </TableWrapper>
    );
  }

  if (isError || subjects.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-foreground-muted">
        {isError ? "Failed to load subjects." : "No subjects yet."}
      </div>
    );
  }

  return (
    <TableWrapper>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Code</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {subjects.map((s) => (
            <TableRow key={s.id}>
              <TableCell className="font-medium">{s.name}</TableCell>
              <TableCell>{s.code ?? "—"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableWrapper>
  );
}
