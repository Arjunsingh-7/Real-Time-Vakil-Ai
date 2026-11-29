"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { saveAdvocatePreferences, saveAdvocateProfile } from "@/app/app/settings/advocate/actions";
import { adminUpdateAdvocateProfile } from "@/app/admin/verifications/actions";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/display";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Switch } from "@/components/ui/overlay";
import { useConfirm } from "@/components/ui/confirm";
import type { AdvocateProfileInput } from "@/lib/directory/advocate-profile";
import { INDIAN_STATES, LANGUAGES, PRACTICE_AREAS, STATE_BAR_COUNCILS } from "@/lib/directory/constants";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export type AdvocateFormDefaults = {
  displayName: string;
  enrolmentNo: string;
  stateBarCouncil: string;
  enrolmentYear: number | null;
  practiceAreas: string[];
  courts: string[];
  languages: string[];
  city: string;
  state: string;
  bio: string;
  isListed: boolean;
  acceptsConsultations: boolean;
};

function ChipGroup({
  legend,
  options,
  value,
  onChange,
  error,
  hint,
}: {
  legend: string;
  options: readonly string[];
  value: string[];
  onChange: (v: string[]) => void;
  error?: string;
  hint?: string;
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1.5 text-sm font-medium text-ink">
        {legend}
        <span className="ml-0.5 text-danger" aria-hidden>
          *
        </span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const checked = value.includes(o);
          return (
            <label
              key={o}
              className={cn(
                "inline-flex min-h-10 cursor-pointer items-center rounded-full border px-3 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/40",
                checked ? "border-primary bg-primary-soft text-primary" : "border-border-strong bg-surface text-ink-2 hover:bg-surface-2",
              )}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={checked}
                onChange={(e) => onChange(e.target.checked ? [...value, o] : value.filter((x) => x !== o))}
              />
              {o}
            </label>
          );
        })}
      </div>
      {error ? (
        <p className="text-[13px] text-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[13px] text-muted">{hint}</p>
      ) : null}
    </fieldset>
  );
}

type AdvocateFormProps =
  /** The advocate's one-time submission. */
  | { mode: "submit" }
  /** An admin correcting a submitted profile (a reason is required and versioned). */
  | { mode: "admin"; userId: string; defaults: AdvocateFormDefaults; status: string; onSaved?: () => void };

export function AdvocateForm(props: AdvocateFormProps) {
  const router = useRouter();
  const confirm = useConfirm();
  const defaults = props.mode === "admin" ? props.defaults : null;
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [areas, setAreas] = useState<string[]>(defaults?.practiceAreas ?? []);
  const [languages, setLanguages] = useState<string[]>(defaults?.languages ?? []);
  const [isListed, setIsListed] = useState(defaults?.isListed ?? false);
  const [accepts, setAccepts] = useState(defaults?.acceptsConsultations ?? false);
  const [enrolmentNo, setEnrolmentNo] = useState(defaults?.enrolmentNo ?? "");
  const [council, setCouncil] = useState(defaults?.stateBarCouncil ?? "");

  const identityChanged =
    props.mode === "admin" &&
    props.status === "verified" &&
    (enrolmentNo.trim().toUpperCase() !== props.defaults.enrolmentNo || council !== props.defaults.stateBarCouncil);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const yearRaw = String(fd.get("enrolmentYear") ?? "").trim();
    const input: AdvocateProfileInput = {
      displayName: String(fd.get("displayName") ?? ""),
      enrolmentNo,
      stateBarCouncil: council as AdvocateProfileInput["stateBarCouncil"],
      enrolmentYear: yearRaw ? Number(yearRaw) : null,
      practiceAreas: areas as AdvocateProfileInput["practiceAreas"],
      courts: String(fd.get("courts") ?? "")
        .split(/\n|;/)
        .map((s) => s.trim())
        .filter(Boolean),
      languages: languages as AdvocateProfileInput["languages"],
      city: String(fd.get("city") ?? ""),
      state: String(fd.get("state") ?? "") as AdvocateProfileInput["state"],
      bio: String(fd.get("bio") ?? ""),
      isListed,
      acceptsConsultations: accepts,
    };
    const reason = String(fd.get("reason") ?? "");

    if (
      props.mode === "submit" &&
      !(await confirm({
        title: "Submit these details for verification?",
        description: `You can submit them only once. After this you cannot edit them yourself; to correct anything, write to ${site.supportEmail}.`,
        confirmLabel: "Submit",
      }))
    )
      return;

    start(async () => {
      const res =
        props.mode === "admin"
          ? await adminUpdateAdvocateProfile({ userId: props.userId, reason, profile: input })
          : await saveAdvocateProfile(input);
      if (res.ok) {
        setErrors({});
        toast.success(props.mode === "admin" ? "Correction saved. A new version is in the history." : "Application submitted. We will email you once it is reviewed.");
        if (props.mode === "admin") props.onSaved?.();
        router.refresh();
      } else {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6" noValidate>
      {props.mode === "submit" ? (
        <Alert tone="warning" title="You can submit these details only once">
          <span className="inline-flex items-start gap-1.5">
            <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              Check every detail against your Bar Council ID card. After you submit, the details are locked so they cannot be changed to mislead
              clients. Only our support team can correct them: <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>.
            </span>
          </span>
        </Alert>
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name on the roll" htmlFor="displayName" error={errors.displayName} required>
          <Input id="displayName" name="displayName" defaultValue={defaults?.displayName ?? ""} maxLength={100} required autoComplete="name" />
        </Field>
        <Field label="Enrolment number" htmlFor="enrolmentNo" error={errors.enrolmentNo} required hint="As on your Bar Council ID card, e.g. D/1234/2015.">
          <Input
            id="enrolmentNo"
            name="enrolmentNo"
            value={enrolmentNo}
            onChange={(e) => setEnrolmentNo(e.target.value)}
            maxLength={40}
            required
            autoCapitalize="characters"
            className="font-mono uppercase"
          />
        </Field>
        <Field label="State Bar Council" htmlFor="stateBarCouncil" error={errors.stateBarCouncil} required>
          <Select id="stateBarCouncil" name="stateBarCouncil" value={council} onChange={(e) => setCouncil(e.target.value)} required>
            <option value="" disabled>
              Choose a Bar Council
            </option>
            {STATE_BAR_COUNCILS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Year of enrolment" htmlFor="enrolmentYear" error={errors.enrolmentYear}>
          <Input
            id="enrolmentYear"
            name="enrolmentYear"
            type="number"
            inputMode="numeric"
            min={1950}
            max={new Date().getFullYear()}
            defaultValue={defaults?.enrolmentYear ?? ""}
          />
        </Field>
      </div>

      {identityChanged ? (
        <Alert tone="warning" title="You are changing a verified advocate's enrolment details">
          Check the new enrolment number and Bar Council against the roll before saving. The advocate stays verified; revoke the
          verification if the new details do not match.
        </Alert>
      ) : null}

      <ChipGroup legend="Practice areas" options={PRACTICE_AREAS} value={areas} onChange={setAreas} error={errors.practiceAreas} hint="Up to 8." />
      <ChipGroup legend="Languages you consult in" options={LANGUAGES} value={languages} onChange={setLanguages} error={errors.languages} hint="Up to 8." />

      <Field label="Courts where you practise" htmlFor="courts" error={errors.courts} hint="One per line, e.g. Delhi High Court, District Court Saket. Up to 10.">
        <Textarea id="courts" name="courts" rows={3} defaultValue={(defaults?.courts ?? []).join("\n")} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="City" htmlFor="city" error={errors.city}>
          <Input id="city" name="city" defaultValue={defaults?.city ?? ""} maxLength={80} autoComplete="address-level2" />
        </Field>
        <Field label="State / UT" htmlFor="state" error={errors.state}>
          <Select id="state" name="state" defaultValue={defaults?.state ?? ""}>
            <option value="">Select</option>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="About your practice" htmlFor="bio" error={errors.bio} hint="Factual only: no fees, success rates, comparisons or claims of being the best (BCI Rule 36). Up to 1,000 characters.">
        <Textarea id="bio" name="bio" rows={4} maxLength={1000} defaultValue={defaults?.bio ?? ""} />
      </Field>

      <div className="grid gap-3 rounded-lg border border-border p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p id="listed-label" className="text-sm font-medium text-ink">
              List me in the advocate directory
            </p>
            <p className="text-sm text-muted">Only after verification. Shown alphabetically, never ranked or promoted. You can change this later.</p>
          </div>
          <Switch checked={isListed} onChange={setIsListed} label="List me in the advocate directory" />
        </div>
        <div className="flex items-start justify-between gap-4 border-t border-border pt-3">
          <div>
            <p className="text-sm font-medium text-ink">Accept consultation requests</p>
            <p className="text-sm text-muted">Signed-in users can send you a request; you choose whether to accept. You can change this later.</p>
          </div>
          <Switch checked={accepts} onChange={setAccepts} label="Accept consultation requests" />
        </div>
      </div>

      {props.mode === "admin" ? (
        <Field label="Reason for this correction" htmlFor="reason" error={errors.reason} required hint="Kept with this version in the history, e.g. Advocate emailed a copy of the ID card showing the correct enrolment number.">
          <Textarea id="reason" name="reason" rows={3} maxLength={500} required />
        </Field>
      ) : null}

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : null}
          {props.mode === "admin" ? "Save correction" : "Submit for verification"}
        </Button>
      </div>
    </form>
  );
}

/** After submission: the only settings an advocate can still change themselves. */
export function AdvocatePreferences({ isListed: listed0, acceptsConsultations: accepts0 }: { isListed: boolean; acceptsConsultations: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [isListed, setIsListed] = useState(listed0);
  const [accepts, setAccepts] = useState(accepts0);
  const dirty = isListed !== listed0 || accepts !== accepts0;

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 rounded-lg border border-border p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-ink">List me in the advocate directory</p>
            <p className="text-sm text-muted">Only after verification. Shown alphabetically, never ranked or promoted.</p>
          </div>
          <Switch checked={isListed} onChange={setIsListed} label="List me in the advocate directory" />
        </div>
        <div className="flex items-start justify-between gap-4 border-t border-border pt-3">
          <div>
            <p className="text-sm font-medium text-ink">Accept consultation requests</p>
            <p className="text-sm text-muted">Signed-in users can send you a request; you choose whether to accept.</p>
          </div>
          <Switch checked={accepts} onChange={setAccepts} label="Accept consultation requests" />
        </div>
      </div>
      <div className="flex justify-end">
        <Button
          disabled={pending || !dirty}
          onClick={() =>
            start(async () => {
              const res = await saveAdvocatePreferences({ isListed, acceptsConsultations: accepts });
              if (res.ok) {
                toast.success("Preferences saved.");
                router.refresh();
              } else toast.error(res.error);
            })
          }
        >
          {pending ? <Loader2 className="animate-spin" /> : null}
          Save preferences
        </Button>
      </div>
    </div>
  );
}
