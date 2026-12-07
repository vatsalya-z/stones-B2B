import type { ReactNode } from "react";
import type { Metadata } from "next";
import { BrandLogo } from "@stone/ui";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false, follow: false },
};

export default function PasswordLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-stone-100 flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <BrandLogo markSize={36} textClassName="text-xl" />
        </div>
        {children}
      </div>
    </div>
  );
}
