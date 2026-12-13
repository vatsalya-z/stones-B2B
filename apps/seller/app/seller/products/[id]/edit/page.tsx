import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@stone/ui";
import { ProductForm } from "@/components/seller/product-form";
import { UNVERIFIED_SAVED_MESSAGE } from "@/components/seller/product-messages";
import {
  getAllCategoriesHierarchy,
  getSellerContext,
  getSellerProductById,
} from "@/features/seller/queries";

export const metadata: Metadata = {
  title: "Edit Product",
};

interface EditSellerProductPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}

export default async function EditSellerProductPage({
  params,
  searchParams,
}: EditSellerProductPageProps) {
  const { id } = await params;
  const sp = await searchParams;

  const [ctx, categories] = await Promise.all([
    getSellerContext(),
    getAllCategoriesHierarchy(),
  ]);

  if (!ctx.sellerProfile) {
    notFound();
  }

  const product = await getSellerProductById(ctx.sellerProfile.id, id);
  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/seller/dashboard" },
            { label: "Products", href: "/seller/products" },
            { label: product.name },
          ]}
        />
        <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
          {product.name}
        </h1>
      </div>

      {sp.saved === "verify" && (
        <div className="rounded-xl border border-warn-200 bg-warn-50 px-4 py-3 text-sm font-medium text-warn-800">
          {UNVERIFIED_SAVED_MESSAGE}{" "}
          <Link href="/seller/verification" className="font-semibold underline">
            Go to verification
          </Link>
        </div>
      )}
      {sp.saved === "1" && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
          Product saved. You can add more photos or change details any time below.
        </div>
      )}

      <ProductForm
        mode="edit"
        categories={categories}
        sellerVerificationStatus={ctx.sellerProfile.verification_status}
        hasSellerProfile={true}
        initialProduct={product}
      />
    </div>
  );
}

