import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/dal";
import { loadDraftBundle } from "@/lib/drafting/queries";
import { features } from "@/lib/env";
import { DraftEditor } from "@/components/drafting/draft-editor";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/app/page-skeleton";

export const metadata: Metadata = { title: "Draft" };

// AI assist runs as a server action on this page; drafting with the pro model can take a while.
export const maxDuration = 120;

async function DraftPageContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/app/drafts/${id}`);
  const bundle = await loadDraftBundle(user.id, id, { versions: true, matters: true });
  if (!bundle) notFound();

  return (
    <DraftEditor
      key={bundle.draft.id}
      draft={bundle.draft}
      template={bundle.template}
      versions={bundle.versions}
      matters={bundle.matters}
      aiEnabled={features.ai}
    />
  );
}

// Opens instantly on a tap: the session check and data stream in behind the
// skeleton instead of holding the navigation until the server answers.
export default function DraftPage(props: React.ComponentProps<typeof DraftPageContent>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DraftPageContent {...props} />
    </Suspense>
  );
}
