"use client";

import { useState, useEffect, useMemo } from "react";
import {
  PageHeader,
  Button,
  Card,
  Modal,
  useToast,
  Skeleton,
} from "@/components/ui";
import { useEvents, useCreateEvent } from "./hooks";
import { selectClass } from "@/lib/form-styles";
import type { CalendarEvent } from "@/types/calendar";

const EVENT_TYPE_LABELS: Record<string, string> = {
  EVENT: "Event",
  HOLIDAY: "Holiday",
  EXAM: "Exam",
};

const TYPE_COLORS: Record<string, string> = {
  EVENT: "bg-blue-500/20 border-blue-500/50",
  HOLIDAY: "bg-amber-500/20 border-amber-500/50",
  EXAM: "bg-purple-500/20 border-purple-500/50",
};

export function CalendarView() {
  const { toast, error: showError } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const [typeFilter, setTypeFilter] = useState<string>("");

  const startOfMonth = `${month}-01`;
  const endOfMonth = new Date(
    parseInt(month.slice(0, 4), 10),
    parseInt(month.slice(5, 7), 10),
    0
  )
    .toISOString()
    .slice(0, 10);

  const { data, isLoading, isError } = useEvents({
    from: startOfMonth,
    to: endOfMonth,
    type: typeFilter || undefined,
    limit: 200,
  });

  const createEventMutation = useCreateEvent();

  useEffect(() => {
    if (isError) showError("Failed to load events.");
  }, [isError, showError]);

  const events = data?.data ?? [];
  const byDate = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    events.forEach((e) => {
      const d = e.date?.slice(0, 10) ?? "";
      if (!map[d]) map[d] = [];
      map[d].push(e);
    });
    return map;
  }, [events]);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const title = (form.elements.namedItem("title") as HTMLInputElement)?.value;
    const date = (form.elements.namedItem("date") as HTMLInputElement)?.value;
    const type = (form.elements.namedItem("type") as HTMLSelectElement)?.value;
    if (!title || !date || !type) return;
    try {
      await createEventMutation.mutateAsync({ title, date, type });
      toast("Event created.", "success");
      setModalOpen(false);
    } catch {
      showError("Failed to create event.");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Calendar"
        subtitle="View events, holidays, and exams."
        action={
          <Button onClick={() => setModalOpen(true)}>Add event</Button>
        }
      />
      <Card>
        <div className="mb-4 flex flex-wrap gap-4">
          <div>
            <label className="mb-1 block text-xs text-foreground-muted">Month</label>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className={selectClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-foreground-muted">Type</label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className={selectClass}
            >
              <option value="">All</option>
              {Object.entries(EVENT_TYPE_LABELS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>
        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : events.length === 0 ? (
          <p className="py-12 text-center text-sm text-foreground-muted">
            No events in this period.
          </p>
        ) : (
          <div className="space-y-4">
            {Object.entries(byDate)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([date, evs]) => (
                <div key={date} className="border-b border-border pb-4 last:border-0">
                  <h3 className="mb-2 font-medium text-foreground">
                    {new Date(date).toLocaleDateString(undefined, {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {evs.map((ev) => (
                      <div
                        key={ev.id}
                        className={`rounded-lg border px-3 py-2 text-sm ${TYPE_COLORS[ev.type] ?? "bg-background"}`}
                      >
                        <span className="font-medium">{ev.title}</span>
                        <span className="ml-2 text-foreground-muted">
                          ({EVENT_TYPE_LABELS[ev.type] ?? ev.type})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add event">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Title</label>
            <input
              name="title"
              required
              placeholder="Event title"
              className={selectClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Date</label>
            <input name="date" type="date" required className={selectClass} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Type</label>
            <select name="type" required className={selectClass}>
              {Object.entries(EVENT_TYPE_LABELS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createEventMutation.isPending}>
              Add
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
