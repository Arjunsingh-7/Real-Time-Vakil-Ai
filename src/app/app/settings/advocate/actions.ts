"use server";

import { revalidatePath, updateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/dal";
import { withUser } from "@/lib/db";
import { advocateProfiles } from "@/lib/db/schema";
import { appendAudit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";
import { enforceRateLimit } from "@/lib/rate-limit";
import { fail, ok, toActionError, type ActionResult } from "@/lib/action";
import { PUBLIC_ADVOCATES_TAG } from "@/lib/directory/advocates";
import {
  ADVOCATE_LOCK_NOTE,
  advocateProfileColumns,
  advocateProfileSchema,
  type AdvocateProfileInput,
} from "@/lib/directory/advocate-profile";
import { site } from "@/lib/site";

export type { AdvocateProfileInput };

/**
 * Submit advocate verification details. Allowed once per account: afterwards the
 * details are locked and only an admin can correct them (with a reason, and a
 * new version in the revision history). The database enforces the same rule.
 */
export async function saveAdvocateProfile(input: AdvocateProfileInput): Promise<ActionResult<{ status: string }>> {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in.");
  const parsed = advocateProfileSchema().safeParse(input);
  if (!parsed.success) return toActionError(parsed.error);
  const v = parsed.data;
  try {
    await enforceRateLimit(`advocate-profile:${user.id}`, 20, 3600);
    const inserted = await withUser(user.id, async (tx) => {
      const [existing] = await tx
        .select({ userId: advocateProfiles.userId })
        .from(advocateProfiles)
        .where(eq(advocateProfiles.userId, user.id))
        .limit(1);
      if (existing) return false;
      await tx.insert(advocateProfiles).values({ userId: user.id, ...advocateProfileColumns(v) });
      return true;
    });
    if (!inserted) return fail(ADVOCATE_LOCK_NOTE);

    await appendAudit({
      action: "advocate.profile_submitted",
      actorId: user.id,
      entityType: "advocate_profile",
      entityId: user.id,
      data: { stateBarCouncil: v.stateBarCouncil, isListed: v.isListed },
    });

    await sendEmail({
      to: user.email,
      subject: "Your advocate verification request is with us",
      text: `Hello ${user.name},\n\nWe have received your advocate verification details (enrolment ${v.enrolmentNo}, ${v.stateBarCouncil}). An administrator will check them against the State Bar Council roll and email you the result.\n\nThese details are now locked so they cannot be changed to mislead clients. If anything needs correcting, write to ${site.supportEmail}.\n\nYour profile appears in the advocate directory only after verification, and only if you chose to be listed.\n\n— Vaakil AI`,
    }).catch((err) => console.error("[advocate] confirmation email failed", err));

    updateTag(PUBLIC_ADVOCATES_TAG);
    revalidatePath("/app/settings/advocate");
    revalidatePath("/app", "layout");
    return ok({ status: "pending" });
  } catch (err) {
    // Two submissions racing: the second hits the primary key.
    if ((err as { code?: string })?.code === "23505") return fail(ADVOCATE_LOCK_NOTE);
    return toActionError(err);
  }
}

const preferencesSchema = z.object({ isListed: z.boolean(), acceptsConsultations: z.boolean() });

/** The only part of a submitted profile an advocate can change themselves. */
export async function saveAdvocatePreferences(input: z.input<typeof preferencesSchema>): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in.");
  const parsed = preferencesSchema.safeParse(input);
  if (!parsed.success) return toActionError(parsed.error);
  try {
    await enforceRateLimit(`advocate-preferences:${user.id}`, 30, 3600);
    const updated = await withUser(user.id, (tx) =>
      tx
        .update(advocateProfiles)
        .set({ isListed: parsed.data.isListed, acceptsConsultations: parsed.data.acceptsConsultations, updatedAt: new Date() })
        .where(eq(advocateProfiles.userId, user.id))
        .returning({ userId: advocateProfiles.userId }),
    );
    if (updated.length === 0) return fail("Submit your verification details first.");
    await appendAudit({
      action: "advocate.preferences_updated",
      actorId: user.id,
      entityType: "advocate_profile",
      entityId: user.id,
      data: parsed.data,
    });
    updateTag(PUBLIC_ADVOCATES_TAG);
    revalidatePath("/app/settings/advocate");
    return ok(undefined);
  } catch (err) {
    return toActionError(err);
  }
}
