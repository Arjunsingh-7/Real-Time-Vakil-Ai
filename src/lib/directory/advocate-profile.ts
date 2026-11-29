// Advocate verification details: one schema for the advocate's single submission
// and for admin corrections, plus the labels used by the revision history.
//
// Rule: an advocate submits these details once. Afterwards only an admin can
// change them (from /admin/verifications), each change needs a reason, and every
// version is kept in app.advocate_profile_revisions. This stops a verified badge
// being reused for different, misleading details. The database enforces it too:
// app_user can update only is_listed and accepts_consultations (security.sql).

import { z } from "zod";
import { INDIAN_STATES, LANGUAGES, PRACTICE_AREAS, STATE_BAR_COUNCILS } from "./constants";
import { site } from "@/lib/site";

const text = (max: number) => z.string().trim().max(max);

export function advocateProfileSchema() {
  const thisYear = new Date().getFullYear();
  return z.object({
    displayName: text(100).min(2, "Enter the name as it appears on the roll."),
    enrolmentNo: text(40)
      .min(3, "Enter your enrolment number.")
      .regex(/^[A-Za-z0-9][A-Za-z0-9./\- ]*$/, "Use letters, numbers, / . - only, e.g. D/1234/2015.")
      .transform((v) => v.toUpperCase().replace(/\s+/g, " ")),
    stateBarCouncil: z.enum(STATE_BAR_COUNCILS, { message: "Choose your State Bar Council." }),
    enrolmentYear: z
      .number({ message: "Enter a year." })
      .int()
      .min(1950, "Check the year.")
      .max(thisYear, "The year cannot be in the future.")
      .nullable(),
    practiceAreas: z.array(z.enum(PRACTICE_AREAS)).min(1, "Choose at least one practice area.").max(8, "Choose up to 8."),
    courts: z.array(text(120).min(2)).max(10, "List up to 10 courts."),
    languages: z.array(z.enum(LANGUAGES)).min(1, "Choose at least one language.").max(8, "Choose up to 8."),
    city: text(80),
    state: z.union([z.enum(INDIAN_STATES), z.literal("")]),
    bio: text(1000),
    isListed: z.boolean(),
    acceptsConsultations: z.boolean(),
  });
}

export type AdvocateProfileInput = z.input<ReturnType<typeof advocateProfileSchema>>;
export type AdvocateProfileValues = z.output<ReturnType<typeof advocateProfileSchema>>;

/** Column values for app.advocate_profiles from validated input. */
export function advocateProfileColumns(v: AdvocateProfileValues) {
  return {
    displayName: v.displayName,
    enrolmentNo: v.enrolmentNo,
    stateBarCouncil: v.stateBarCouncil,
    enrolmentYear: v.enrolmentYear,
    practiceAreas: v.practiceAreas,
    courts: Array.from(new Set(v.courts)),
    languages: v.languages,
    city: v.city || null,
    state: v.state || null,
    bio: v.bio || null,
    isListed: v.isListed,
    acceptsConsultations: v.acceptsConsultations,
  };
}

/** Shown wherever an advocate cannot edit their own details. */
export const ADVOCATE_LOCK_NOTE = `Your verification details are locked after submission, so they cannot be changed to mislead clients. To correct anything, contact our support team at ${site.supportEmail}.`;

export function supportMailto(subject: string, body?: string) {
  const q = new URLSearchParams({ subject, ...(body ? { body } : {}) });
  return `mailto:${site.supportEmail}?${q.toString().replace(/\+/g, "%20")}`;
}

export const REVISION_CHANGE_LABEL: Record<string, string> = {
  submitted: "Submitted",
  edited: "Details corrected",
  preferences: "Directory preferences",
  verified: "Verified",
  rejected: "Rejected",
  reset: "Back to pending",
};

export const PROFILE_FIELD_LABEL: Record<string, string> = {
  display_name: "Name on the roll",
  enrolment_no: "Enrolment number",
  state_bar_council: "State Bar Council",
  enrolment_year: "Year of enrolment",
  practice_areas: "Practice areas",
  courts: "Courts",
  languages: "Languages",
  city: "City",
  state: "State / UT",
  bio: "About",
  is_listed: "Listed in directory",
  accepts_consultations: "Accepts consultations",
  verification_status: "Status",
  verified_by: "Verified by",
  verified_at: "Verified on",
  rejection_reason: "Rejection reason",
};
