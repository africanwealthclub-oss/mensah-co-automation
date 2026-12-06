// Shared browser-local store for the Mensah & Co demo.
// All state lives in localStorage, so the public page, admin and client
// views share one diary in the same browser. Sample data only.

import {
  seedConsultations,
  seedDeadlines,
  seedEnquiries,
  seedMatters,
  type Consultation,
  type Deadline,
  type Enquiry,
  type Matter,
} from "./data";

export interface FirmState {
  enquiries: Enquiry[];
  matters: Matter[];
  deadlines: Deadline[];
  consultations: Consultation[];
  activity: { id: string; at: string; text: string }[];
}

const KEY = "mensah-co-v1";
let cache: FirmState | null = null;

function seed(): FirmState {
  return {
    enquiries: seedEnquiries(),
    matters: seedMatters(),
    deadlines: seedDeadlines(),
    consultations: seedConsultations(),
    activity: [
      { id: "a1", at: new Date(Date.now() - 30 * 60 * 1000).toISOString(), text: "New WhatsApp enquiry from Adwoa T. — Land & Property. Auto-logged and assigned to Kwame Mensah." },
      { id: "a2", at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), text: "Kwabena O. uploaded GRA correspondence letter — 2 of 3 documents received." },
      { id: "a3", at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), text: "Auto-reply sent to Kwabena O. on WhatsApp with the enquiry form link." },
      { id: "a4", at: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(), text: "Partner alert: Akosua D. enquiry over 24 hours old with no reply. Auto follow-up sent." },
    ],
  };
}

export function loadState(): FirmState {
  if (cache) return cache;
  if (typeof window === "undefined") return seed();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      cache = JSON.parse(raw) as FirmState;
      return cache;
    }
  } catch {
    // fall through to seed
  }
  cache = seed();
  saveState(cache);
  return cache;
}

export function saveState(s: FirmState) {
  cache = s;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // storage unavailable — keep in-memory copy only
  }
}

export function resetDemo() {
  cache = seed();
  saveState(cache);
  return cache;
}

// ---- helpers ----

export function ageHours(iso: string): number {
  return Math.max(0, (Date.now() - new Date(iso).getTime()) / 3600000);
}

export function ageLabel(iso: string): string {
  const h = ageHours(iso);
  if (h < 1) return `${Math.max(1, Math.round(h * 60))} min ago`;
  if (h < 24) return `${Math.floor(h)}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ${Math.floor(h % 24)}h ago`;
}

export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function fmtTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function dayLabel(dateStr: string): string {
  const t = todayStr();
  if (dateStr === t) return "Today";
  const tm = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  if (dateStr === tm) return "Tomorrow";
  return new Date(dateStr + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

/** What the system should do next about this enquiry, automatically. */
export function nextAction(e: Enquiry): string {
  if (e.status === "cold") return "Marked cold — kept on file, no further auto follow-up";
  if (e.status === "engaged") return "Engaged — document checklist sent";
  if (e.status === "replied") return "Replied — awaiting client";
  const h = ageHours(e.receivedAt);
  const sent24 = e.followUps.some((f) => f.kind === "auto-24h");
  const sent72 = e.followUps.some((f) => f.kind === "auto-72h");
  if (h >= 72 && !sent72) return "2nd auto follow-up due now (72h rule)";
  if (h >= 24 && !sent24) return "Auto follow-up due now (24h rule)";
  if (sent24 && !sent72) return `2nd follow-up in ${Math.max(0, Math.ceil(72 - h))}h if no reply`;
  return `Auto follow-up in ${Math.max(0, Math.ceil(24 - h))}h if no reply`;
}

export function followUpDue(e: Enquiry): boolean {
  if (e.status === "cold" || e.status === "engaged" || e.status === "replied") return false;
  const h = ageHours(e.receivedAt);
  const sent24 = e.followUps.some((f) => f.kind === "auto-24h");
  const sent72 = e.followUps.some((f) => f.kind === "auto-72h");
  return (h >= 24 && !sent24) || (h >= 72 && !sent72);
}

export function statusPill(s: Enquiry["status"]): { label: string; cls: string } {
  switch (s) {
    case "new": return { label: "New", cls: "pill-new" };
    case "replied": return { label: "Replied", cls: "pill-replied" };
    case "waiting": return { label: "Waiting — follow-up due", cls: "pill-waiting" };
    case "cold": return { label: "Cold", cls: "pill-cold" };
    case "engaged": return { label: "Engaged", cls: "pill-engaged" };
  }
}

export function autoReplyPreview(name: string, matterType: string, assignedTo: string): string {
  const first = name.split(" ")[0];
  return `Hello ${first}, thank you for messaging Mensah & Co. We have logged your enquiry about ${matterType.toLowerCase()} and ${assignedTo} will speak with you today. Please tap here to tell us a little more: mensahco.demo/form — Mensah & Co, Accra.`;
}
