import { describe, expect, it } from "vitest";
import { templateBody, templateCatalog } from "./catalog";
import { generalTemplates } from "./catalog-general";
import { findPlaceholders } from "./fill";
import { templateCategories } from "./types";

const bodies = (t: (typeof generalTemplates)[number]) =>
  (["en", "hi"] as const).filter((lang) => lang === "en" || t.bodyHi).map((lang) => ({ lang, body: templateBody(t, lang) }));

describe("general templates", () => {
  it("adds twelve templates to the end of the catalogue", () => {
    expect(generalTemplates).toHaveLength(12);
    expect(templateCatalog.slice(-generalTemplates.length)).toEqual(generalTemplates);
  });

  it("keeps slugs unique across the whole catalogue", () => {
    const slugs = templateCatalog.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("uses only known categories", () => {
    for (const t of generalTemplates) expect(templateCategories, t.slug).toContain(t.category);
  });

  it("defines a field for every placeholder, with unique snake_case field names", () => {
    for (const t of generalTemplates) {
      const names = t.fields.map((f) => f.name);
      expect(new Set(names).size, t.slug).toBe(names.length);
      for (const n of names) expect(n, `${t.slug}.${n}`).toMatch(/^[a-z][a-z0-9]*(_[a-z0-9]+)*$/);
      for (const { lang, body } of bodies(t)) {
        for (const p of findPlaceholders(body)) expect(names, `${t.slug} ${lang} {{${p}}}`).toContain(p);
      }
    }
  });

  it("uses every required field (and every optional one) in the body", () => {
    for (const t of generalTemplates) {
      for (const { lang, body } of bodies(t)) {
        const used = new Set(findPlaceholders(body));
        for (const f of t.fields.filter((x) => x.required)) expect(used.has(f.name), `${t.slug} ${lang} required ${f.name}`).toBe(true);
        for (const f of t.fields) expect(used.has(f.name), `${t.slug} ${lang} ${f.name}`).toBe(true);
      }
    }
  });

  it("gives optional fields a fallback and select fields options", () => {
    for (const t of generalTemplates) {
      for (const f of t.fields) {
        if (!f.required) expect(f.fallback, `${t.slug}.${f.name}`).toBeDefined();
        if (f.type === "select") expect(f.options?.length, `${t.slug}.${f.name}`).toBeGreaterThan(0);
      }
    }
  });

  it("meets the content bar", () => {
    for (const t of generalTemplates) {
      expect(t.titleHi, t.slug).toMatch(/[ऀ-ॿ]/);
      expect(t.summary.length, t.slug).toBeGreaterThan(40);
      expect(t.useWhen.length, t.slug).toBeGreaterThan(20);
      expect(t.lawRefs.length, t.slug).toBeGreaterThanOrEqual(2);
      expect(t.lawRefs.length, t.slug).toBeLessThanOrEqual(5);
      expect(t.checks.length, t.slug).toBeGreaterThanOrEqual(3);
      expect(t.checks.length, t.slug).toBeLessThanOrEqual(6);
      expect(t.reviewedBy, t.slug).toBeNull();
      expect(t.reviewedAt, t.slug).toBeNull();
      if (!t.esignAllowed) expect(t.esignNote, t.slug).toBeTruthy();
    }
  });

  it("follows the e-sign rules", () => {
    const esign = Object.fromEntries(generalTemplates.map((t) => [t.slug, t.esignAllowed]));
    expect(esign["indemnity-bond"]).toBe(false);
    expect(esign["name-change-affidavit"]).toBe(false);
    expect(esign["rent-receipt"]).toBe(true);
    expect(esign["personal-loan-agreement"]).toBe(true);
  });
});
