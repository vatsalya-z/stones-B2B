/**
 * Admin can verify a seller who never submitted the form, and approve a draft product,
 * but never publish a product of an unverified seller.
 */
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { failure, user } from "./helpers";
import { createWorld, type World } from "./world";

let w: World;
beforeAll(async () => {
  w = await createWorld();
}, 120_000);

async function draftSeller(): Promise<string> {
  const s = randomUUID().slice(0, 8);
  const userId = await w.env.signup(`draft-${s}@test.dev`, "seller");
  const rows = await w.env.admin<{ id: string }>(
    `insert into public.seller_profiles (user_id, business_name, slug, business_type, business_email,
       phone, business_address, city, state, pincode)
     values ($1, $2, $3, 'manufacturer', 'b@test.dev', '9999999999', '1 Rd', 'Dholpur', 'Rajasthan', '328001')
     returning id`,
    [userId, `Draft ${s}`, `draft-${s}`],
  );
  return rows[0]!.id;
}

async function draftProduct(sellerId: string): Promise<string> {
  const rows = await w.env.admin<{ id: string }>(
    `insert into public.products (seller_id, category_id, name, slug, unit, price_type, moderation_status)
     select $1, id, 'Beige Slab', $2, 'sq_ft', 'on_request', 'draft' from public.categories limit 1
     returning id`,
    [sellerId, `beige-${randomUUID().slice(0, 8)}`],
  );
  return rows[0]!.id;
}

const status = async (table: string, id: string, col: string) =>
  (await w.env.admin<Record<string, string>>(`select ${col} from public.${table} where id = $1`, [id]))[0]![col];

describe("admin direct seller verification", () => {
  it("needs a note on how the business was checked", async () => {
    const sellerId = await draftSeller();
    expect(
      await failure(w.env.as(user(w.adminUser), "select public.admin_review_seller($1, 'verified')", [sellerId])),
    ).toMatch(/how you checked/);
    await w.env.as(user(w.adminUser), "select public.admin_review_seller($1, 'verified', 'GST checked on phone call')", [
      sellerId,
    ]);
    expect(await status("seller_profiles", sellerId, "verification_status")).toBe("verified");
    const log = await w.env.admin<{ n: number }>(
      "select count(*)::int n from public.admin_audit_logs where action = 'seller.verify_direct' and entity_id = $1",
      [sellerId],
    );
    expect(log[0]!.n).toBe(1);
  });

  it("is admin-only", async () => {
    const sellerId = await draftSeller();
    expect(
      await failure(w.env.as(user(w.sellerUserA), "select public.admin_review_seller($1, 'verified', 'x')", [sellerId])),
    ).toMatch(/not authorized/);
  });
});

describe("admin approve & publish", () => {
  it("approves a draft product of a verified seller", async () => {
    await w.env.as(user(w.adminUser), "select public.admin_moderate_product($1, 'approved')", [w.productADraft]);
    expect(await status("products", w.productADraft, "moderation_status")).toBe("approved");
  });

  it("approving a new seller's product needs a note, and verifies the seller in the same step", async () => {
    const sellerId = await draftSeller();
    const productId = await draftProduct(sellerId);
    expect(
      await failure(w.env.as(user(w.adminUser), "select public.admin_moderate_product($1, 'approved')", [productId])),
    ).toMatch(/not verified yet/);
    expect(await status("seller_profiles", sellerId, "verification_status")).toBe("draft");

    await w.env.as(user(w.adminUser), "select public.admin_moderate_product($1, 'approved', 'Spoke to owner on phone')", [
      productId,
    ]);
    expect(await status("products", productId, "moderation_status")).toBe("approved");
    expect(await status("seller_profiles", sellerId, "verification_status")).toBe("verified");
    const log = await w.env.admin<{ n: number }>(
      "select count(*)::int n from public.admin_audit_logs where action = 'seller.verify_direct' and entity_id = $1",
      [sellerId],
    );
    expect(log[0]!.n).toBe(1);
  });

  it("never publishes a suspended seller's product", async () => {
    const sellerId = await draftSeller();
    const productId = await draftProduct(sellerId);
    await w.env.admin("update public.seller_profiles set verification_status = 'suspended' where id = $1", [sellerId]);
    expect(
      await failure(
        w.env.as(user(w.adminUser), "select public.admin_moderate_product($1, 'approved', 'Checked GST online')", [productId]),
      ),
    ).toMatch(/suspended/);
  });

  it("can take a live listing down with a reason", async () => {
    await w.env.as(user(w.adminUser), "select public.admin_moderate_product($1, 'rejected', 'Wrong stone photo')", [
      w.productB,
    ]);
    expect(await status("products", w.productB, "moderation_status")).toBe("rejected");
  });
});
