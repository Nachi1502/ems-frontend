"use client";

import { useState, useDeferredValue, useEffect } from "react";
import { PageHeader, Button, Input, Modal, useToast } from "@/components/ui";
import { useStudents, useDeleteStudent } from "./hooks";
import { StudentsTable } from "./students-table";
import { AddStudentForm } from "./add-student-form";

export function StudentsView() {
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const deferredSearch = useDeferredValue(search);
  const { toast, error: showError } = useToast();

  const { data, isLoading, isError } = useStudents({
    search: deferredSearch.trim() || undefined,
    page: 1,
    limit: 100,
  });

  const deleteStudent = useDeleteStudent();

  useEffect(() => {
    if (isError) {
      showError("Failed to load students. Please try again.");
    }
  }, [isError, showError]);

  const students = data?.data ?? [];

  function handleAddSuccess() {
    setModalOpen(false);
    toast("Student added successfully.", "success");
  }

  function handleAddError(message: string) {
    showError(message);
  }

  function handleDelete(id: string) {
    if (!confirm("Are you sure you want to remove this student? They will be marked inactive.")) {
      return;
    }
    deleteStudent.mutate(id, {
      onSuccess: () => {
        toast("Student removed.", "success");
      },
      onError: () => {
        showError("Failed to remove student. Please try again.");
      },
    });
  }

  return (
    <>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Students"
          subtitle="Manage students and view records."
          action={
            <Button onClick={() => setModalOpen(true)}>Add Student</Button>
          }
        />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted">
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </span>
            <Input
              type="search"
              placeholder="Search by name or admission no..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              aria-label="Search students"
            />
          </div>
        </div>
        <StudentsTable
          students={students}
          isLoading={isLoading}
          isError={isError}
          onDelete={handleDelete}
          isDeletingId={deleteStudent.isPending ? deleteStudent.variables : null}
        />
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Student"
      >
        <AddStudentForm
          onSuccess={handleAddSuccess}
          onError={handleAddError}
        />
      </Modal>
    </>
  );
}
