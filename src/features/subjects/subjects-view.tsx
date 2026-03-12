"use client";

import { useState, useDeferredValue, useEffect } from "react";
import {
  PageHeader,
  Button,
  Input,
  Modal,
  useToast,
} from "@/components/ui";
import { useSubjects } from "./hooks";
import { SubjectsTable } from "./subjects-table";
import { AddSubjectForm } from "./add-subject-form";

export function SubjectsView() {
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const deferredSearch = useDeferredValue(search);
  const { toast, error: showError } = useToast();

  const { data, isLoading, isError } = useSubjects({
    search: deferredSearch.trim() || undefined,
    page: 1,
    limit: 100,
  });

  useEffect(() => {
    if (isError) {
      showError("Failed to load subjects. Please try again.");
    }
  }, [isError, showError]);

  const subjects = data?.data ?? [];

  function handleAddSuccess() {
    setModalOpen(false);
    toast("Subject added successfully.", "success");
  }

  function handleAddError(message: string) {
    showError(message);
  }

  return (
    <>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Subjects"
          subtitle="Manage curriculum subjects."
          action={
            <Button onClick={() => setModalOpen(true)}>Add subject</Button>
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
            placeholder="Search subjects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            aria-label="Search subjects"
          />
        </div>
        <SubjectsTable
          subjects={subjects}
          isLoading={isLoading}
          isError={isError}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add subject">
        <AddSubjectForm onSuccess={handleAddSuccess} onError={handleAddError} />
      </Modal>
    </>
  );
}
