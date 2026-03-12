"use client";

import { useState, useDeferredValue, useEffect } from "react";
import {
  PageHeader,
  Button,
  Card,
  Modal,
  useToast,
  TableWrapper,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableBodySkeleton,
} from "@/components/ui";
import { useAnnouncements } from "./hooks";
import { AddAnnouncementForm } from "./add-announcement-form";
import type { Announcement } from "@/types/announcements";

const AUDIENCE_LABELS: Record<string, string> = {
  SCHOOL: "School",
  CLASS: "Class",
  SECTION: "Section",
  STAFF: "Staff",
};

export function AnnouncementsView() {
  const [modalOpen, setModalOpen] = useState(false);
  const [audienceFilter, setAudienceFilter] = useState<string>("");
  const deferredFilter = useDeferredValue(audienceFilter);
  const { toast, error: showError } = useToast();

  const { data, isLoading, isError } = useAnnouncements({
    page: 1,
    limit: 100,
    audienceType: deferredFilter || undefined,
  });

  useEffect(() => {
    if (isError) showError("Failed to load announcements.");
  }, [isError, showError]);

  const announcements = data?.data ?? [];

  function handleAddSuccess() {
    setModalOpen(false);
    toast("Announcement created.", "success");
  }

  return (
    <>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Announcements"
          subtitle="Create and manage announcements for school, class, section, or staff."
          action={
            <Button onClick={() => setModalOpen(true)}>
              Create announcement
            </Button>
          }
        />
        <div className="flex gap-2">
          <select
            value={audienceFilter}
            onChange={(e) => setAudienceFilter(e.target.value)}
            className="flex h-10 rounded-xl border border-[var(--input)] bg-surface px-3 py-2 text-sm"
          >
            <option value="">All audiences</option>
            {Object.entries(AUDIENCE_LABELS).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </div>
        {isLoading ? (
          <Card>
            <TableBodySkeleton rows={5} cols={4} />
          </Card>
        ) : announcements.length === 0 ? (
          <Card className="p-8 text-center text-foreground-muted">
            No announcements yet.
          </Card>
        ) : (
          <TableWrapper>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Audience</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {announcements.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium">{a.title}</TableCell>
                    <TableCell>{AUDIENCE_LABELS[a.audienceType] ?? a.audienceType}</TableCell>
                    <TableCell>
                      {a.createdAt ? new Date(a.createdAt).toLocaleDateString() : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableWrapper>
        )}
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create announcement">
        <AddAnnouncementForm onSuccess={handleAddSuccess} onError={showError} />
      </Modal>
    </>
  );
}
