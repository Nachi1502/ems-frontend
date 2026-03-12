"use client";

import Link from "next/link";
import { PageContainer, PageHeader, Card } from "@/components/ui";

export default function ReportsPage() {
  return (
    <PageContainer>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Reports"
          subtitle="View attendance, fees, and marks summaries."
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <Link href="/reports/attendance">
            <Card className="cursor-pointer p-6 transition-colors hover:bg-background/80">
              <h3 className="font-semibold text-foreground">Attendance summary</h3>
              <p className="mt-1 text-sm text-foreground-muted">
                View attendance aggregates by section and date range.
              </p>
            </Card>
          </Link>
          <Link href="/reports/fees">
            <Card className="cursor-pointer p-6 transition-colors hover:bg-background/80">
              <h3 className="font-semibold text-foreground">Fees summary</h3>
              <p className="mt-1 text-sm text-foreground-muted">
                View fee aggregates by class.
              </p>
            </Card>
          </Link>
          <Link href="/reports/marks">
            <Card className="cursor-pointer p-6 transition-colors hover:bg-background/80">
              <h3 className="font-semibold text-foreground">Marks summary</h3>
              <p className="mt-1 text-sm text-foreground-muted">
                View marks aggregates by exam.
              </p>
            </Card>
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
