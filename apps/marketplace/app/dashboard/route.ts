import { NextResponse, type NextRequest } from "next/server";
import { getPortalBaseUrl } from "@stone/utils";
import { getSupabaseServerClient } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const { origin } = new URL(request.url);

  try {
    const supabase = await getSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.redirect(new URL("/login", origin));
    }

    // Fetch user roles
    const { data: roleRows } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id);

    const roles = (roleRows || []).map((r) => r.role);

    if (roles.includes("seller")) {
      const isProd = process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production";
      const sellerUrl =
        process.env.NEXT_PUBLIC_SELLER_URL ||
        (isProd ? "https://seller.stonesdekho.com" : "http://localhost:3002");
      if (sellerUrl && !sellerUrl.includes(origin)) {
        return NextResponse.redirect(new URL("/seller/dashboard", sellerUrl));
      }
      return NextResponse.redirect(new URL("/auth/pending", origin));
    }

    if (roles.includes("admin")) {
      const adminUrl = getPortalBaseUrl("admin");
      if (adminUrl && !adminUrl.includes(origin)) {
        return NextResponse.redirect(new URL("/admin/dashboard", adminUrl));
      }
      return NextResponse.redirect(new URL("/", origin));
    }

    // Buyer or default user: the buyer area lives on the public site itself.
    return NextResponse.redirect(new URL("/buyer/dashboard", origin));
  } catch (err) {
    console.error("[Dashboard Route Error]:", err);
    return NextResponse.redirect(new URL("/profile", origin));
  }
}
