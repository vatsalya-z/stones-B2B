"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@stone/ui";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";

interface BuyerSignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

/** Email + password sign-in in the site-wide side sheet. Phone sign-in is not available yet. */
export function BuyerSignInModal({ isOpen, onClose, onSuccess }: BuyerSignInModalProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setDone(false);
    const t = window.setTimeout(() => emailRef.current?.focus(), 350);
    return () => window.clearTimeout(t);
  }, [isOpen]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError("Enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.error) {
        setError(data.error || "Wrong email or password.");
        setLoading(false);
        return;
      }
      setDone(true);
      window.setTimeout(() => {
        onClose();
        if (onSuccess) onSuccess();
        else window.location.reload();
      }, 800);
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setLoading(false);
    }
  }

  return (
    <Sheet
      open={isOpen}
      onClose={onClose}
      badge={<BrandLogo markSize={24} textClassName="text-sm" />}
      title="Sign in"
      description="See your quotes, orders and messages in one place."
    >
      {done ? (
        <div className="flex flex-col items-center py-10 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-8 ring-brand-50/60">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </span>
          <p className="mt-4 text-lg font-semibold text-stone-900">Signed in</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {error ? (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <div>
            <label htmlFor="signin-email" className="label-base">
              Email
            </label>
            <input
              ref={emailRef}
              id="signin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="input-base"
              required
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="signin-password" className="text-sm font-semibold text-stone-800">
                Password
              </label>
              <Link href="/forgot-password" onClick={onClose} className="text-sm font-medium text-brand-700 hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="signin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-base pr-12"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-stone-500 hover:text-stone-800"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary btn-lg group w-full">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Signing in…
              </>
            ) : (
              <>
                Sign in
                <ArrowRight className="btn-arrow" aria-hidden="true" />
              </>
            )}
          </button>

          <p className="text-center text-sm text-stone-600">
            New to StonesDekho?{" "}
            <Link href="/register" onClick={onClose} className="font-semibold text-brand-700 hover:underline">
              Create an account
            </Link>
          </p>
        </form>
      )}
    </Sheet>
  );
}
