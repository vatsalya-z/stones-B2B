"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setSiteLeadFollowupAction, updateSiteLeadAction } from "@/features/admin/actions";

const STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "qualified", label: "Qualified" },
  { value: "converted", label: "Converted" },
  { value: "closed", label: "Closed" },
];

const STATUS_STYLE: Record<string, string> = {
  new: "border-sky-200 bg-sky-50 text-sky-800",
  contacted: "border-amber-200 bg-amber-50 text-amber-800",
  qualified: "border-violet-200 bg-violet-50 text-violet-800",
  converted: "border-emerald-200 bg-emerald-50 text-emerald-800",
  closed: "border-stone-200 bg-stone-100 text-stone-600",
};

/** yyyy-mm-dd in India time, for <input type="date">. */
function toIstDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(new Date(iso).getTime() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}

export function SiteLeadControls({
  leadId,
  status,
  notes,
  assignedTo,
  followUpAt,
  owners,
}: {
  leadId: string;
  status: string;
  notes: string | null;
  assignedTo: string | null;
  followUpAt: string | null;
  owners: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [current, setCurrent] = useState(status);
  const [draft, setDraft] = useState(notes ?? "");
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [owner, setOwner] = useState(assignedTo ?? "");
  const [date, setDate] = useState(toIstDate(followUpAt));
  const today = toIstDate(new Date().toISOString());
  const open = current === "new" || current === "contacted" || current === "qualified";
  const overdue = open && date !== "" && date < today;
  const dueToday = open && date !== "" && date === today;

  function saveFollowup(nextOwner: string, nextDate: string) {
    setError(null);
    start(async () => {
      const res = await setSiteLeadFollowupAction({
        leadId,
        assignedTo: nextOwner || null,
        followUpDate: nextDate || null,
      });
      if (!res.success) {
        setError(res.error ?? "Could not save.");
        setOwner(assignedTo ?? "");
        setDate(toIstDate(followUpAt));
        return;
      }
      router.refresh();
    });
  }

  function save(nextStatus: string, nextNotes?: string) {
    setError(null);
    start(async () => {
      const res = await updateSiteLeadAction({ leadId, status: nextStatus, notes: nextNotes });
      if (!res.success) {
        setError(res.error ?? "Could not save.");
        setCurrent(status);
        return;
      }
      setEditing(false);
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <select
        value={current}
        disabled={pending}
        onChange={(e) => {
          setCurrent(e.target.value);
          save(e.target.value);
        }}
        aria-label="Lead status"
        className={`h-9 w-full rounded-lg border px-2.5 text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-brand-600/10 ${STATUS_STYLE[current] ?? ""}`}
      >
        {STATUSES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>

      <select
        value={owner}
        disabled={pending}
        onChange={(e) => {
          setOwner(e.target.value);
          saveFollowup(e.target.value, date);
        }}
        aria-label="Lead owner"
        className="h-9 w-full rounded-lg border border-stone-300 bg-white px-2.5 text-sm text-stone-800 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/10"
      >
        <option value="">Unassigned</option>
        {owners.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>

      <label className="block">
        <span className="mb-1 flex items-center justify-between text-xs text-stone-500">
          Follow up on
          {overdue ? (
            <span className="rounded-full bg-red-50 px-2 py-0.5 font-semibold text-red-700">Overdue</span>
          ) : dueToday ? (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-800">Today</span>
          ) : null}
        </span>
        <input
          type="date"
          value={date}
          disabled={pending}
          onChange={(e) => {
            setDate(e.target.value);
            saveFollowup(owner, e.target.value);
          }}
          className={`h-9 w-full rounded-lg border bg-white px-2.5 text-sm text-stone-800 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/10 ${overdue ? "border-red-300" : "border-stone-300"}`}
        />
      </label>

      {editing ? (
        <div className="space-y-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            maxLength={4000}
            placeholder="Call notes, next step…"
            className="input-base text-sm"
          />
          <div className="flex gap-2">
            <button type="button" disabled={pending} onClick={() => save(current, draft)} className="btn-primary btn-sm flex-1">
              {pending ? "Saving…" : "Save"}
            </button>
            <button type="button" disabled={pending} onClick={() => { setDraft(notes ?? ""); setEditing(false); }} className="btn-ghost btn-sm">
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setEditing(true)} className="text-left text-sm text-stone-600 hover:text-brand-700">
          {notes ? <span className="line-clamp-2">{notes}</span> : <span className="font-medium text-brand-700">+ Add note</span>}
        </button>
      )}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
