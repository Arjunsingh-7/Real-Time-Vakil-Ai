import type { Metadata } from "next";
import Link from "next/link";
import { asc, eq, isNull, or } from "drizzle-orm";
import { Bot, Plus } from "lucide-react";
import { requireUser } from "@/lib/auth/dal";
import { withUser } from "@/lib/db";
import { assistants, prompts } from "@/lib/db/schema";
import { Badge, EmptyState, PageHeader } from "@/components/ui/display";
import { Button } from "@/components/ui/button";
import { PromptManager } from "@/components/assistants/prompt-manager";
import { AssistantsTabs } from "@/components/assistants/assistants-tabs";
import { formatDate } from "@/lib/utils";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/app/page-skeleton";

export const metadata: Metadata = { title: "My assistants" };

const tierLabel: Record<string, string> = { fast: "Fast", standard: "Standard", pro: "Deep" };

async function AssistantsPageContent({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser("/app/assistants");
  const sp = await searchParams;
  // ?new=1 opens the New prompt form: the button links here, so it works even
  // when tapped before the page's script has loaded.
  const startNew = sp.new === "1";
  const tab = sp.tab === "prompts" || startNew ? "prompts" : "assistants";
  const data = await withUser(user.id, async (tx) => ({
    assistants: await tx.select().from(assistants).orderBy(asc(assistants.name)),
    prompts: await tx
      .select({ id: prompts.id, title: prompts.title, body: prompts.body, category: prompts.category, ownerId: prompts.ownerId })
      .from(prompts)
      .where(or(isNull(prompts.ownerId), eq(prompts.ownerId, user.id)))
      .orderBy(asc(prompts.category), asc(prompts.title)),
  }));

  const assistantsPanel = (
    <section aria-label="Your assistants">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-semibold text-ink">Your assistants</h2>
        <Button asChild size="sm">
          <Link href="/app/assistants/new">
            <Plus /> New assistant
          </Link>
        </Button>
      </div>
      {data.assistants.length === 0 ? (
        <EmptyState
          icon={Bot}
          title="No assistants yet"
          description="An assistant remembers how you like to work: a bail-drafting helper, a contract reviewer for your clients, a Hindi explainer."
          action={
            <Button asChild>
              <Link href="/app/assistants/new">
                <Plus /> Create your first assistant
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {data.assistants.map((a) => (
            <Link key={a.id} href={`/app/assistants/${a.id}`} className="group rounded-lg border border-border bg-surface p-4 shadow-sm transition-shadow hover:shadow-md">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <Bot className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink group-hover:text-primary">{a.name}</p>
                  <p className="text-xs text-muted">v{a.version} · updated {formatDate(a.updatedAt)}</p>
                </div>
              </div>
              {a.description ? <p className="mt-3 line-clamp-2 text-sm text-muted">{a.description}</p> : null}
              <div className="mt-3 flex gap-1.5">
                <Badge>{tierLabel[a.modelTier] ?? a.modelTier}</Badge>
                {a.knowledgeDocumentIds.length > 0 ? <Badge tone="info">{a.knowledgeDocumentIds.length} files</Badge> : null}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );

  return (
    <>
      <PageHeader
        eyebrow="AI & research"
        icon={Bot}
        title="My assistants"
        description="Build your own assistants with standing instructions and knowledge files, and keep a library of prompts you reuse."
      />
      <AssistantsTabs
        initialTab={tab}
        counts={{ assistants: data.assistants.length, prompts: data.prompts.length }}
        assistantsPanel={assistantsPanel}
        promptsPanel={<PromptManager startNew={startNew} prompts={data.prompts.map((p) => ({ ...p, mine: p.ownerId === user.id }))} />}
      />
    </>
  );
}

// Opens instantly on a tap: the session check and data stream in behind the
// skeleton instead of holding the navigation until the server answers.
export default function AssistantsPage(props: React.ComponentProps<typeof AssistantsPageContent>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AssistantsPageContent {...props} />
    </Suspense>
  );
}
