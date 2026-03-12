"use client";

import { useState } from "react";
import {
  PageHeader,
  Button,
  Card,
  Modal,
  useToast,
  Skeleton,
} from "@/components/ui";
import {
  usePeriods,
  useCreatePeriod,
  useCreateTimetableEntry,
  useTimetableBySection,
  useTimetableByTeacher,
} from "./hooks";
import { useActiveAcademicYear, useClasses, useSections } from "../attendance/hooks";
import { useSubjects } from "../subjects/hooks";
import { useTeachers } from "../teachers/hooks";
import { selectClass } from "@/lib/form-styles";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function TimetableView() {
  const { toast, error: showError } = useToast();
  const [viewMode, setViewMode] = useState<"section" | "teacher">("section");
  const [sectionId, setSectionId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [periodModalOpen, setPeriodModalOpen] = useState(false);
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [entryFormClassId, setEntryFormClassId] = useState("");

  const { data: activeYear } = useActiveAcademicYear();
  const { data: classesData } = useClasses(activeYear?.id);
  const classes = classesData?.data ?? [];
  const [classId, setClassId] = useState("");
  const { data: sectionsData } = useSections(classId || undefined);
  const sections = sectionsData?.data ?? [];
  const { data: entryFormSectionsData } = useSections(entryFormClassId || undefined);
  const entryFormSections = entryFormSectionsData?.data ?? [];
  const { data: teachersData } = useTeachers({ limit: 200 });
  const teachers = teachersData?.data ?? [];
  const { data: subjectsData } = useSubjects({ limit: 200 });
  const subjects = subjectsData?.data ?? [];
  const { data: periodsData } = usePeriods({ limit: 50 });
  const periods = periodsData?.data ?? [];

  const { data: sectionTimetable, isLoading: sectionLoading } =
    useTimetableBySection(viewMode === "section" ? sectionId : undefined);
  const { data: teacherTimetable, isLoading: teacherLoading } =
    useTimetableByTeacher(viewMode === "teacher" ? teacherId : undefined);

  const createPeriod = useCreatePeriod();
  const createEntry = useCreateTimetableEntry();

  const entries =
    viewMode === "section"
      ? sectionTimetable?.entries ?? []
      : teacherTimetable?.entries ?? [];
  const isLoading =
    viewMode === "section" ? sectionLoading : teacherLoading;

  async function handleAddPeriod(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const name = (form.elements.namedItem("name") as HTMLInputElement)?.value;
    const startTime = (form.elements.namedItem("startTime") as HTMLInputElement)?.value;
    const endTime = (form.elements.namedItem("endTime") as HTMLInputElement)?.value;
    if (!name || !startTime || !endTime) return;
    try {
      await createPeriod.mutateAsync({ name, startTime, endTime });
      toast("Period added.", "success");
      setPeriodModalOpen(false);
    } catch {
      showError("Failed to add period.");
    }
  }

  async function handleAddEntry(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const payload = {
      sectionId: (form.elements.namedItem("sectionId") as HTMLSelectElement)?.value,
      subjectId: (form.elements.namedItem("subjectId") as HTMLSelectElement)?.value,
      teacherId: (form.elements.namedItem("teacherId") as HTMLSelectElement)?.value,
      periodId: (form.elements.namedItem("periodId") as HTMLSelectElement)?.value,
      dayOfWeek: parseInt(
        (form.elements.namedItem("dayOfWeek") as HTMLSelectElement)?.value ?? "0",
        10
      ),
    };
    if (!payload.sectionId || !payload.subjectId || !payload.teacherId || !payload.periodId) {
      showError("All fields are required.");
      return;
    }
    try {
      await createEntry.mutateAsync(payload);
      toast("Timetable entry added.", "success");
      setEntryModalOpen(false);
    } catch {
      showError("Failed to add entry.");
    }
  }

  const grid = buildGrid(entries, periods);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Timetable"
        subtitle="Manage periods and view timetable by section or teacher."
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setPeriodModalOpen(true)}>
              Add period
            </Button>
            <Button variant="secondary" onClick={() => setEntryModalOpen(true)}>
              Add entry
            </Button>
          </div>
        }
      />

      <Card>
        <div className="mb-4 flex gap-2">
          <button
            type="button"
            onClick={() => setViewMode("section")}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              viewMode === "section"
                ? "bg-[var(--primary)]/10 text-[var(--primary)]"
                : "hover:bg-background/80"
            }`}
          >
            By section
          </button>
          <button
            type="button"
            onClick={() => setViewMode("teacher")}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              viewMode === "teacher"
                ? "bg-[var(--primary)]/10 text-[var(--primary)]"
                : "hover:bg-background/80"
            }`}
          >
            By teacher
          </button>
        </div>
        {viewMode === "section" && (
          <div className="mb-4 flex gap-4">
            <div>
              <label className="mb-1 block text-xs text-foreground-muted">
                Class
              </label>
              <select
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
              <label className="mb-1 block text-xs text-foreground-muted">
                Section
              </label>
              <select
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
          </div>
        )}
        {viewMode === "teacher" && (
          <div className="mb-4">
            <label className="mb-1 block text-xs text-foreground-muted">
              Teacher
            </label>
            <select
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value)}
              className={selectClass}
            >
              <option value="">Select teacher</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.user?.firstName} {t.user?.lastName} ({t.user?.email})
                </option>
              ))}
            </select>
          </div>
        )}
        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : (viewMode === "section" && !sectionId) ||
          (viewMode === "teacher" && !teacherId) ? (
          <p className="py-8 text-center text-sm text-foreground-muted">
            Select {viewMode === "section" ? "class and section" : "teacher"} to
            view timetable.
          </p>
        ) : periods.length === 0 ? (
          <p className="py-8 text-center text-sm text-foreground-muted">
            No periods defined. Add periods first.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="p-2 text-left font-medium">Period</th>
                  {DAYS.map((d, i) => (
                    <th key={d} className="p-2 text-center font-medium">
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {periods.map((p) => (
                  <tr key={p.id} className="border-b border-border">
                    <td className="p-2 font-medium">
                      {p.name}
                      <br />
                      <span className="text-xs text-foreground-muted">
                        {p.startTime}–{p.endTime}
                      </span>
                    </td>
                    {DAYS.map((_, dow) => (
                      <td key={dow} className="p-2">
                        {grid[p.id]?.[dow] ? (
                          <div className="rounded border border-border bg-background/50 p-2 text-center">
                            <span className="font-medium">
                              {grid[p.id][dow].subject}
                            </span>
                            {grid[p.id][dow].teacher && (
                              <span className="block text-xs text-foreground-muted">
                                {grid[p.id][dow].teacher}
                              </span>
                            )}
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={periodModalOpen} onClose={() => setPeriodModalOpen(false)} title="Add period">
        <form onSubmit={handleAddPeriod} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Name</label>
            <input
              name="name"
              required
              placeholder="e.g. Period 1"
              className={selectClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Start time</label>
            <input
              name="startTime"
              type="time"
              required
              className={selectClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">End time</label>
            <input
              name="endTime"
              type="time"
              required
              className={selectClass}
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button type="button" variant="ghost" onClick={() => setPeriodModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createPeriod.isPending}>
              Add
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={entryModalOpen} onClose={() => setEntryModalOpen(false)} title="Add timetable entry">
        <form onSubmit={handleAddEntry} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Class</label>
            <select
              onChange={(e) => setEntryFormClassId(e.target.value)}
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
            <select name="sectionId" className={selectClass} disabled={!entryFormClassId}>
              <option value="">Select section</option>
              {entryFormSections.map((s) => (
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
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Teacher</label>
            <select name="teacherId" className={selectClass}>
              <option value="">Select teacher</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.user?.firstName} {t.user?.lastName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Period</label>
            <select name="periodId" className={selectClass}>
              <option value="">Select period</option>
              {periods.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.startTime}–{p.endTime})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Day</label>
            <select name="dayOfWeek" className={selectClass}>
              {DAYS.map((d, i) => (
                <option key={d} value={i}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button type="button" variant="ghost" onClick={() => setEntryModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createEntry.isPending}>
              Add
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function buildGrid(
  entries: Array<{
    period?: { id: string };
    dayOfWeek: number;
    subject?: { name: string };
    teacher?: { user?: { firstName?: string; lastName?: string } };
    section?: { name: string };
  }>,
  periods: Array<{ id: string }>
): Record<string, Record<number, { subject: string; teacher?: string }>> {
  const grid: Record<string, Record<number, { subject: string; teacher?: string }>> = {};
  periods.forEach((p) => {
    grid[p.id] = {};
  });
  entries.forEach((e) => {
    const pid = e.period?.id;
    if (!pid) return;
    if (!grid[pid]) grid[pid] = {};
    const teacher = e.teacher?.user
      ? [e.teacher.user.firstName, e.teacher.user.lastName].filter(Boolean).join(" ")
      : undefined;
    grid[pid][e.dayOfWeek] = {
      subject: e.subject?.name ?? "—",
      teacher,
    };
  });
  return grid;
}
