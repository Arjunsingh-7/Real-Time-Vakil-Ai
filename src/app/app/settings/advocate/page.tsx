import type { Metadata } from "next";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { BadgeCheck, Clock, Inbox, Lock, Mail, XCircle } from "lucide-react";
import { requireUser } from "@/lib/auth/dal";
import { withUser } from "@/lib/db";
import { advocateProfiles } from "@/lib/db/schema";
import { Alert, Badge } from "@/components/ui/display";
import { Button } from "@/components/ui/button";
import { AdvocateForm, AdvocatePreferences } from "@/components/settings/advocate-form";
import { SettingsSection } from "@/components/settings/section";
import { supportMailto } from "@/lib/directory/advocate-profile";
import { site } from "@/lib/site";
import { formatDate } from "@/lib/utils";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/app/page-skeleton";

export const metadata: Metadata = { title: "Advocate verification" };

async function AdvocateSettingsPageContent() {
  const user = await requireUser("/app/settings/advocate");
  const [profile] = await withUser(user.id, (tx) =>
    tx.select().from(advocateProfiles).where(eq(advocateProfiles.userId, user.id)).limit(1),
  );

  if (!profile) {
    return (
      <div className="space-y-6">
        <Alert tone="info" title="Are you an enrolled advocate?">
          Verified advocates get a badge, can act as the Lawyer on e-sign envelopes, and can choose to appear in the unranked advocate
          directory and receive consultation requests.
        </Alert>
        <SettingsSection
          title="Apply for verification"
          description="We check these details against the State Bar Council roll. Use the exact name and number on your Bar Council ID card."
        >
          <AdvocateForm mode="submit" />
        </SettingsSection>
      </div>
    );
  }

  const status = profile.verificationStatus;
  const mailto = supportMailto(
    `Advocate profile correction: ${profile.enrolmentNo}`,
    `Hello Vaakil support,\n\nPlease correct my advocate verification details.\n\nEnrolment number: ${profile.enrolmentNo}\nBar Council: ${profile.stateBarCouncil}\nAccount email: ${user.email}\n\nWhat needs to change:\n\n(Attach a copy of your Bar Council ID card.)`,
  );
  const details: [string, React.ReactNode][] = [
    ["Name on the roll", profile.displayName],
    ["Enrolment number", <span key="e" className="font-mono">{profile.enrolmentNo}</span>],
    ["State Bar Council", profile.stateBarCouncil],
    ["Year of enrolment", profile.enrolmentYear ?? "—"],
    ["Practice areas", profile.practiceAreas.join(", ") || "—"],
    ["Languages", profile.languages.join(", ") || "—"],
    ["Courts", profile.courts.join(" · ") || "—"],
    ["Location", [profile.city, profile.state].filter(Boolean).join(", ") || "—"],
  ];

  return (
    <div className="space-y-6">
      <SettingsSection
        title="Verification status"
        actions={
          status === "verified" ? (
            <Button asChild variant="outline" size="sm">
              <Link href="/app/advocates/inbox">
                <Inbox /> Consultation inbox
              </Link>
            </Button>
          ) : null
        }
      >
        {status === "verified" ? (
          <Alert tone="success" title="Verified advocate">
            Verified on {formatDate(profile.verifiedAt)}. {profile.isListed ? "You are listed in the directory." : "You are not listed in the directory."}{" "}
            {profile.acceptsConsultations ? "You accept consultation requests." : "You are not accepting consultation requests."}
          </Alert>
        ) : status === "rejected" ? (
          <Alert tone="danger" title="Not verified">
            <p>{profile.rejectionReason ? `Reason: ${profile.rejectionReason}` : "No reason was given."}</p>
            <p className="mt-1">
              If a detail was wrong, write to <a href={mailto}>{site.supportEmail}</a> with a copy of your Bar Council ID card. We will correct it
              and review your profile again.
            </p>
          </Alert>
        ) : (
          <Alert tone="info" title="Waiting for review">
            Submitted {formatDate(profile.createdAt)}. An administrator checks your enrolment against the State Bar Council roll. You will get an
            email with the result.
          </Alert>
        )}
        <div className="mt-4">
          {status === "verified" ? (
            <Badge tone="success">
              <BadgeCheck /> Verified
            </Badge>
          ) : status === "rejected" ? (
            <Badge tone="danger">
              <XCircle /> Rejected
            </Badge>
          ) : (
            <Badge tone="warning">
              <Clock /> Pending
            </Badge>
          )}
        </div>
      </SettingsSection>

      <SettingsSection
        title={
          <span className="inline-flex items-center gap-2">
            <Lock className="size-4 text-muted" aria-hidden /> Your submitted details
          </span>
        }
        description="Locked after submission. Only the Vaakil support team can change them."
        actions={
          <Button asChild variant="outline" size="sm">
            <a href={mailto}>
              <Mail /> Contact support
            </a>
          </Button>
        }
      >
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-muted">{label}</dt>
              <dd className="mt-0.5 break-words text-ink">{value}</dd>
            </div>
          ))}
          {profile.bio ? (
            <div className="sm:col-span-2">
              <dt className="text-muted">About your practice</dt>
              <dd className="mt-0.5 whitespace-pre-line text-ink-2">{profile.bio}</dd>
            </div>
          ) : null}
        </dl>
        <p className="mt-4 rounded-md border border-border bg-surface-2 px-3 py-2.5 text-sm text-ink-2">
          Your verification details are locked after submission, so they cannot be changed to mislead clients. To correct anything, contact
          our support team at{" "}
          <a href={mailto} className="font-medium">
            {site.supportEmail}
          </a>
          .
        </p>
      </SettingsSection>

      <SettingsSection title="Directory preferences" description="You can change these at any time.">
        <AdvocatePreferences isListed={profile.isListed} acceptsConsultations={profile.acceptsConsultations} />
      </SettingsSection>
    </div>
  );
}

// Opens instantly on a tap: the session check and data stream in behind the
// skeleton instead of holding the navigation until the server answers.
export default function AdvocateSettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdvocateSettingsPageContent />
    </Suspense>
  );
}
