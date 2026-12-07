import { NextResponse, type NextRequest } from "next/server";
import { authorizeAdminAction } from "@/features/admin/guard";
import { getAdminSiteLeads } from "@/features/admin/queries";

function csvCell(v: unknown): string {
  const s = v == null ? "" : String(v);
  // Neutralise spreadsheet formulas and quote every cell.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** GET /admin/leads/export — CSV of site leads for the current filters (max 5,000 rows). */
export async function GET(request: NextRequest) {
  const auth = await authorizeAdminAction("admin");
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: 403 });

  const sp = request.nextUrl.searchParams;
  const rows: Record<string, unknown>[] = [];
  for (let page = 1; page <= 10; page++) {
    const res = await getAdminSiteLeads(
      { page, limit: 500, status: sp.get("status") ?? undefined, source: sp.get("source") ?? undefined, search: sp.get("search") ?? undefined },
      auth.ctx,
    );
    rows.push(...res.leads);
    if (page >= res.totalPages) break;
  }

  const cols = ["created_at", "status", "source", "intent", "name", "phone", "email", "city", "stone", "quantity", "message", "page_path", "admin_notes", "follow_up_at"];
  const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(","))].join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="stonesdekho-leads-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
