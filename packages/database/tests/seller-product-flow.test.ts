/**
 * End-to-end seller listing flow, run exactly as the seller app runs it:
 * every query below is executed as the signed-in seller (role "authenticated",
 * RLS on), in the same order as createSellerProductAction and the photo upload route.
 */
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { PRODUCT_FORM_TYPES } from "@stone/validation";
import { createEnv, failure, user, type TestEnv } from "./helpers";

let env: TestEnv;
let verifiedUser: string;
let verifiedSeller: string;
let pendingUser: string;
let pendingSeller: string;
let dholpurId: string;
let sandstoneId: string;

async function makeSeller(status: "verified" | "draft"): Promise<{ userId: string; sellerId: string }> {
  const s = randomUUID().slice(0, 8);
  const userId = await env.signup(`flow-${status}-${s}@test.dev`, "seller");
  const rows = await env.admin<{ id: string }>(
    `insert into public.seller_profiles (user_id, business_name, slug, business_type, gst_number, business_email,
       phone, business_address, city, state, pincode, verification_status, verified_at)
     values ($1, $2, $3, 'manufacturer', null, 'biz@test.dev', '9999999999', '1 Stone Rd', 'Dholpur',
       'Rajasthan', '328001', $4, case when $4 = 'verified' then now() else null end) returning id`,
    [userId, `Flow ${status} ${s}`, `flow-${status}-${s}`, status],
  );
  return { userId, sellerId: rows[0]!.id };
}

/** Same three checks as validateCategoryAndProductForm, as the seller. */
async function validateAsSeller(userId: string, categoryId: string, formSlug: string) {
  const cat = await env.as<{ id: string; is_active: boolean }>(
    user(userId),
    "select id, is_active from public.categories where id = $1",
    [categoryId],
  );
  const form = await env.as<{ id: string; is_active: boolean }>(
    user(userId),
    "select id, is_active from public.product_forms where slug = $1",
    [formSlug],
  );
  const map = form[0]
    ? await env.as<{ is_enabled: boolean }>(
        user(userId),
        "select is_enabled from public.category_product_forms where category_id = $1 and form_id = $2",
        [categoryId, form[0].id],
      )
    : [];
  return { category: cat[0], form: form[0], mapping: map[0] };
}

async function createProduct(
  userId: string,
  sellerId: string,
  formSlug: string,
  status: "draft" | "pending_review",
  unit = "sq_ft",
): Promise<string> {
  const v = await validateAsSeller(userId, dholpurId, formSlug);
  const rows = await env.as<{ id: string; moderation_status: string }>(
    user(userId),
    `insert into public.products (seller_id, category_id, form_id, form_attributes, name, slug, unit,
       price_type, price, currency, stock_status, moderation_status, thickness, minimum_order_quantity)
     values ($1, $2, $3, '{}'::jsonb, $4, $5, $6, 'on_request', null, 'INR', 'in_stock', $7, 20, 500)
     returning id, moderation_status`,
    [
      sellerId,
      dholpurId,
      v.form!.id,
      `Dholpur Beige Sandstone ${formSlug}`,
      `dholpur-beige-${formSlug}-${randomUUID().slice(0, 6)}`,
      unit,
      status,
    ],
  );
  expect(rows[0]!.moderation_status).toBe(status);
  return rows[0]!.id;
}

async function addPhoto(userId: string, sellerId: string, productId: string, primary: boolean, order: number) {
  const path = `${sellerId}/${productId}/${Date.now()}-${randomUUID()}.jpg`;
  await env.as(user(userId), "insert into storage.objects (bucket_id, name) values ('product-images', $1)", [path]);
  const rows = await env.as<{ id: string }>(
    user(userId),
    `insert into public.product_images (product_id, storage_path, alt_text, is_primary, display_order)
     values ($1, $2, 'photo', $3, $4) returning id`,
    [productId, path, primary, order],
  );
  return rows[0]!.id;
}

beforeAll(async () => {
  env = await createEnv();
  ({ userId: verifiedUser, sellerId: verifiedSeller } = await makeSeller("verified"));
  ({ userId: pendingUser, sellerId: pendingSeller } = await makeSeller("draft"));
  dholpurId = (await env.admin<{ id: string }>("select id from public.categories where slug = 'dholpur-beige'"))[0]!.id;
  sandstoneId = (await env.admin<{ id: string }>("select id from public.categories where slug = 'sandstone'"))[0]!.id;
}, 120_000);

describe("seller listing flow (as the signed-in seller)", () => {
  it("the seller can read the category, every product type and its switch for Dholpur Beige", async () => {
    for (const slug of PRODUCT_FORM_TYPES) {
      const v = await validateAsSeller(verifiedUser, dholpurId, slug);
      expect(v.category?.is_active, slug).toBe(true);
      expect(v.form?.is_active, slug).toBe(true);
      expect(v.mapping?.is_enabled, slug).toBe(true);
    }
    const parent = await validateAsSeller(verifiedUser, sandstoneId, "slabs");
    expect(parent.mapping?.is_enabled).toBe(true);
  });

  it("the seller can read their own plan limits", async () => {
    const rows = await env.as<{ e: Record<string, unknown> }>(
      user(verifiedUser),
      "select public.get_seller_subscription_entitlements($1) as e",
      [verifiedSeller],
    );
    expect(rows[0]!.e.can_create_listing).toBe(true);
  });

  it("verified seller: Send for review works, with specs, photos, cover change, reorder and delete", async () => {
    const productId = await createProduct(verifiedUser, verifiedSeller, "slabs", "pending_review");

    await env.as(
      user(verifiedUser),
      `insert into public.product_specifications (product_id, specification_name, specification_value, display_order)
       values ($1, 'Available Sizes', '2x2 ft, 2x4 ft', 0)`,
      [productId],
    );

    // Upload route: first photo is the cover, the rest are not.
    const a = await addPhoto(verifiedUser, verifiedSeller, productId, true, 0);
    const b = await addPhoto(verifiedUser, verifiedSeller, productId, false, 1);
    const c = await addPhoto(verifiedUser, verifiedSeller, productId, false, 2);

    // Set cover (same two steps as setPrimaryProductImageAction).
    await env.as(user(verifiedUser), "update public.product_images set is_primary = false where product_id = $1 and is_primary", [productId]);
    await env.as(user(verifiedUser), "update public.product_images set is_primary = true where id = $1", [c]);

    // Reorder.
    for (const [i, id] of [c, a, b].entries()) {
      await env.as(user(verifiedUser), "update public.product_images set display_order = $1 where id = $2", [i, id]);
    }
    // Delete one.
    await env.as(user(verifiedUser), "delete from public.product_images where id = $1", [b]);

    const imgs = await env.admin<{ id: string; is_primary: boolean }>(
      "select id, is_primary from public.product_images where product_id = $1 order by display_order",
      [productId],
    );
    expect(imgs.map((i) => i.id)).toEqual([c, a]);
    expect(imgs[0]!.is_primary).toBe(true);

    const p = await env.admin<{ moderation_status: string }>("select moderation_status from public.products where id = $1", [productId]);
    expect(p[0]!.moderation_status).toBe("pending_review");
  });

  it("verified seller: a draft can be sent for review later (update)", async () => {
    const productId = await createProduct(verifiedUser, verifiedSeller, "tiles", "draft");
    await env.as(user(verifiedUser), "update public.products set moderation_status = 'pending_review', name = 'Dholpur Beige Tiles' where id = $1", [productId]);
    const p = await env.admin<{ moderation_status: string }>("select moderation_status from public.products where id = $1", [productId]);
    expect(p[0]!.moderation_status).toBe("pending_review");
  });

  it("new (unverified) seller: Save draft, photos and Send for review all work", async () => {
    const productId = await createProduct(pendingUser, pendingSeller, "pebbles", "draft", "ton");
    await addPhoto(pendingUser, pendingSeller, productId, true, 0);
    const reviewId = await createProduct(pendingUser, pendingSeller, "cobbles", "pending_review");
    const rows = await env.admin<{ moderation_status: string }>(
      "select moderation_status from public.products where id = $1",
      [reviewId],
    );
    expect(rows[0]!.moderation_status).toBe("pending_review");
  });

  it("a seller cannot pick a product type that is switched off for that stone", async () => {
    const chocolate = (await env.admin<{ id: string }>("select id from public.categories where slug = 'chocolate'"))[0]!.id;
    const articles = (await env.admin<{ id: string }>("select id from public.product_forms where slug = 'articles'"))[0]!.id;
    const err = await failure(
      env.as(
        user(verifiedUser),
        `insert into public.products (seller_id, category_id, form_id, name, slug, moderation_status)
         values ($1, $2, $3, 'Chocolate Jaali', $4, 'draft')`,
        [verifiedSeller, chocolate, articles, `chocolate-jaali-${randomUUID().slice(0, 6)}`],
      ),
    );
    expect(err).toMatch(/not available for the selected stone/);
  });

  it("free plan: the 6th active listing is refused with a clear message", async () => {
    const { userId, sellerId } = await makeSeller("verified");
    for (let i = 0; i < 5; i++) await createProduct(userId, sellerId, "slabs", "draft");
    const err = await failure(createProduct(userId, sellerId, "slabs", "draft"));
    expect(err).toMatch(/Listing limit exceeded/);
  });
});
