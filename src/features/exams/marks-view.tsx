"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  PageHeader,
  Button,
  Card,
  Modal,
  Input,
  useToast,
  Skeleton,
} from "@/components/ui";
import { useExam, useAddExamSubject, useEnterMarks, usePostMarks } from "./hooks";
import { useActiveAcademicYear, useClasses, useSections } from "../attendance/hooks";
import { useSectionStudents } from "../attendance/hooks";
import { useSubjects } from "../subjects/hooks";
import { selectClass } from "@/lib/form-styles";
import { getStudentFullName } from "@/types/students";
import type { ExamSubject } from "@/types/exams";

interface MarksViewProps {
  examId: string;
}

export function MarksView({ examId }: MarksViewProps) {
  const { toast, error: showError } = useToast();
  const { data: exam, isLoading: examLoading, isError: examError } = useExam(examId);
  const addSubjectMutation = useAddExamSubject(examId);
  const enterMarksMutation = useEnterMarks();
  const postMarksMutation = usePostMarks();

  const [addSubjectModalOpen, setAddSubjectModalOpen] = useState(false);
  const [activeExamSubjectId, setActiveExamSubjectId] = useState<string | null>(null);
  const [marksByStudent, setMarksByStudent] = useState<Record<string, { marks: number; maxMarks: number }>>({});

  const { data: activeYear } = useActiveAcademicYear();
  const { data: classesData } = useClasses(activeYear?.id);
  const classes = classesData?.data ?? [];
  const [classId, setClassId] = useState("");
  const { data: sectionsData } = useSections(classId || undefined);
  const sections = sectionsData?.data ?? [];
  const [sectionId, setSectionId] = useState("");
  const { data: subjectsData } = useSubjects({ limit: 200 });
  const subjects = subjectsData?.data ?? [];

  const activeExamSubject = exam?.examSubjects?.find((es) => es.id === activeExamSubjectId);
  const { data: students = [] } = useSectionStudents(
    activeExamSubject?.sectionId || undefined
  );

  useEffect(() => {
    if (examError) showError("Failed to load exam.");
  }, [examError, showError]);

  useEffect(() => {
    if (activeExamSubject && students.length) {
      const next: Record<string, { marks: number; maxMarks: number }> = {};
      students.forEach((s) => {
        next[s.id] = marksByStudent[s.id] ?? { marks: 0, maxMarks: 100 };
      });
      setMarksByStudent(next);
    } else {
      setMarksByStudent({});
    }
  }, [activeExamSubject?.id, students]);

  async function handleAddSubject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const subId = (form.elements.namedItem("subjectId") as HTMLSelectElement)?.value;
    const secId = (form.elements.namedItem("sectionId") as HTMLSelectElement)?.value;
    if (!subId || !secId) return;
    try {
      await addSubjectMutation.mutateAsync({ subjectId: subId, sectionId: secId });
      toast("Subject assigned.", "success");
      setAddSubjectModalOpen(false);
      setClassId("");
      setSectionId("");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : null;
      showError(typeof msg === "string" ? msg : "Failed to add subject.");
    }
  }

  async function handleSubmitMarks() {
    if (!activeExamSubjectId) return;
    const records = students.map((s) => {
      const m = marksByStudent[s.id] ?? { marks: 0, maxMarks: 100 };
      return { studentId: s.id, marks: m.marks, maxMarks: m.maxMarks };
    });
    try {
      await enterMarksMutation.mutateAsync({ examSubjectId: activeExamSubjectId, records });
      toast("Marks saved.", "success");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : null;
      showError(typeof msg === "string" ? msg : "Failed to save marks.");
    }
  }

  async function handlePostMarks() {
    try {
      await postMarksMutation.mutateAsync(examId);
      toast("Marks posted.", "success");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : null;
      showError(typeof msg === "string" ? msg : "Failed to post marks.");
    }
  }

  if (examLoading || !exam) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`${exam.name} — Marks`}
        subtitle={`${exam.academicYear?.name ?? ""} • ${exam.startDate?.slice(0, 10)} – ${exam.endDate?.slice(0, 10)} • ${exam.status}`}
        action={
          <div className="flex gap-2">
            <Link
              href="/exams"
              className="inline-flex items-center rounded-xl px-4 py-2 text-sm font-medium text-foreground hover:bg-background/80"
            >
              ← Back
            </Link>
            {exam.status === "DRAFT" && (
              <Button
                variant="secondary"
                onClick={() => setAddSubjectModalOpen(true)}
              >
                Assign subject
              </Button>
            )}
            {exam.status === "DRAFT" && (
              <Button
                onClick={handlePostMarks}
                isLoading={postMarksMutation.isPending}
              >
                Post marks
              </Button>
            )}
          </div>
        }
      />

      <Card>
        <h2 className="mb-4 text-sm font-semibold text-foreground">
          Exam subjects
        </h2>
        {!exam.examSubjects?.length ? (
          <p className="py-4 text-sm text-foreground-muted">
            No subjects assigned. Add one to enter marks.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {exam.examSubjects.map((es) => (
              <button
                key={es.id}
                type="button"
                onClick={() => setActiveExamSubjectId(es.id)}
                className={`rounded-lg border px-3 py-2 text-sm ${
                  activeExamSubjectId === es.id
                    ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                    : "border-border hover:bg-background/80"
                }`}
              >
                {es.subject?.name} — {es.section?.name ?? es.sectionId}
              </button>
            ))}
          </div>
        )}
      </Card>

      {activeExamSubject && (
        <Card>
          <h2 className="mb-4 text-sm font-semibold">
            Enter marks: {activeExamSubject.subject?.name} —{" "}
            {activeExamSubject.section?.name}
          </h2>
          {students.length === 0 ? (
            <p className="py-4 text-sm text-foreground-muted">
              No students in this section.
            </p>
          ) : (
            <div className="space-y-4">
              <ul className="divide-y divide-border">
                {students.map((s) => (
                  <li
                    key={s.id}
                    className="flex flex-wrap items-center gap-4 py-3 first:pt-0"
                  >
                    <span className="min-w-[140px] font-medium">
                      {getStudentFullName(s)}
                    </span>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min={0}
                        step={0.01}
                        placeholder="Marks"
                        value={marksByStudent[s.id]?.marks ?? ""}
                        onChange={(e) =>
                          setMarksByStudent((prev) => ({
                            ...prev,
                            [s.id]: {
                              ...(prev[s.id] ?? { marks: 0, maxMarks: 100 }),
                              marks: parseFloat(e.target.value) || 0,
                            },
                          }))
                        }
                        className="w-24"
                      />
                      <span>/</span>
                      <Input
                        type="number"
                        min={1}
                        step={1}
                        placeholder="Max"
                        value={marksByStudent[s.id]?.maxMarks ?? ""}
                        onChange={(e) =>
                          setMarksByStudent((prev) => ({
                            ...prev,
                            [s.id]: {
                              ...(prev[s.id] ?? { marks: 0, maxMarks: 100 }),
                              maxMarks: parseFloat(e.target.value) || 100,
                            },
                          }))
                        }
                        className="w-20"
                      />
                    </div>
                  </li>
                ))}
              </ul>
              <div className="flex justify-end border-t border-border pt-4">
                <Button
                  onClick={handleSubmitMarks}
                  isLoading={enterMarksMutation.isPending}
                >
                  Save marks
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      <Modal
        open={addSubjectModalOpen}
        onClose={() => setAddSubjectModalOpen(false)}
        title="Assign subject to exam"
      >
        <form onSubmit={handleAddSubject} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Class</label>
            <select
              name="classId"
              value={classId}
              onChange={(e) => {
                setClassId(e.target.value);
                setSectionId("");
              }}
              className={selectClass}
            >
              <option value="">Select class</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Section</label>
            <select
              name="sectionId"
              value={sectionId}
              onChange={(e) => setSectionId(e.target.value)}
              className={selectClass}
              disabled={!classId}
            >
              <option value="">Select section</option>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Subject</label>
            <select name="subjectId" className={selectClass}>
              <option value="">Select subject</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} {s.code ? `(${s.code})` : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setAddSubjectModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={addSubjectMutation.isPending}>
              Assign
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
