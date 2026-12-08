import Link from "next/link";
import { getAdminContext } from "@/features/admin/guard";
import { getAdminEnquiries } from "@/features/admin/queries";
import { AdminFilters } from "@/components/admin/admin-filters";
import { EnquiryStatusBadge } from "@/components/admin/status-badges";
import { Pagination } from "@/components/ui/pagination";

export const dynamic = "force-dynamic";

interface EnquiriesPageProps {
  searchParams: Promise<{
    page?: string;
    status?: string;
    type?: "all" | "rfq" | "direct";
    search?: string;
  }>;
}

export default async function AdminEnquiriesPage({ searchParams }: EnquiriesPageProps) {
  const ctx = await getAdminContext();
  const params = await searchParams;
  const page = Number(params.page) || 1;
  const status = params.status || "all";
  const type = params.type || "all";
  const search = params.search || "";

  const { enquiries, total, totalPages } = await getAdminEnquiries(
    { page, limit: 15, status, type, search },
    ctx,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Enquiries and requirements</h1>
          <p className="mt-1 text-xs text-stone-500">
            Read-only platform oversight for architectural RFQs and direct stone enquiries.
          </p>
        </div>
        <div className="text-xs text-stone-500 font-mono">
          Total Enquiries: <span className="text-stone-900 font-bold">{total}</span>
        </div>
      </div>

      <AdminFilters
        searchPlaceholder="Search enquiry details, specifications..."
        filters={[
          {
            key: "type",
            label: "Enquiry Type",
            defaultValue: "all",
            options: [
              { label: "All Types", value: "all" },
              { label: "Custom RFQ", value: "rfq" },
              { label: "Direct Product Enquiry", value: "direct" },
            ],
          },
          {
            key: "status",
            label: "Status",
            defaultValue: "all",
            options: [
              { label: "All Statuses", value: "all" },
              { label: "Pending", value: "pending" },
              { label: "Quoted", value: "quoted" },
              { label: "Closed", value: "closed" },
              { label: "Rejected", value: "rejected" },
            ],
          },
        ]}
      />

      <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs text-stone-500">
              <tr>
                <th className="py-3.5 px-4 font-semibold">Type & Requirement</th>
                <th className="py-3.5 px-4 font-semibold">Buyer</th>
                <th className="py-3.5 px-4 font-semibold">Seller</th>
                <th className="py-3.5 px-4 font-semibold">Quantity</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold">Date</th>
                <th className="py-3.5 px-4 font-semibold text-right">Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-700">
              {enquiries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-stone-500">
                    No enquiries found.
                  </td>
                </tr>
              ) : (
                enquiries.map((enq) => {
                  const isRfq = !enq.product_id;
                  const quotesCount = enq.quotes_count;
                  const specs = (enq.specifications as Record<string, unknown>) || {};
                  const productName = isRfq
                    ? (specs.product_name as string | undefined) || (specs.material_type as string | undefined) || (specs.stone_variety as string | undefined) || "Custom Stone RFQ"
                    : enq.product?.name || "Product Enquiry";
                  const buyerName = enq.buyer?.full_name || enq.guest_name || (specs.buyer_name as string | undefined) || "Stone Buyer";
                  const buyerLocation =
                    enq.delivery_location ||
                    (specs.delivery_location as string | undefined) ||
                    [enq.buyer?.city, enq.buyer?.state].filter(Boolean).join(", ") ||
                    "India";
                  const buyerPhone =
                    enq.guest_phone ||
                    (specs.buyer_phone as string | undefined) ||
                    (specs.contact_phone as string | undefined) ||
                    null;

                  return (
                    <tr key={enq.id} className="hover:bg-stone-100 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-stone-900">
                            {productName}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.2 text-xs font-bold uppercase font-mono ${
                              isRfq
                                ? "bg-amber-500/15 text-amber-700 border border-amber-500/30"
                                : "bg-stone-100 text-stone-500"
                            }`}
                          >
                            {isRfq ? "RFQ" : "Product"}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-stone-500 font-mono">
                          {specs.product_name ? `Requirement: ${specs.product_name}` : enq.description}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-stone-800">
                          {buyerName}
                        </div>
                        <div className="text-xs text-stone-500">
                          {buyerLocation}
                          {buyerPhone && <span className="ml-1 text-amber-400/90 font-mono">({buyerPhone})</span>}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-stone-700">
                        {enq.seller_name}
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        {enq.quantity} {enq.unit}
                      </td>
                      <td className="py-3.5 px-4">
                        <EnquiryStatusBadge status={enq.status} />
                        {quotesCount > 0 && (
                          <div className="mt-0.5 text-xs text-stone-500 font-mono">
                            {quotesCount} {quotesCount === 1 ? "quote" : "quotes"}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-stone-500 font-mono text-xs">
                        {new Date(enq.created_at).toLocaleDateString("en-IN")}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/admin/enquiries/${enq.id}`}
                          className="inline-flex items-center rounded-lg border border-stone-300 bg-stone-100 px-3 py-1 text-xs font-medium text-stone-800 hover:border-amber-500/50 hover:bg-stone-200 hover:text-stone-900 transition-colors"
                        >
                          Inspect →
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center pt-2">
          <Pagination page={page} totalPages={totalPages} baseUrl="/admin/enquiries" />
        </div>
      )}
    </div>
  );
}
