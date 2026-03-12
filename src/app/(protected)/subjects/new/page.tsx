"use client";

import Link from "next/link";
import { PageContainer, PageHeader, Card } from "@/components/ui";
import { AddSubjectForm } from "@/features/subjects/add-subject-form";
import { useToast } from "@/components/ui";

export default function NewSubjectPage() {
  const { toast, error: showError } = useToast();

  function handleSuccess() {
    toast("Subject added successfully.", "success");
    window.location.href = "/subjects";
  }

  function handleError(message: string) {
    showError(message);
  }

  return (
    <PageContainer>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Add subject"
          subtitle="Create a new curriculum subject."
          action={
            <Link
              href="/subjects"
              className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-foreground hover:bg-background/80"
            >
              ← Back to subjects
            </Link>
          }
        />
        <Card className="max-w-2xl">
          <AddSubjectForm onSuccess={handleSuccess} onError={handleError} />
        </Card>
      </div>
    </PageContainer>
  );
}
