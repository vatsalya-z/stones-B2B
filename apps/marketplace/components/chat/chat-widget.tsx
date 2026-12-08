"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Bot, CheckCircle2, Loader2, MessageCircle, Send, X } from "lucide-react";
import { BrandLogo, cn } from "@stone/ui";
import { trackGenerateLead } from "@/lib/analytics/gtag";

/** Digits only, with country code, e.g. 919876543210. Set NEXT_PUBLIC_WHATSAPP_NUMBER to show the WhatsApp option. */
const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");

type Intent = "buy" | "sell" | "support" | "other";
type StepKey = "intent" | "stone" | "quantity" | "city" | "message" | "name" | "phone" | "done";

interface Msg {
  from: "bot" | "user";
  text: string;
}

interface Answers {
  intent?: Intent;
  stone?: string;
  quantity?: string;
  city?: string;
  message?: string;
  name?: string;
  phone?: string;
}

const FLOWS: Record<Intent, StepKey[]> = {
  buy: ["stone", "quantity", "city", "name", "phone"],
  sell: ["stone", "city", "name", "phone"],
  support: ["message", "name", "phone"],
  other: ["message", "name", "phone"],
};

const INTENTS: Array<{ value: Intent; label: string }> = [
  { value: "buy", label: "I want to buy stone" },
  { value: "sell", label: "I sell stone" },
  { value: "support", label: "Help with my order or account" },
  { value: "other", label: "Something else" },
];

function question(step: StepKey, a: Answers): string {
  switch (step) {
    case "stone":
      return a.intent === "sell" ? "Which stone do you supply?" : "Which stone are you looking for?";
    case "quantity":
      return "Roughly how much do you need?";
    case "city":
      return a.intent === "sell" ? "Which city are you based in?" : "Which city should it be delivered to?";
    case "message":
      return "Tell us briefly what you need.";
    case "name":
      return "What's your name?";
    case "phone":
      return `Thanks${a.name ? `, ${a.name.split(" ")[0]}` : ""}. Which mobile number should our team call?`;
    default:
      return "";
  }
}

const SUGGESTIONS: Partial<Record<StepKey, string[]>> = {
  stone: ["Marble", "Granite", "Sandstone", "Kota stone", "Quartzite"],
  quantity: ["Under 500 sq ft", "500 – 2,000 sq ft", "2,000+ sq ft", "Not sure yet"],
};

const PLACEHOLDER: Partial<Record<StepKey, string>> = {
  stone: "e.g. Makrana white marble",
  quantity: "e.g. 1,200 sq ft",
  city: "e.g. Jaipur",
  message: "Type your message",
  name: "Your name",
  phone: "10-digit mobile number",
};

function isValidPhone(v: string) {
  const d = v.replace(/\D/g, "");
  const ten = d.length === 12 && d.startsWith("91") ? d.slice(2) : d.length === 11 && d.startsWith("0") ? d.slice(1) : d;
  return /^[6-9]\d{9}$/.test(ten);
}

export function ChatWidget() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"menu" | "chat">("menu");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState<StepKey>("intent");
  const [input, setInput] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing, step]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (view === "chat" && !typing && step !== "intent" && step !== "done") inputRef.current?.focus();
  }, [view, step, typing]);

  const whatsappHref = useMemo(() => {
    if (!WHATSAPP_NUMBER) return null;
    const text = encodeURIComponent("Hi StonesDekho, I need help with natural stone.");
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
  }, []);

  function botSay(text: string) {
    setTyping(true);
    window.setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { from: "bot", text }]);
    }, 450);
  }

  function startChat() {
    setView("chat");
    if (messages.length === 0) {
      setMessages([{ from: "bot", text: "Hi! I'm the StonesDekho assistant. What can we help you with?" }]);
    }
  }

  function restart() {
    setMessages([{ from: "bot", text: "Hi! I'm the StonesDekho assistant. What can we help you with?" }]);
    setAnswers({});
    setStep("intent");
    setInput("");
    setInputError(null);
  }

  function chooseIntent(intent: Intent) {
    const label = INTENTS.find((i) => i.value === intent)?.label ?? "";
    const next = FLOWS[intent][0]!;
    const a = { intent };
    setAnswers(a);
    setMessages((m) => [...m, { from: "user", text: label }]);
    setStep(next);
    botSay(question(next, a));
  }

  async function submitLead(a: Answers) {
    setSending(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intent: a.intent,
          name: a.name,
          phone: a.phone,
          stone: a.stone,
          quantity: a.quantity,
          city: a.city,
          message: a.message,
          pagePath: pathname,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setStep("phone");
        botSay(data.error ?? "Sorry, that didn't go through. Please try again.");
        return;
      }
      trackGenerateLead({ leadSource: "chat_assistant" });
      setStep("done");
      botSay(
        a.intent === "sell"
          ? "Got it. Our supplier team will call you soon. You can also create your seller account now."
          : "Got it. Our team will call you soon on that number.",
      );
    } catch {
      setStep("phone");
      botSay("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  function answer(value: string) {
    const text = value.trim();
    if (!text || !answers.intent || typing || sending) return;
    if (step === "name" && text.length < 2) {
      setInputError("Enter your name");
      return;
    }
    if (step === "phone" && !isValidPhone(text)) {
      setInputError("Enter a 10-digit mobile number");
      return;
    }
    setInputError(null);
    setInput("");
    const a: Answers = { ...answers, [step]: text };
    setAnswers(a);
    setMessages((m) => [...m, { from: "user", text }]);

    const flow = FLOWS[answers.intent];
    const idx = flow.indexOf(step);
    const next = flow[idx + 1];
    if (next) {
      setStep(next);
      botSay(question(next, a));
    } else {
      void submitLead(a);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    answer(input);
  }

  const showInput = view === "chat" && step !== "intent" && step !== "done";

  return (
    <>
      <AnimatePresence>
        {open ? (
          <motion.div
            key="panel"
            role="dialog"
            aria-modal="false"
            aria-label="Chat with StonesDekho"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "fixed inset-x-3 z-[60] flex origin-bottom-right flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl sm:inset-x-auto sm:right-6 sm:w-[380px]",
              "bottom-[9.25rem] lg:bottom-24",
              view === "chat" ? "h-[min(560px,calc(100dvh-11rem))] lg:h-[min(560px,calc(100dvh-8rem))]" : "",
            )}
          >
            {/* Header */}
            <div className="relative overflow-hidden bg-brand-800 px-5 pb-5 pt-4 text-white">
              <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-sand-300/25 blur-2xl" aria-hidden="true" />
              <div className="relative flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {view === "chat" ? (
                    <button
                      type="button"
                      onClick={() => setView("menu")}
                      className="-ml-1.5 flex h-9 w-9 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white"
                      aria-label="Back"
                    >
                      <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                  ) : null}
                  <BrandLogo inverted markSize={26} textClassName="text-base" />
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-white/80 transition-transform hover:rotate-90 hover:bg-white/10 hover:text-white"
                  aria-label="Close chat"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              {view === "menu" ? (
                <div className="relative mt-4">
                  <p className="text-xl font-bold">Hi there 👋</p>
                  <p className="mt-1 text-sm text-white/75">How would you like to talk to us?</p>
                </div>
              ) : (
                <p className="relative mt-2 flex items-center gap-1.5 text-xs text-white/75">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                  Assistant · our team follows up by phone
                </p>
              )}
            </div>

            {view === "menu" ? (
              <div className="space-y-3 p-4">
                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-4 rounded-2xl border border-stone-200 p-4 transition-all hover:-translate-y-0.5 hover:border-[#25D366] hover:shadow-soft"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
                      <WhatsAppIcon className="h-6 w-6" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-stone-900">Chat on WhatsApp</span>
                      <span className="block text-sm text-stone-600">Talk to our team directly</span>
                    </span>
                    <ArrowRight className="btn-arrow text-stone-400" aria-hidden="true" />
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={startChat}
                  className="group flex w-full items-center gap-4 rounded-2xl border border-stone-200 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-brand-600 hover:shadow-soft"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                    <Bot className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-stone-900">Chat with assistant</span>
                    <span className="block text-sm text-stone-600">Share your need, we call you back</span>
                  </span>
                  <ArrowRight className="btn-arrow text-stone-400" aria-hidden="true" />
                </button>
                <p className="pt-1 text-center text-xs text-stone-500">
                  Or{" "}
                  <Link href="/request-quote" onClick={() => setOpen(false)} className="font-semibold text-brand-700 hover:underline">
                    post a full requirement
                  </Link>{" "}
                  to get supplier quotes.
                </p>
              </div>
            ) : (
              <>
                <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-stone-50 px-4 py-4" aria-live="polite">
                  {messages.map((m, i) => (
                    <div key={i} className={cn("flex", m.from === "user" ? "justify-end" : "justify-start")}>
                      <p
                        className={cn(
                          "max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                          m.from === "user"
                            ? "rounded-br-md bg-brand-600 text-white"
                            : "rounded-bl-md border border-stone-200 bg-white text-stone-800",
                        )}
                      >
                        {m.text}
                      </p>
                    </div>
                  ))}

                  {typing ? (
                    <div className="flex justify-start" aria-label="Assistant is typing">
                      <span className="flex gap-1 rounded-2xl rounded-bl-md border border-stone-200 bg-white px-3.5 py-3">
                        {[0, 1, 2].map((d) => (
                          <span
                            key={d}
                            className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400"
                            style={{ animationDelay: `${d * 120}ms` }}
                          />
                        ))}
                      </span>
                    </div>
                  ) : null}

                  {!typing && step === "intent" ? (
                    <div className="flex flex-col items-end gap-2 pt-1">
                      {INTENTS.map((i) => (
                        <button
                          key={i.value}
                          type="button"
                          onClick={() => chooseIntent(i.value)}
                          className="rounded-full border border-brand-600/30 bg-white px-4 py-2 text-sm font-medium text-brand-800 transition-colors hover:bg-brand-50"
                        >
                          {i.label}
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {!typing && SUGGESTIONS[step] ? (
                    <div className="flex flex-wrap justify-end gap-2 pt-1">
                      {SUGGESTIONS[step]!.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => answer(s)}
                          className="rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-sm text-stone-700 transition-colors hover:border-brand-600 hover:text-brand-700"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {!typing && step === "done" ? (
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center gap-2 text-sm font-medium text-brand-700">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Details sent
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {answers.intent === "sell" ? (
                          <Link href="/register/seller" onClick={() => setOpen(false)} className="btn-primary btn-sm">
                            Create seller account
                          </Link>
                        ) : (
                          <Link href="/products" onClick={() => setOpen(false)} className="btn-primary btn-sm">
                            Browse stone
                          </Link>
                        )}
                        <button type="button" onClick={restart} className="btn-secondary btn-sm">
                          Start again
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>

                {showInput ? (
                  <form onSubmit={onSubmit} className="border-t border-stone-100 bg-white p-3">
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
                    <div className="flex items-center gap-2">
                      <input
                        ref={inputRef}
                        value={input}
                        onChange={(e) => {
                          setInput(e.target.value);
                          if (inputError) setInputError(null);
                        }}
                        type={step === "phone" ? "tel" : "text"}
                        inputMode={step === "phone" ? "tel" : "text"}
                        autoComplete={step === "phone" ? "tel" : step === "name" ? "name" : "off"}
                        placeholder={PLACEHOLDER[step]}
                        aria-label={question(step, answers)}
                        aria-invalid={inputError ? true : undefined}
                        readOnly={sending}
                        className="input-base h-11 flex-1 rounded-full"
                        maxLength={step === "message" ? 1000 : 120}
                      />
                      <button
                        type="submit"
                        disabled={sending || typing || !input.trim()}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white transition-colors hover:bg-brand-700 disabled:opacity-50"
                        aria-label="Send"
                      >
                        {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
                      </button>
                    </div>
                    {inputError ? <p className="mt-1.5 px-3 text-sm text-red-600">{inputError}</p> : null}
                    {step === "phone" ? (
                      <p className="mt-1.5 px-3 text-xs text-stone-500">
                        We only use this to call you about your enquiry.{" "}
                        <Link href="/privacy" className="underline">
                          Privacy
                        </Link>
                      </p>
                    ) : null}
                  </form>
                ) : null}
              </>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Chat with us"}
        className={cn(
          "group fixed right-4 z-[60] flex h-14 min-w-14 items-center justify-center gap-2 rounded-full bg-brand-700 px-4 sm:pr-5 text-white shadow-lift transition-all duration-300 ease-out-soft hover:-translate-y-0.5 hover:bg-brand-800 sm:right-6 print:hidden",
          "bottom-[calc(5.25rem+env(safe-area-inset-bottom))] lg:bottom-6",
          open && "pl-4 pr-4",
        )}
      >
        <span className="relative flex h-6 w-6 items-center justify-center">
          {open ? <X className="h-6 w-6" aria-hidden="true" /> : <MessageCircle className="h-6 w-6" aria-hidden="true" />}
          {!open ? <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-sand-300 ring-2 ring-brand-700" aria-hidden="true" /> : null}
        </span>
        {!open ? <span className="hidden text-sm font-semibold sm:inline">Need help?</span> : null}
      </button>
    </>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35zM12.05 21.5h-.01a9.43 9.43 0 0 1-4.8-1.32l-.35-.2-3.57.94.95-3.48-.22-.36a9.41 9.41 0 0 1-1.44-5.02c0-5.2 4.24-9.44 9.45-9.44a9.38 9.38 0 0 1 6.68 2.77 9.38 9.38 0 0 1 2.76 6.68c0 5.21-4.24 9.44-9.45 9.44zm8.04-17.48A11.3 11.3 0 0 0 12.05.7C5.78.7.68 5.8.68 12.06c0 2 .52 3.96 1.52 5.68L.58 23.3l5.7-1.5a11.33 11.33 0 0 0 5.77 1.47h.01c6.26 0 11.36-5.1 11.36-11.36 0-3.04-1.18-5.89-3.33-8.04z" />
    </svg>
  );
}
