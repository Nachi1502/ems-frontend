"use client";

import {
  TableWrapper,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Badge,
  Button,
  TableBodySkeleton,
} from "@/components/ui";
import type { Student } from "@/types/students";
import { getStudentFullName, getStudentEnrollmentDisplay } from "@/types/students";

interface StudentsTableProps {
  students: Student[];
  isLoading: boolean;
  isError: boolean;
  onDelete?: (id: string) => void;
  isDeletingId?: string | null;
}

export function StudentsTable({
  students,
  isLoading,
  isError,
  onDelete,
  isDeletingId,
}: StudentsTableProps) {
  if (isError) {
    return (
      <TableWrapper>
        <div className="p-6 text-center text-sm text-foreground-muted">
          Failed to load students. Please try again.
        </div>
      </TableWrapper>
    );
  }

  return (
    <TableWrapper>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Admission No</TableHead>
            <TableHead>Class</TableHead>
            <TableHead>Section</TableHead>
            <TableHead>Academic Year</TableHead>
            <TableHead>Status</TableHead>
            {onDelete ? <TableHead className="w-[100px]">Actions</TableHead> : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableBodySkeleton rows={8} cols={onDelete ? 7 : 6} />
          ) : students.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={onDelete ? 7 : 6}
                className="py-12 text-center text-foreground-muted"
              >
                No students found.
              </TableCell>
            </TableRow>
          ) : (
            students.map((student) => {
              const enrollment = getStudentEnrollmentDisplay(student);
              return (
              <TableRow key={student.id}>
                <TableCell className="font-medium text-foreground">
                  {getStudentFullName(student)}
                </TableCell>
                <TableCell className="text-foreground-muted">
                  {student.admissionNumber}
                </TableCell>
                <TableCell className="text-foreground-muted">
                  {enrollment.className}
                </TableCell>
                <TableCell className="text-foreground-muted">
                  {enrollment.sectionName}
                </TableCell>
                <TableCell className="text-foreground-muted">
                  {enrollment.academicYearName}
                </TableCell>
                <TableCell>
                  <Badge variant={student.deletedAt ? "danger" : "success"}>
                    {student.deletedAt ? "Inactive" : "Active"}
                  </Badge>
                </TableCell>
                {onDelete ? (
                  <TableCell>
                    {!student.deletedAt ? (
                      <Button
                        type="button"
                        variant="secondary"
                        className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                        disabled={isDeletingId === student.id}
                        onClick={() => onDelete(student.id)}
                        aria-label={`Remove ${getStudentFullName(student)}`}
                      >
                        {isDeletingId === student.id ? "Removing…" : "Remove"}
                      </Button>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                ) : null}
              </TableRow>
            );
            })
          )}
        </TableBody>
      </Table>
    </TableWrapper>
  );
}
