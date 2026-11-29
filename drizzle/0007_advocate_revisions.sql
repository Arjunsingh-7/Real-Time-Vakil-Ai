CREATE TABLE "app"."advocate_profile_revisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"version" integer NOT NULL,
	"change" text NOT NULL,
	"actor_id" text,
	"actor_role" text NOT NULL,
	"changed_fields" text[] DEFAULT '{}'::text[] NOT NULL,
	"snapshot" jsonb NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "advocate_profile_revisions_userId_version_unique" UNIQUE("user_id","version"),
	CONSTRAINT "advocate_profile_revisions_change_ck" CHECK ("app"."advocate_profile_revisions"."change" in ('submitted', 'edited', 'preferences', 'verified', 'rejected', 'reset')),
	CONSTRAINT "advocate_profile_revisions_actor_ck" CHECK ("app"."advocate_profile_revisions"."actor_role" in ('advocate', 'admin', 'system'))
);
--> statement-breakpoint
ALTER TABLE "app"."advocate_profile_revisions" ADD CONSTRAINT "advocate_profile_revisions_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "advocate_profile_revisions_user_id_created_at_index" ON "app"."advocate_profile_revisions" USING btree ("user_id","created_at");--> statement-breakpoint
-- Baseline: profiles that existed before version history started get version 1.
INSERT INTO "app"."advocate_profile_revisions" ("user_id", "version", "change", "actor_id", "actor_role", "changed_fields", "snapshot", "note")
SELECT p."user_id", 1, 'submitted', p."user_id", 'system', '{}'::text[], to_jsonb(p), 'Baseline copy taken when version history started.'
FROM "app"."advocate_profiles" p;
