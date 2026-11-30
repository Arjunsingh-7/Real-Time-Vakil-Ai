import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/dal";
import { DaysCalculator } from "@/components/calculators/days-calculator";
import { ToolHeader } from "@/components/calculators/tool-header";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/app/page-skeleton";

export const metadata: Metadata = { title: "Days and dates" };

async function DaysToolPageContent() {
  await requireUser("/app/tools/days");
  return (
    <div>
      <ToolHeader
        slug="days"
        title="Days and dates"
        description="Count the days between two dates, or find the date a number of days, months or years away."
      />
      <DaysCalculator />
    </div>
  );
}

// Opens instantly on a tap: the session check and data stream in behind the
// skeleton instead of holding the navigation until the server answers.
export default function DaysToolPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DaysToolPageContent />
    </Suspense>
  );
}
