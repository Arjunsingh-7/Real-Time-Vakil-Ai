import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq, inArray } from "drizzle-orm";
import { ArrowLeft, History, Lock, PencilLine } from "lucide-react";
import { requireAdminPage } from "@/lib/admin/guard";
import { db } from "@/lib/db";
import { advocateProfileRevisions, advocateProfiles, user as userTable } from "@/lib/db/schema";
import { Badge, Card, PageHeader } from "@/components/ui/display";
import { AdvocateForm } from "@/components/settings/advocate-form";
import { VerificationActions } from "@/components/admin/verification-actions";
import { PROFILE_FIELD_LABEL, REVISION_CHANGE_LABEL } from "@/lib/directory/advocate-profile";
import { formatDate, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Advocate details and history" };

const changeTone: Record<string, "info" | "success" | "danger" | "warning" | "neutral" | "accent"> = {
  submitted: "info",
  edited: "accent",
  preferences: "neutral",
  verified: "success",
  rejected: "danger",
  reset: "warning",
};

// Reviewer fields are shown through the change itself (Verified / Rejected).
const HIDDEN_DIFF_FIELDS = new Set(["verified_by", "verified_at", "created_at", "updated_at", "user_id"]);

function show(v: unknown): string {
  if (v === null || v === undefined || v === "") return "—";
  if (Array.isArray(v)) return v.length ? v.join(", ") : "—";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  return String(v);
}

export default async function AdvocateDetailPage({ params }: { params: Promise<{ userId: string }> }) {
  await requireAdminPage();
  const { userId } = await params;

  const [profile] = await db
    .select({
      profile: advocateProfiles,
      email: userTable.email,
      accountName: userTable.name,
      emailVerified: userTable.emailVerified,
    })
    .from(advocateProfiles)
    .innerJoin(userTable, eq(userTable.id, advocateProfiles.userId))
    .where(eq(advocateProfiles.userId, userId))
    .limit(1);
  if (!profile) notFound();
  const p = profile.profile;

  const revisions = await db
    .select()
    .from(advocateProfileRevisions)
    .where(eq(advocateProfileRevisions.userId, userId))
    .orderBy(asc(advocateProfileRevisions.version));

  const actorIds = [...new Set(revisions.map((r) => r.actorId).filter((v): v is string => Boolean(v)))];
  const actors = actorIds.length ? await db.select({ id: userTable.id, name: userTable.name }).from(userTable).where(inArray(userTable.id, actorIds)) : [];
  const actorName = new Map(actors.map((a) => [a.id, a.name]));

  const history = revisions
    .map((r, i) => {
      const before = (i > 0 ? revisions[i - 1].snapshot : null) as Record<string, unknown> | null;
      const after = r.snapshot as Record<string, unknown>;
      const diffs = before
        ? r.changedFields
            .filter((f) => !HIDDEN_DIFF_FIELDS.has(f))
            .map((f) => ({ field: PROFILE_FIELD_LABEL[f] ?? f, from: show(before[f]), to: show(after[f]) }))
        : [];
      return { ...r, diffs };
    })
    .reverse();

  return (
    <div className="space-y-6">
      <Link href={`/admin/verifications?status=${p.verificationStatus}`} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> Advocate verification
      </Link>
      <PageHeader
        title={p.displayName}
        description={
          <>
            Account: {profile.accountName} · {profile.email}{" "}
            {profile.emailVerified ? <Badge tone="success">email verified</Badge> : <Badge tone="warning">email unverified</Badge>}
          </>
        }
        actions={<VerificationActions userId={p.userId} name={p.displayName} mode={p.verificationStatus as "pending" | "verified" | "rejected"} />}
      />

      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Badge tone={p.verificationStatus === "verified" ? "success" : p.verificationStatus === "rejected" ? "danger" : "warning"} dot>
            {p.verificationStatus}
          </Badge>
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <Lock className="size-3.5" aria-hidden /> The advocate cannot edit these details; only admins can, with a reason.
          </span>
        </div>
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {(
            [
              ["Enrolment number", <span key="e" className="font-mono">{p.enrolmentNo}</span>],
              ["State Bar Council", p.stateBarCouncil],
              ["Year of enrolment", p.enrolmentYear ?? "—"],
              ["Location", [p.city, p.state].filter(Boolean).join(", ") || "—"],
              ["Practice areas", p.practiceAreas.join(", ") || "—"],
              ["Languages", p.languages.join(", ") || "—"],
            ] as [string, React.ReactNode][]
          ).map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-muted">{label}</dt>
              <dd className="break-words text-ink">{value}</dd>
            </div>
          ))}
          <div className="sm:col-span-2 lg:col-span-3">
            <dt className="text-muted">Courts</dt>
            <dd className="text-ink">{p.courts.join(" · ") || "—"}</dd>
          </div>
          {p.bio ? (
            <div className="sm:col-span-2 lg:col-span-3">
              <dt className="text-muted">About</dt>
              <dd className="whitespace-pre-line text-ink-2">{p.bio}</dd>
            </div>
          ) : null}
        </dl>
        <p className="mt-4 text-xs text-muted">
          Submitted {formatDateTime(p.createdAt)} · last changed {formatDateTime(p.updatedAt)} · {p.isListed ? "wants to be listed" : "not listed"} ·{" "}
          {p.acceptsConsultations ? "accepts consultations" : "no consultations"}
          {p.verifiedAt ? ` · verified ${formatDate(p.verifiedAt)}` : ""}
        </p>
        {p.rejectionReason ? <p className="mt-2 text-sm text-danger">Reason given: {p.rejectionReason}</p> : null}
      </Card>

      <Card className="overflow-hidden">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center gap-2 p-5 font-semibold text-ink [&::-webkit-details-marker]:hidden">
            <PencilLine className="size-4 text-muted" aria-hidden /> Correct details
            <span className="ml-auto text-sm font-normal text-muted group-open:hidden">Open</span>
          </summary>
          <div className="border-t border-border p-5">
            <p className="mb-5 text-sm text-muted">
              Only correct details the advocate has proved, for example with a copy of the Bar Council ID card. The change and your reason are
              saved as a new version below, and the advocate is not notified automatically.
            </p>
            <AdvocateForm
              mode="admin"
              userId={p.userId}
              status={p.verificationStatus}
              defaults={{
                displayName: p.displayName,
                enrolmentNo: p.enrolmentNo,
                stateBarCouncil: p.stateBarCouncil,
                enrolmentYear: p.enrolmentYear,
                practiceAreas: p.practiceAreas,
                courts: p.courts,
                languages: p.languages,
                city: p.city ?? "",
                state: p.state ?? "",
                bio: p.bio ?? "",
                isListed: p.isListed,
                acceptsConsultations: p.acceptsConsultations,
              }}
            />
          </div>
        </details>
      </Card>

      <section>
        <h2 className="mb-3 flex items-center gap-2 font-semibold text-ink">
          <History className="size-4 text-muted" aria-hidden /> Version history
          <span className="text-sm font-normal text-muted">({revisions.length})</span>
        </h2>
        {history.length === 0 ? (
          <p className="text-sm text-muted">No versions recorded yet.</p>
        ) : (
          <ol className="space-y-3">
            {history.map((r) => (
              <li key={r.id} className="rounded-lg border border-border bg-surface p-4">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-mono text-xs text-muted">v{r.version}</span>
                  <Badge tone={changeTone[r.change] ?? "neutral"} dot>
                    {REVISION_CHANGE_LABEL[r.change] ?? r.change}
                  </Badge>
                  <span className="text-ink-2">
                    by {r.actorId ? (actorName.get(r.actorId) ?? "deleted account") : "system"} ({r.actorRole})
                  </span>
                  <span className="ml-auto text-xs text-muted tabular-nums">{formatDateTime(r.createdAt)}</span>
                </div>
                {r.note ? <p className="mt-2 text-sm text-ink-2">“{r.note}”</p> : null}
                {r.diffs.length > 0 ? (
                  <dl className="mt-3 grid gap-1.5 text-sm">
                    {r.diffs.map((d) => (
                      <div key={d.field} className="grid grid-cols-1 gap-x-3 sm:grid-cols-[11rem_1fr]">
                        <dt className="text-muted">{d.field}</dt>
                        <dd className="min-w-0 break-words text-ink">
                          <span className="text-danger line-through decoration-1">{d.from}</span> <span aria-hidden>→</span>{" "}
                          <span className="sr-only">changed to</span>
                          <span className="text-success">{d.to}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
