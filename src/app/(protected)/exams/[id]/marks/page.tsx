"use client";

import { useParams } from "next/navigation";
import { PageContainer } from "@/components/ui";
import { MarksView } from "@/features/exams/marks-view";

export default function ExamMarksPage() {
  const params = useParams();
  const id = params?.id as string | undefined;
  if (!id) return <PageContainer>Invalid exam.</PageContainer>;
  return (
    <PageContainer>
      <MarksView examId={id} />
    </PageContainer>
  );
}
