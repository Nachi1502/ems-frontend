"use client";

import Link from "next/link";
import { PageContainer, PageHeader, Card } from "@/components/ui";
import { AddAnnouncementForm } from "@/features/announcements/add-announcement-form";
import { useToast } from "@/components/ui";

export default function NewAnnouncementPage() {
  const { toast, error: showError } = useToast();

  function handleSuccess() {
    toast("Announcement created.", "success");
    window.location.href = "/announcements";
  }

  return (
    <PageContainer>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Create announcement"
          subtitle="Create an announcement for School, Class, Section, or Staff."
          action={
            <Link
              href="/announcements"
              className="inline-flex items-center rounded-xl px-4 py-2 text-sm font-medium text-foreground hover:bg-background/80"
            >
              ← Back
            </Link>
          }
        />
        <Card className="max-w-2xl">
          <AddAnnouncementForm onSuccess={handleSuccess} onError={showError} />
        </Card>
      </div>
    </PageContainer>
  );
}
