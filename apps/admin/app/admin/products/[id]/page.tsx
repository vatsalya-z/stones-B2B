import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminContext } from "@/features/admin/guard";
import { getAdminProductDetail } from "@/features/admin/queries";
import { ProductModerationBadge } from "@/components/admin/status-badges";
import { ProductActionsPanel } from "./product-actions-panel";
import { ProductModerationGallery } from "./product-moderation-gallery";
import { getPortalUrl } from "@stone/utils";

export const dynamic = "force-dynamic";

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminProductDetailPage({ params }: ProductDetailPageProps) {
  const ctx = await getAdminContext();
  const { id } = await params;

  const data = await getAdminProductDetail(id, ctx);
  if (!data) {
    notFound();
  }

  const { product, specifications, images, auditHistory, seller, category } = data;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 transition-colors"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Products
        </Link>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-stone-900">{product.name}</h1>
              <ProductModerationBadge status={product.moderation_status} />
            </div>
            <p className="mt-1 text-xs text-stone-500 font-mono">
              Slug: /{product.slug} • Added {new Date(product.created_at).toLocaleDateString("en-IN")}
            </p>
          </div>

          {product.moderation_status === "approved" && (
            <Link
              href={getPortalUrl("marketplace", `/products/${product.slug}`)}
              rel="noopener noreferrer"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 hover:text-amber-700"
            >
              <span>View on Marketplace</span>
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </Link>
          )}
        </div>
      </div>

      {/* Moderation Controls Panel */}
      <ProductActionsPanel
        productId={product.id}
        currentStatus={product.moderation_status}
        sellerVerified={seller?.verification_status === "verified"}
        sellerName={seller?.business_name ?? null}
      />

      {/* Rejection / Moderator note if present */}
      {product.rejection_reason && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4">
          <p className="text-xs font-semibold text-red-700">Rejection Reason / Moderator Feedback:</p>
          <p className="mt-1 text-xs text-red-200 leading-relaxed">{product.rejection_reason}</p>
        </div>
      )}

      {/* Gallery & Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Gallery */}
        <div className="lg:col-span-2 rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-stone-900 border-b border-stone-200 pb-3">
            Product Image Gallery ({images.length} images)
          </h2>

          <ProductModerationGallery
            images={images}
            productName={product.name}
            slug={product.slug}
            stoneType={product.material_type}
          />
        </div>

        {/* Pricing & Supplier */}
        <div className="space-y-6">
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-stone-900 border-b border-stone-200 pb-3">
              Commercial Details
            </h2>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <span className="text-stone-500">Price per Unit</span>
                <p className="mt-0.5 text-xl font-bold font-mono text-stone-900">
                  ₹{Number(product.price || 0).toLocaleString("en-IN")}{" "}
                  <span className="text-xs text-stone-500 font-sans">/ {product.unit}</span>
                </p>
              </div>
              <div>
                <span className="text-stone-500">Minimum Order Quantity</span>
                <p className="mt-0.5 font-medium text-stone-800">
                  {product.minimum_order_quantity || 1} {product.unit}
                </p>
              </div>
              <div>
                <span className="text-stone-500">Category</span>
                <p className="mt-0.5 font-medium text-stone-800">{category?.name || "Uncategorized"}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-stone-900 border-b border-stone-200 pb-3">
              Supplier Info
            </h2>
            {seller ? (
              <div className="mt-4 space-y-2 text-xs">
                <Link
                  href={`/admin/sellers/${seller.id}`}
                  className="font-medium text-stone-900 hover:text-amber-700 text-sm block"
                >
                  {seller.business_name}
                </Link>
                <p className="text-stone-500">Owner: {seller.owner_name || "—"}</p>
                <p className="text-stone-500">
                  {seller.city ? `${seller.city}, ${seller.state || "India"}` : "India"}
                </p>
                <div className="pt-2">
                  <Link
                    href={`/admin/sellers/${seller.id}`}
                    className="text-xs text-amber-500 hover:text-amber-700"
                  >
                    View Supplier Profile →
                  </Link>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-xs text-stone-500">Supplier information unavailable.</p>
            )}
          </div>
        </div>
      </div>

      {/* Technical Specifications */}
      <div className="rounded-xl border border-stone-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-stone-900 border-b border-stone-200 pb-3">
          Stone Technical Specifications
        </h2>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-stone-500">Material Type</span>
            <p className="mt-0.5 font-medium text-stone-800">{product.material_type || "—"}</p>
          </div>
          <div>
            <span className="text-stone-500">Colour</span>
            <p className="mt-0.5 font-medium text-stone-800">{product.colour || "—"}</p>
          </div>
          <div>
            <span className="text-stone-500">Surface Finish</span>
            <p className="mt-0.5 font-medium text-stone-800">{product.finish || "—"}</p>
          </div>
          <div>
            <span className="text-stone-500">Origin Quarry / State</span>
            <p className="mt-0.5 font-medium text-stone-800">{product.stone_origin || "India"}</p>
          </div>

          {specifications.map((spec) => (
            <div key={spec.id}>
              <span className="text-stone-500">{spec.specification_name}</span>
              <p className="mt-0.5 font-medium text-stone-800">{spec.specification_value}</p>
            </div>
          ))}
        </div>

        {product.description && (
          <div className="mt-6 pt-4 border-t border-stone-200 text-xs">
            <span className="text-stone-500">Product Description</span>
            <p className="mt-1 leading-relaxed text-stone-700">{product.description}</p>
          </div>
        )}
      </div>

      {/* Audit History */}
      <div className="rounded-xl border border-stone-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-stone-900 border-b border-stone-200 pb-3">
          Product Moderation History
        </h2>

        <div className="mt-4 divide-y divide-stone-100 max-h-60 overflow-y-auto">
          {auditHistory.length === 0 ? (
            <p className="py-4 text-center text-xs text-stone-500">No audit events recorded.</p>
          ) : (
            auditHistory.map((item) => (
              <div key={item.id} className="py-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold text-amber-700">{item.action}</span>
                  <span className="text-xs text-stone-500 font-mono">
                    {new Date(item.created_at).toLocaleString("en-IN")}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-stone-500 font-mono">
                  by {item.actor?.email || item.admin_user_id || "System"}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
