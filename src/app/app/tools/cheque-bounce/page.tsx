import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/dal";
import { getTemplate } from "@/lib/drafting/catalog";
import { ChequeBounceCalculator } from "@/components/calculators/cheque-bounce-calculator";
import { ToolHeader } from "@/components/calculators/tool-header";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/app/page-skeleton";

export const metadata: Metadata = { title: "Cheque bounce timeline" };

const NOTICE_TEMPLATE = "cheque-bounce-notice-section-138";

async function ChequeBounceToolPageContent() {
  await requireUser("/app/tools/cheque-bounce");
  const template = getTemplate(NOTICE_TEMPLATE);
  return (
    <div>
      <ToolHeader
        slug="cheque-bounce"
        title="Cheque bounce timeline"
        description="Every deadline under s. 138 and s. 142 of the Negotiable Instruments Act, 1881, from presentation to the complaint."
      />
      <ChequeBounceCalculator noticeTemplateHref={template ? `/app/drafts/new?template=${encodeURIComponent(template.slug)}` : null} />
    </div>
  );
}

// Opens instantly on a tap: the session check and data stream in behind the
// skeleton instead of holding the navigation until the server answers.
export default function ChequeBounceToolPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ChequeBounceToolPageContent />
    </Suspense>
  );
}
