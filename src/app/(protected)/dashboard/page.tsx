import { PageContainer, PageHeader } from "@/components/ui";
import { DashboardSummary } from "./dashboard-summary";

export default function DashboardPage() {
  return (
    <PageContainer>
      <div className="flex flex-col gap-6">
        <PageHeader title="Dashboard" subtitle="Welcome to EMS." />
        <DashboardSummary />
      </div>
    </PageContainer>
  );
}
