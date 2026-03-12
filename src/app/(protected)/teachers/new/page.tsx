"use client";

import Link from "next/link";
import { PageContainer, PageHeader, Button, Card } from "@/components/ui";
import { AddTeacherForm } from "@/features/teachers/add-teacher-form";
import { useToast } from "@/components/ui";

export default function NewTeacherPage() {
  const { toast, error: showError } = useToast();

  function handleSuccess() {
    toast("Teacher added successfully.", "success");
    window.location.href = "/teachers";
  }

  function handleError(message: string) {
    showError(message);
  }

  return (
    <PageContainer>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Add teacher"
          subtitle="Register a new teacher. User ID must be an existing user's UUID."
          action={
            <Link
              href="/teachers"
              className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-foreground hover:bg-background/80"
            >
              ← Back to teachers
            </Link>
          }
        />
        <Card className="max-w-2xl">
          <AddTeacherForm onSuccess={handleSuccess} onError={handleError} />
        </Card>
      </div>
    </PageContainer>
  );
}
