import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/dal";
import { LimitationCalculator } from "@/components/calculators/limitation-calculator";
import { ToolHeader } from "@/components/calculators/tool-header";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/app/page-skeleton";

export const metadata: Metadata = { title: "Limitation calculator" };

async function LimitationToolPageContent() {
  await requireUser("/app/tools/limitation");
  return (
    <div>
      <ToolHeader
        slug="limitation"
        title="Limitation calculator"
        description="Last day for a suit, appeal or application under the Limitation Act, 1963, with the first day excluded, certified-copy time and court closures applied."
      />
      <LimitationCalculator />
    </div>
  );
}

// Opens instantly on a tap: the session check and data stream in behind the
// skeleton instead of holding the navigation until the server answers.
export default function LimitationToolPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LimitationToolPageContent />
    </Suspense>
  );
}
