import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createEnv } from "./helpers";

const root = join(__dirname, "..", "..", "..", "supabase");
const checkSql = readFileSync(join(root, "check-migrations.sql"), "utf8");
const migrationFiles = readdirSync(join(root, "migrations"))
  .filter((f) => f.endsWith(".sql"))
  .map((f) => f.replace(/\.sql$/, ""))
  .sort();

describe("supabase/check-migrations.sql", () => {
  it("has one row for every migration file", () => {
    for (const name of migrationFiles) {
      expect(checkSql, `add a check for ${name}`).toContain(`'${name}'`);
    }
  });

  it("reports every migration as applied on a fully migrated database", async () => {
    const env = await createEnv();
    const rows = await env.admin<{ migration: string; status: string }>(checkSql);
    expect(rows.map((r) => r.migration)).toEqual(migrationFiles);
    expect(rows.filter((r) => r.status !== "applied")).toEqual([]);
  }, 120_000);
});
