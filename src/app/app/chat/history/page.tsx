import type { Metadata } from "next";
import { History } from "lucide-react";
import { PageHeader } from "@/components/ui/display";
import { ChatHistory } from "@/components/chat/chat-history";
import { requireUser } from "@/lib/auth/dal";
import { listChats } from "@/lib/chat/queries";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/app/page-skeleton";

export const metadata: Metadata = { title: "Conversations" };

async function ChatHistoryPageContent() {
  const user = await requireUser("/app/chat/history");
  const items = await listChats(user.id, 200);
  return (
    <>
      <PageHeader eyebrow="AI & research" icon={History} title="Conversations" description="Your Ask AI history. Pinned conversations stay at the top." />
      <ChatHistory items={items} />
    </>
  );
}

// Opens instantly on a tap: the session check and data stream in behind the
// skeleton instead of holding the navigation until the server answers.
export default function ChatHistoryPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ChatHistoryPageContent />
    </Suspense>
  );
}
