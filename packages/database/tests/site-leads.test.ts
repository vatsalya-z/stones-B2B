import { beforeAll, describe, expect, it } from "vitest";
import { anon, failure, user } from "./helpers";
import { createWorld, type World } from "./world";

let w: World;
beforeAll(async () => {
  w = await createWorld();
}, 120_000);

const insertLead = async (env: World["env"], phone = "+919876543210") =>
  (
    await env.admin<{ id: string }>(
      `insert into public.site_leads (source, name, phone, stone) values ('chatbot', 'Test Lead', $1, 'Granite') returning id`,
      [phone],
    )
  )[0]!.id;

describe("site_leads", () => {
  it("requires a phone or an email", async () => {
    expect(
      await failure(w.env.admin("insert into public.site_leads (source, name) values ('chatbot', 'No contact')")),
    ).toMatch(/site_leads_contact_present/);
  });

  it("rejects unknown sources", async () => {
    expect(
      await failure(w.env.admin("insert into public.site_leads (source, name, phone) values ('spam', 'X', '+919876543210')")),
    ).toMatch(/check constraint/);
  });

  it("anon and buyers cannot read or insert leads directly", async () => {
    await insertLead(w.env);
    expect(await failure(w.env.as(anon, "select id from public.site_leads"))).toMatch(/permission denied/);
    const rows = await w.env.as<{ id: string }>(user(w.buyerA), "select id from public.site_leads");
    expect(rows).toHaveLength(0);
    expect(
      await failure(
        w.env.as(user(w.buyerA), "insert into public.site_leads (source, name, phone) values ('chatbot', 'X', '+919876543210')"),
      ),
    ).toBeTruthy();
  });

  it("admins can read leads", async () => {
    const id = await insertLead(w.env);
    const rows = await w.env.as<{ id: string }>(user(w.adminUser), "select id from public.site_leads where id = $1", [id]);
    expect(rows.map((r) => r.id)).toContain(id);
  });

  it("only admins can update a lead, and every update is audited", async () => {
    const id = await insertLead(w.env);
    expect(
      await failure(w.env.as(user(w.buyerA), "select public.admin_update_site_lead($1, 'contacted', 'x')", [id])),
    ).toMatch(/Administrator privileges|permission denied/);

    await w.env.as(user(w.adminUser), "select public.admin_update_site_lead($1, 'contacted', 'Called, wants samples')", [id]);
    const [lead] = await w.env.admin<{ status: string; admin_notes: string }>(
      "select status, admin_notes from public.site_leads where id = $1",
      [id],
    );
    expect(lead?.status).toBe("contacted");
    expect(lead?.admin_notes).toBe("Called, wants samples");

    const audit = await w.env.admin<{ action: string }>(
      "select action from public.admin_audit_logs where entity_id = $1",
      [id],
    );
    expect(audit.map((a) => a.action)).toContain("site_lead.update");
  });

  it("rejects an invalid status", async () => {
    const id = await insertLead(w.env);
    expect(
      await failure(w.env.as(user(w.adminUser), "select public.admin_update_site_lead($1, 'won', null)", [id])),
    ).toMatch(/Invalid lead status/);
  });

  it("direct UPDATE by an admin is blocked (changes must go through the audited function)", async () => {
    const id = await insertLead(w.env);
    await w.env.as(user(w.adminUser), "update public.site_leads set status = 'closed' where id = $1", [id]).catch(() => undefined);
    const [lead] = await w.env.admin<{ status: string }>("select status from public.site_leads where id = $1", [id]);
    expect(lead?.status).toBe("new");
  });

  it("admins can set an owner and follow-up date; owners must be admins", async () => {
    const id = await insertLead(w.env);
    await w.env.as(user(w.adminUser), "select public.admin_set_site_lead_followup($1, $2, now() + interval '1 day')", [
      id,
      w.adminUser,
    ]);
    const [lead] = await w.env.admin<{ assigned_to: string; follow_up_at: string | null }>(
      "select assigned_to, follow_up_at from public.site_leads where id = $1",
      [id],
    );
    expect(lead?.assigned_to).toBe(w.adminUser);
    expect(lead?.follow_up_at).not.toBeNull();

    expect(
      await failure(
        w.env.as(user(w.adminUser), "select public.admin_set_site_lead_followup($1, $2, null)", [id, w.buyerA]),
      ),
    ).toMatch(/only be assigned to an admin/);
    expect(
      await failure(w.env.as(user(w.buyerA), "select public.admin_set_site_lead_followup($1, null, null)", [id])),
    ).toMatch(/Administrator privileges|permission denied/);

    const audit = await w.env.admin<{ action: string }>("select action from public.admin_audit_logs where entity_id = $1", [id]);
    expect(audit.map((a) => a.action)).toContain("site_lead.followup");
  });
});
