"use client";

import Link from "next/link";
import { PageContainer, PageHeader, Card } from "@/components/ui";
import { AddExamForm } from "@/features/exams/add-exam-form";
import { useToast } from "@/components/ui";

export default function NewExamPage() {
  const { toast, error: showError } = useToast();

  function handleSuccess() {
    toast("Exam created.", "success");
    window.location.href = "/exams";
  }

  function handleError(message: string) {
    showError(message);
  }

  return (
    <PageContainer>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Create exam"
          subtitle="Define a new exam and assign subjects."
          action={
            <Link
              href="/exams"
              className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-foreground hover:bg-background/80"
            >
              ← Back
            </Link>
          }
        />
        <Card className="max-w-2xl">
          <AddExamForm onSuccess={handleSuccess} onError={handleError} />
        </Card>
      </div>
    </PageContainer>
  );
}
