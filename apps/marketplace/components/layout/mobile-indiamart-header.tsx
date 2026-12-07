"use client";

import { BrandLogo } from "@stone/ui";
import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { MobileNav } from "./mobile-nav";
import { BuyerSignInModal } from "@/components/auth/buyer-signin-modal";
import { SearchLeadModal } from "@/components/search-lead-modal";

interface ISpeechRecognitionEvent {
  results?: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface ISpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: ISpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
}

interface ISpeechRecognitionConstructor {
  new (): ISpeechRecognitionInstance;
}

/**
 * Microphone voice icon with dual-color accents (matching IndiaMART's red/teal mic)
 */
function IndiaMartMicIcon({
  className = "h-5 w-5",
  isListening = false,
}: {
  className?: string;
  isListening?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Upper Mic capsule: Amber-600 */}
      <rect
        x="9"
        y="3"
        width="6"
        height="11"
        rx="3"
        fill={isListening ? "#ef4444" : "#1F6B55"}
      />
      {/* Mic holder bracket */}
      <path
        d="M5 10v1a7 7 0 0 0 14 0v-1"
        stroke="#ef4444"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Stem & Stand */}
      <path
        d="M12 18v3m-4 0h8"
        stroke="#ef4444"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface MobileIndiaMartHeaderProps {
  isLoggedIn: boolean;
  userEmail?: string | null;
  userName?: string | null;
}

export function MobileIndiaMartHeader({
  isLoggedIn,
  userEmail,
  userName,
}: MobileIndiaMartHeaderProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [modalQuery, setModalQuery] = useState("");
  const [isListening, setIsListening] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Derive initial for avatar circle (e.g. 'S' or user name initial)
  const avatarInitial = isLoggedIn
    ? (userName?.charAt(0) || userEmail?.charAt(0) || "S").toUpperCase()
    : "S";

  function handleAvatarClick() {
    if (isLoggedIn) {
      // /dashboard sends each role to the right place (buyers to /buyer/dashboard).
      router.push("/dashboard");
    } else {
      setIsAuthModalOpen(true);
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = query.trim();
    if (!clean) {
      router.push("/products");
      return;
    }
    if (isLoggedIn) {
      router.push(`/products?q=${encodeURIComponent(clean)}`);
    } else {
      // Guest: capture lead inquiry modal
      setModalQuery(clean);
      setIsLeadModalOpen(true);
    }
  }


  function handleMicClick() {
    // Check SpeechRecognition browser API
    const SpeechRecognition =
      (
        window as unknown as {
          SpeechRecognition?: ISpeechRecognitionConstructor;
          webkitSpeechRecognition?: ISpeechRecognitionConstructor;
        }
      ).SpeechRecognition ||
      (
        window as unknown as {
          SpeechRecognition?: ISpeechRecognitionConstructor;
          webkitSpeechRecognition?: ISpeechRecognitionConstructor;
        }
      ).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // Fallback: focus input if voice not supported
      searchInputRef.current?.focus();
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: ISpeechRecognitionEvent) => {
        const spoken = event.results?.[0]?.[0]?.transcript;
        if (spoken) {
          setQuery(spoken);
          if (isLoggedIn) {
            router.push(`/products?q=${encodeURIComponent(spoken)}`);
          } else {
            setModalQuery(spoken);
            setIsLeadModalOpen(true);
          }
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch {
      setIsListening(false);
      searchInputRef.current?.focus();
    }
  }

  return (
    <>
      <div className="w-full flex flex-col print:hidden">
        {/* ── ROW 1: IndiaMART-Style Solid Top Bar ──────────────────── */}
        <div className="relative z-10 flex h-14 items-center justify-between bg-brand-800 px-3 text-white">
          {/* Left: Hamburger Icon */}
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="relative flex h-10 w-10 items-center justify-center rounded-lg text-white hover:bg-white/10"
            aria-label="Open navigation menu"
          >
            <div className="flex flex-col gap-1 w-5" aria-hidden="true">
              <span className="h-0.5 w-5 bg-white rounded-full transition-all" />
              <span className="h-0.5 w-5 bg-white rounded-full transition-all" />
              <span className="h-0.5 w-5 bg-white rounded-full transition-all" />
            </div>
          </button>

          {/* Center: StonesDekho Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 focus:outline-none active:scale-98 transition-transform"
            aria-label="StonesDekho — Home"
          >
            <BrandLogo inverted markSize={30} textClassName="text-lg" />
          </Link>

          {/* Right: Circular Avatar Profile Button (Letter 'S' or User Initial) */}
          <button
            type="button"
            onClick={handleAvatarClick}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-bold text-brand-800 hover:bg-sand-100"
            aria-label={isLoggedIn ? "Account Profile" : "Sign In to StonesDekho"}
            title={isLoggedIn ? "Account Profile" : "Sign In to StonesDekho"}
          >
            <span>{avatarInitial}</span>
          </button>
        </div>

        {/* ── ROW 2: High-Contrast Search Omnibar (No Bottom Border, Increased Height) ───────────────────── */}
        <div className="border-b border-stone-200 bg-white px-3 py-2.5">
          <form
            onSubmit={handleSearchSubmit}
            className="relative flex h-11 w-full items-center rounded-lg border border-stone-300 bg-white px-3 focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-600/15"
            role="search"
          >

            {/* Left: Search Icon */}
            <Search className="mr-2.5 h-4 w-4 shrink-0 text-stone-500" aria-hidden="true" />

            {/* Middle: Text Input with IndiaMART-style placeholder */}
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search marble, granite, suppliers…"
              className="w-full bg-transparent pr-1 text-base text-stone-900 placeholder:text-stone-500 focus:outline-none"
            />

            {/* Clear Button if query is typed */}
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="p-1 mr-1 text-stone-400 hover:text-stone-700 transition-colors"
                title="Clear search"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}


            {/* Right: Microphone Voice Search Icon */}
            <button
              type="button"
              onClick={handleMicClick}
              className={`p-1 ml-1 text-stone-600 hover:opacity-85 transition-opacity flex items-center justify-center shrink-0 cursor-pointer active:scale-95 ${
                isListening ? "animate-pulse" : ""
              }`}
              title="Voice Search"
              aria-label="Search by voice"
            >
              <IndiaMartMicIcon className="w-5 h-5" isListening={isListening} />
            </button>
          </form>
        </div>
      </div>

      {/* ── Slide-over Mobile Navigation Drawer ─────────────────────── */}
      <MobileNav
        isLoggedIn={isLoggedIn}
        userEmail={userEmail}
        userName={userName}
        isOpen={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        hideDefaultTrigger={true}
      />

      {/* ── Guest Buyer Sign-in Modal ──────────────────────────────── */}
      <BuyerSignInModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={() => {
          setIsAuthModalOpen(false);
          router.refresh();
        }}
      />

      {/* ── Search Lead Capture Modal ──────────────────────────────── */}
      <SearchLeadModal
        isOpen={isLeadModalOpen}
        initialQuery={modalQuery}
        onClose={() => setIsLeadModalOpen(false)}
        onSuccess={(searched) => {
          setIsLeadModalOpen(false);
          router.push(`/products?q=${encodeURIComponent(searched)}`);
        }}
      />
    </>
  );
}
