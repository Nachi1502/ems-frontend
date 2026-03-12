"use client";

import { useState, useDeferredValue, useEffect } from "react";
import {
  PageHeader,
  Button,
  Input,
  Modal,
  useToast,
} from "@/components/ui";
import { useTeachers } from "./hooks";
import { TeachersTable } from "./teachers-table";
import { AddTeacherForm } from "./add-teacher-form";
import { AssignSectionModal } from "./assign-section-modal";
import type { Teacher } from "@/types/teachers";

export function TeachersView() {
  const [search, setSearch] = useState("");
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const deferredSearch = useDeferredValue(search);
  const { toast, error: showError } = useToast();

  const { data, isLoading, isError } = useTeachers({
    search: deferredSearch.trim() || undefined,
    page: 1,
    limit: 100,
  });

  useEffect(() => {
    if (isError) {
      showError("Failed to load teachers. Please try again.");
    }
  }, [isError, showError]);

  const teachers = data?.data ?? [];

  function handleAddSuccess() {
    setAddModalOpen(false);
    toast("Teacher added successfully.", "success");
  }

  function handleAddError(message: string) {
    showError(message);
  }

  function openAssignModal(teacher?: Teacher) {
    setSelectedTeacher(teacher ?? null);
    setAssignModalOpen(true);
  }

  return (
    <>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Teachers"
          subtitle="Manage teachers and assign sections."
          action={
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => openAssignModal()}>
                Assign section
              </Button>
              <Button onClick={() => setAddModalOpen(true)}>Add teacher</Button>
            </div>
          }
        />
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
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            aria-label="Search teachers"
          />
        </div>
        <TeachersTable
          teachers={teachers}
          isLoading={isLoading}
          isError={isError}
          onAssignSection={openAssignModal}
        />
      </div>

      <Modal open={addModalOpen} onClose={() => setAddModalOpen(false)} title="Add teacher">
        <AddTeacherForm onSuccess={handleAddSuccess} onError={handleAddError} />
      </Modal>

      <AssignSectionModal
        open={assignModalOpen}
        onClose={() => {
          setAssignModalOpen(false);
          setSelectedTeacher(null);
        }}
        preselectedTeacher={selectedTeacher}
      />
    </>
  );
}
