import Link from "next/link";
import { Download, Mail, MessageCircle, Phone } from "lucide-react";
import { getAdminContext } from "@/features/admin/guard";
import { getAdminSearchLeads, getAdminSiteLeads, getLeadOwners, getSiteLeadCounts } from "@/features/admin/queries";
import { AdminFilters } from "@/components/admin/admin-filters";
import { SiteLeadControls } from "@/components/admin/site-lead-controls";
import { Pagination } from "@/components/ui/pagination";

export const dynamic = "force-dynamic";

interface LeadsPageProps {
  searchParams: Promise<{ page?: string; status?: string; source?: string; search?: string; tab?: string; view?: string; owner?: string }>;
}

const SOURCE_LABEL: Record<string, string> = {
  chatbot: "Chat assistant",
  contact_form: "Contact form",
  mobile_app: "Mobile app",
  whatsapp: "WhatsApp",
};

const INTENT_LABEL: Record<string, string> = {
  buy: "Wants to buy",
  sell: "Supplier",
  support: "Needs help",
  other: "Other",
};

function formatWhen(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

function waLink(phone: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}`;
}

export default async function AdminLeadsPage({ searchParams }: LeadsPageProps) {
  const ctx = await getAdminContext();
  const params = await searchParams;
  const tab = params.tab === "search" ? "search" : "direct";
  const page = Number(params.page) || 1;

  const ownerId = params.owner === "me" ? ctx.user.id : undefined;
  const [counts, owners, direct, search] = await Promise.all([
    getSiteLeadCounts(ctx),
    getLeadOwners(ctx),
    tab === "direct"
      ? getAdminSiteLeads(
          { page, limit: 20, status: params.status, source: params.source, search: params.search, view: params.view, ownerId },
          ctx,
        )
      : null,
    tab === "search" ? getAdminSearchLeads({ page, limit: 25, search: params.search }, ctx) : null,
  ]);

  const exportQuery = new URLSearchParams(
    Object.entries({ status: params.status, source: params.source, search: params.search }).filter(([, v]) => v) as [string, string][],
  ).toString();

  const stats = [
    { label: "New", value: counts.new, tone: "text-sky-700", href: "/admin/leads?status=new" },
    { label: "Follow-up due", value: counts.due, tone: counts.due > 0 ? "text-red-700" : "text-stone-700", href: "/admin/leads?view=due" },
    { label: "Contacted", value: counts.contacted, tone: "text-amber-700", href: "/admin/leads?status=contacted" },
    { label: "Converted", value: counts.converted, tone: "text-emerald-700", href: "/admin/leads?status=converted" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="type-h2">Leads</h1>
          <p className="mt-1 text-sm text-stone-600">People who reached out through the website chat, contact form and mobile app.</p>
        </div>
        {tab === "direct" ? (
          <a href={`/admin/leads/export${exportQuery ? `?${exportQuery}` : ""}`} className="btn-secondary btn-sm self-start">
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </a>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="surface-card p-4 transition-colors hover:border-brand-300"
          >
            <p className="text-sm text-stone-500">{s.label}</p>
            <p className={`mt-1 text-2xl font-bold ${s.tone}`}>{s.value.toLocaleString("en-IN")}</p>
          </Link>
        ))}
      </div>

      <div className="flex gap-1 rounded-xl border border-stone-200 bg-white p-1 text-sm font-semibold sm:inline-flex">
        <Link
          href="/admin/leads"
          className={`flex-1 rounded-lg px-4 py-2 text-center ${tab === "direct" ? "bg-brand-600 text-white" : "text-stone-600 hover:bg-stone-50"}`}
        >
          Direct leads <span className="ml-1 opacity-75">{counts.total}</span>
        </Link>
        <Link
          href="/admin/leads?tab=search"
          className={`flex-1 rounded-lg px-4 py-2 text-center ${tab === "search" ? "bg-brand-600 text-white" : "text-stone-600 hover:bg-stone-50"}`}
        >
          Search interest
        </Link>
      </div>

      {tab === "direct" && direct ? (
        <>
          <div className="flex flex-wrap gap-2 text-sm">
            {[
              { label: "All leads", href: "/admin/leads", on: !params.view && !params.owner },
              { label: "Follow-up due", href: "/admin/leads?view=due", on: params.view === "due" },
              { label: "Assigned to me", href: "/admin/leads?owner=me", on: params.owner === "me" },
            ].map((v) => (
              <Link
                key={v.label}
                href={v.href}
                className={`rounded-full border px-3.5 py-1.5 font-medium transition-colors ${v.on ? "border-brand-600 bg-brand-50 text-brand-800" : "border-stone-300 bg-white text-stone-700 hover:border-stone-400"}`}
              >
                {v.label}
              </Link>
            ))}
          </div>
          <AdminFilters
            searchPlaceholder="Search name, phone, stone, city…"
            filters={[
              {
                key: "status",
                label: "Status",
                defaultValue: "all",
                options: [
                  { label: "All statuses", value: "all" },
                  { label: "New", value: "new" },
                  { label: "Contacted", value: "contacted" },
                  { label: "Qualified", value: "qualified" },
                  { label: "Converted", value: "converted" },
                  { label: "Closed", value: "closed" },
                ],
              },
              {
                key: "source",
                label: "Source",
                defaultValue: "all",
                options: [
                  { label: "All sources", value: "all" },
                  { label: "Chat assistant", value: "chatbot" },
                  { label: "Contact form", value: "contact_form" },
                  { label: "Mobile app", value: "mobile_app" },
                ],
              },
            ]}
          />

          {direct.missingTable ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
              The <code className="font-mono">site_leads</code> table is not in the database yet. Apply the migration{" "}
              <code className="font-mono">20261208100000_site_leads.sql</code> in Supabase, then reload this page.
            </div>
          ) : direct.leads.length === 0 ? (
            <div className="surface-card p-10 text-center text-sm text-stone-500">No leads match these filters.</div>
          ) : (
            <ul className="space-y-3">
              {direct.leads.map((lead) => (
                <li key={lead.id} className="surface-card grid gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.5fr)_220px]">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-stone-900">{lead.name || "Unnamed"}</p>
                      {lead.intent ? (
                        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-600">
                          {INTENT_LABEL[lead.intent] ?? lead.intent}
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {lead.phone ? (
                        <>
                          <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-2.5 py-1 text-sm font-medium text-stone-800 hover:border-brand-600 hover:text-brand-700">
                            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                            {lead.phone}
                          </a>
                          <a href={waLink(lead.phone)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-2.5 py-1 text-sm font-medium text-stone-800 hover:border-emerald-600 hover:text-emerald-700">
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            WhatsApp
                          </a>
                        </>
                      ) : null}
                      {lead.email ? (
                        <a href={`mailto:${lead.email}`} className="inline-flex max-w-full items-center gap-1.5 truncate rounded-lg border border-stone-200 px-2.5 py-1 text-sm font-medium text-stone-800 hover:border-brand-600 hover:text-brand-700">
                          <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{lead.email}</span>
                        </a>
                      ) : null}
                    </div>
                    <p className="mt-2 text-xs text-stone-500">
                      {SOURCE_LABEL[lead.source] ?? lead.source} · {formatWhen(lead.created_at)}
                      {lead.page_path ? <> · from <span className="font-mono">{lead.page_path}</span></> : null}
                    </p>
                  </div>

                  <dl className="grid min-w-0 grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    {lead.stone ? (
                      <div>
                        <dt className="text-xs text-stone-500">Stone</dt>
                        <dd className="font-medium text-stone-900">{lead.stone}</dd>
                      </div>
                    ) : null}
                    {lead.quantity ? (
                      <div>
                        <dt className="text-xs text-stone-500">Quantity</dt>
                        <dd className="font-medium text-stone-900">{lead.quantity}</dd>
                      </div>
                    ) : null}
                    {lead.city ? (
                      <div>
                        <dt className="text-xs text-stone-500">City</dt>
                        <dd className="font-medium text-stone-900">{lead.city}</dd>
                      </div>
                    ) : null}
                    {lead.message ? (
                      <div className="col-span-2">
                        <dt className="text-xs text-stone-500">Message</dt>
                        <dd className="whitespace-pre-line text-stone-800">{lead.message}</dd>
                      </div>
                    ) : null}
                  </dl>

                  <SiteLeadControls
                    leadId={lead.id}
                    status={lead.status}
                    notes={lead.admin_notes}
                    assignedTo={lead.assigned_to}
                    followUpAt={lead.follow_up_at}
                    owners={owners}
                  />
                </li>
              ))}
            </ul>
          )}

          {direct.totalPages > 1 ? (
            <div className="flex justify-center pt-2">
              <Pagination page={page} totalPages={direct.totalPages} baseUrl="/admin/leads" />
            </div>
          ) : null}
        </>
      ) : null}

      {tab === "search" && search ? (
        <>
          <p className="text-sm text-stone-600">What visitors searched for on the site (from the older search capture).</p>
          {search.leads.length === 0 ? (
            <div className="surface-card p-10 text-center text-sm text-stone-500">No searches recorded yet.</div>
          ) : (
            <div className="surface-card overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Search</th>
                    <th className="px-4 py-3 font-semibold">Contact</th>
                    <th className="px-4 py-3 font-semibold">When</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {search.leads.map((l) => (
                    <tr key={l.id}>
                      <td className="px-4 py-3 font-medium text-stone-900">{l.query}</td>
                      <td className="px-4 py-3 text-stone-700">
                        {[l.guest_name, l.guest_phone, l.guest_email].filter(Boolean).join(" · ") || (l.buyer_id ? "Signed-in buyer" : "—")}
                      </td>
                      <td className="px-4 py-3 text-stone-500">{formatWhen(l.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {search.totalPages > 1 ? (
            <div className="flex justify-center pt-2">
              <Pagination page={page} totalPages={search.totalPages} baseUrl="/admin/leads?tab=search" />
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
