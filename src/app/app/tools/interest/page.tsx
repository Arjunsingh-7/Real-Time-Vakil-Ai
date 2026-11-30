import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/dal";
import { InterestCalculator } from "@/components/calculators/interest-calculator";
import { ToolHeader } from "@/components/calculators/tool-header";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/app/page-skeleton";

export const metadata: Metadata = { title: "Interest calculator" };

async function InterestToolPageContent() {
  await requireUser("/app/tools/interest");
  return (
    <div>
      <ToolHeader
        slug="interest"
        title="Interest calculator"
        description="Simple or compound interest on a principal between two dates, with a period-by-period breakdown."
      />
      <InterestCalculator />
    </div>
  );
}

// Opens instantly on a tap: the session check and data stream in behind the
// skeleton instead of holding the navigation until the server answers.
export default function InterestToolPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <InterestToolPageContent />
    </Suspense>
  );
}
