// Advocate verification is submitted once, against an isolated in-memory PGlite
// (every migration + security.sql): the advocate's own role (app_user) can insert
// a profile and later change only the directory switches; identity details and
// verification fields are admin-only; every change becomes a new version in the
// append-only app.advocate_profile_revisions, tagged with who made it and why.

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

delete process.env.DATABASE_URL;
vi.setConfig({ testTimeout: 30_000, hookTimeout: 120_000 });
vi.mock("@/lib/db", async () => (await import("../../../test/pglite-db")).createTestDbModule());

type Mods = {
  dbm: typeof import("@/lib/db");
  schema: typeof import("@/lib/db/schema");
  orm: typeof import("drizzle-orm");
  helpers: typeof import("../../../test/pglite-db");
  doctor: typeof import("@/lib/db/doctor");
};
let m: Mods;
let seq = 0;
let uid = "";

const profile = (userId: string) => ({
  userId,
  displayName: "Asha Rao",
  enrolmentNo: "D/1234/2015",
  stateBarCouncil: "Bar Council of Delhi",
  enrolmentYear: 2015,
  practiceAreas: ["Criminal"],
  courts: ["Delhi High Court"],
  languages: ["English"],
});

beforeAll(async () => {
  m = {
    dbm: await import("@/lib/db"),
    schema: await import("@/lib/db/schema"),
    orm: await import("drizzle-orm"),
    helpers: await import("../../../test/pglite-db"),
    doctor: await import("@/lib/db/doctor"),
  };
  await m.helpers.migrateTestDb(m.dbm.db);
});

afterAll(async () => {
  if (m) await m.helpers.closeTestDb(m.dbm.db);
});

beforeEach(async () => {
  uid = `adv-lock-${++seq}`;
  await m.dbm.db.insert(m.schema.user).values({ id: uid, name: uid, email: `${uid}@example.test`, emailVerified: true });
});

const revisions = async (userId: string) => {
  const { advocateProfileRevisions: r } = m.schema;
  return m.dbm.db.select().from(r).where(m.orm.eq(r.userId, userId)).orderBy(m.orm.asc(r.version));
};

async function expectDenied(p: Promise<unknown>) {
  const err = (await p.then(
    () => null,
    (e: unknown) => e,
  )) as { code?: string; cause?: { code?: string } } | null;
  expect(err, "expected the database to refuse this").not.toBeNull();
  expect(err?.code ?? err?.cause?.code).toBe("42501");
}

describe("advocate verification lock", () => {
  it("records the advocate's one submission as version 1", async () => {
    await m.dbm.withUser(uid, (tx) => tx.insert(m.schema.advocateProfiles).values(profile(uid)));
    const [v1, ...rest] = await revisions(uid);
    expect(rest).toHaveLength(0);
    expect(v1).toMatchObject({ version: 1, change: "submitted", actorId: uid, actorRole: "advocate" });
    expect((v1.snapshot as Record<string, unknown>).enrolment_no).toBe("D/1234/2015");
  });

  it("refuses the advocate's own edits to identity details after submission", async () => {
    const { advocateProfiles: a } = m.schema;
    await m.dbm.withUser(uid, (tx) => tx.insert(a).values(profile(uid)));
    for (const set of [{ enrolmentNo: "D/9999/2015" }, { displayName: "Someone Else" }, { bio: "Best lawyer in Delhi" }, { courts: ["Supreme Court"] }]) {
      await expectDenied(m.dbm.withUser(uid, (tx) => tx.update(a).set(set).where(m.orm.eq(a.userId, uid))));
    }
    await expectDenied(m.dbm.withUser(uid, (tx) => tx.update(a).set({ verificationStatus: "verified" }).where(m.orm.eq(a.userId, uid))));
    expect(await revisions(uid)).toHaveLength(1);
  });

  it("lets the advocate change only the directory switches, as a new version", async () => {
    const { advocateProfiles: a } = m.schema;
    await m.dbm.withUser(uid, (tx) => tx.insert(a).values(profile(uid)));
    await m.dbm.withUser(uid, (tx) => tx.update(a).set({ isListed: true, updatedAt: new Date() }).where(m.orm.eq(a.userId, uid)));
    const revs = await revisions(uid);
    expect(revs).toHaveLength(2);
    expect(revs[1]).toMatchObject({ version: 2, change: "preferences", actorRole: "advocate", changedFields: ["is_listed"] });
  });

  it("does not let a second submission replace the first", async () => {
    const { advocateProfiles: a } = m.schema;
    await m.dbm.withUser(uid, (tx) => tx.insert(a).values(profile(uid)));
    const again = m.dbm.withUser(uid, (tx) => tx.insert(a).values({ ...profile(uid), enrolmentNo: "D/1/2020" }));
    await expect(again).rejects.toThrow();
    expect(await revisions(uid)).toHaveLength(1);
  });

  it("versions admin corrections and decisions with the admin and the reason", async () => {
    const { advocateProfiles: a } = m.schema;
    await m.dbm.withUser(uid, (tx) => tx.insert(a).values(profile(uid)));
    const asAdmin = (note: string) =>
      m.orm.sql`select set_config('app.actor_id', 'admin-1', true), set_config('app.actor_role', 'admin', true), set_config('app.change_note', ${note}, true)`;

    await m.dbm.db.transaction(async (tx) => {
      await tx.execute(asAdmin("ID card shows 1243, not 1234"));
      await tx.update(a).set({ enrolmentNo: "D/1243/2015" }).where(m.orm.eq(a.userId, uid));
    });
    await m.dbm.db.transaction(async (tx) => {
      await tx.execute(asAdmin("Checked against the roll"));
      await tx.update(a).set({ verificationStatus: "verified", verifiedBy: "admin-1", verifiedAt: new Date() }).where(m.orm.eq(a.userId, uid));
    });

    const [, corrected, verified] = await revisions(uid);
    expect(corrected).toMatchObject({ version: 2, change: "edited", actorId: "admin-1", actorRole: "admin", note: "ID card shows 1243, not 1234" });
    expect(corrected.changedFields).toEqual(["enrolment_no"]);
    expect(verified).toMatchObject({ version: 3, change: "verified", actorRole: "admin", note: "Checked against the roll" });
  });

  it("skips a version when nothing but the timestamp changed", async () => {
    const { advocateProfiles: a } = m.schema;
    await m.dbm.withUser(uid, (tx) => tx.insert(a).values(profile(uid)));
    await m.dbm.db.update(a).set({ updatedAt: new Date() }).where(m.orm.eq(a.userId, uid));
    expect(await revisions(uid)).toHaveLength(1);
  });

  it("keeps the history append-only and out of the advocate's reach", async () => {
    const { advocateProfiles: a, advocateProfileRevisions: r } = m.schema;
    await m.dbm.withUser(uid, (tx) => tx.insert(a).values(profile(uid)));
    await expectDenied(m.dbm.db.update(r).set({ note: "rewritten" }).where(m.orm.eq(r.userId, uid)));
    await expectDenied(m.dbm.db.delete(r).where(m.orm.eq(r.userId, uid)));
    await expectDenied(m.dbm.withUser(uid, (tx) => tx.select().from(r)));
    await expectDenied(
      m.dbm.withUser(uid, (tx) =>
        tx.insert(r).values({ userId: uid, version: 99, change: "verified", actorRole: "admin", snapshot: {} }),
      ),
    );
  });

  it("removes the history only together with the account", async () => {
    await m.dbm.withUser(uid, (tx) => tx.insert(m.schema.advocateProfiles).values(profile(uid)));
    await m.dbm.db.delete(m.schema.user).where(m.orm.eq(m.schema.user.id, uid));
    expect(await revisions(uid)).toHaveLength(0);
  });

  it("passes the database doctor's advocate checks", async () => {
    const client = (m.dbm.db as unknown as { $client: { query: (q: string) => Promise<{ rows: Record<string, unknown>[] }> } }).$client;
    const report = await m.doctor.checkDatabaseSecurity(async (q) => (await client.query(q)).rows);
    expect(report.findings).toEqual([]);
  });
});
