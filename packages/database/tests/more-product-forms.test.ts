import { beforeAll, describe, expect, it } from "vitest";
import { PRODUCT_FORM_TYPES } from "@stone/validation";
import { anon, createEnv, type TestEnv } from "./helpers";

let env: TestEnv;
beforeAll(async () => {
  env = await createEnv();
}, 120_000);

async function enabledForms(categorySlug: string): Promise<string[]> {
  const rows = await env.as<{ form: string }>(
    anon,
    `select pf.slug as form
     from public.category_product_forms cpf
     join public.categories c on c.id = cpf.category_id
     join public.product_forms pf on pf.id = cpf.form_id
     where c.slug = $1 and cpf.is_enabled = true`,
    [categorySlug],
  );
  return rows.map((r) => r.form);
}

describe("product types: pebbles, cobbles, wall cladding", () => {
  it("every product type in the database is one the seller form accepts", async () => {
    const rows = await env.as<{ slug: string }>(
      anon,
      "select slug from public.product_forms where is_active = true",
    );
    const slugs = rows.map((r) => r.slug).sort();
    expect(slugs).toEqual([...PRODUCT_FORM_TYPES].sort());
  });

  it("switches the new types on for sandstone, marble and pebble subcategories", async () => {
    for (const slug of ["dholpur-beige", "sandstone", "indian-white-marble", "kota-blue", "river-pebbles"]) {
      const forms = await enabledForms(slug);
      expect(forms, slug).toEqual(expect.arrayContaining(["pebbles", "cobbles", "cladding"]));
    }
  });

  it("does not add them to semi-precious stone or onyx", async () => {
    for (const slug of ["agate", "lapis-lazuli", "indian-onyx"]) {
      const forms = await enabledForms(slug);
      expect(forms, slug).not.toContain("pebbles");
      expect(forms, slug).not.toContain("cladding");
    }
  });

  it("keeps Articles exactly as the admin set it (only 9 sandstone varieties)", async () => {
    expect(await enabledForms("dholpur-beige")).toContain("articles");
    expect(await enabledForms("chocolate")).not.toContain("articles");
  });
});
