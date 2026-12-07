"use client";

import { useEffect, useRef, useState } from "react";
import { CONSULT_TIMES, MATTER_TYPES } from "../../lib/data";
import { dayLabel, loadState, saveState, todayStr } from "../../lib/store";

export interface BookingPrefill {
  name?: string;
  matterType?: string;
  assignedTo?: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onBooked?: () => void;
  prefill?: BookingPrefill;
  title?: string;
}

/**
 * Book a consultation — popup modal, never a page/route.
 * Spring-in panel, staggered fields, Esc / backdrop / close-button to
 * dismiss, focus trapped while open, full-screen sheet on mobile.
 * Writes the booking into the shared localStorage diary so it shows up
 * in /admin (calendar + agenda) and /customer straight away.
 */
export default function BookingModal({ open, onClose, onBooked, prefill, title }: Props) {
  const [name, setName] = useState(prefill?.name ?? "");
  const [matterType, setMatterType] = useState(prefill?.matterType ?? MATTER_TYPES[0]);
  const [date, setDate] = useState(todayStr());
  const [time, setTime] = useState("10:00");
  const [booked, setBooked] = useState<null | { name: string; date: string; time: string; with: string }>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  // Reset the form every time the modal opens.
  useEffect(() => {
    if (!open) return;
    setName(prefill?.name ?? "");
    setMatterType(prefill?.matterType ?? MATTER_TYPES[0]);
    setDate(todayStr());
    setTime("10:00");
    setBooked(null);
    // Focus the first field once the spring-in has started.
    const t = window.setTimeout(() => firstFieldRef.current?.focus(), 120);
    return () => window.clearTimeout(t);
  }, [open, prefill?.name, prefill?.matterType]);

  // Esc to close + simple focus trap while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const els = panelRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const list = Array.from(els).filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  function book() {
    const s = loadState();
    const assigned =
      prefill?.assignedTo ??
      (matterType === "Tax & GRA" || matterType === "Audit & Bookkeeping"
        ? "Ama Serwaa"
        : matterType === "Company Secretarial"
          ? "Yaw Boateng"
          : "Kwame Mensah");
    const cleanName = name.trim() || "Test Client";
    const topic = `${matterType} consultation — ${cleanName}`;
    const consultation = { date, time, with: assigned, topic };
    const taken = s.consultations.some((c) => c.date === date && c.time === time && c.with === assigned);
    if (!taken) s.consultations.push(consultation);
    const existing = s.enquiries.find((e) => e.name === cleanName && e.matterType === matterType);
    if (existing) {
      existing.consultation = consultation;
    } else {
      s.enquiries.unshift({
        id: `ENQ-${1048 + s.enquiries.length}`,
        name: cleanName,
        phone: "+233 24 000 0000",
        channel: "Web form",
        matterType,
        message: "Booked a consultation from the demo site.",
        receivedAt: new Date().toISOString(),
        status: "new",
        assignedTo: assigned,
        followUps: [],
        consultation,
      });
    }
    s.activity.unshift({
      id: `a-${Date.now()}`,
      at: new Date().toISOString(),
      text: `Consultation booked for ${cleanName}: ${dayLabel(date)} ${date} at ${time} with ${assigned}. Confirmation sent on WhatsApp.`,
    });
    saveState(s);
    setBooked({ name: cleanName, date, time, with: assigned });
    onBooked?.();
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        ref={panelRef}
      >
        <div className="modal-head">
          <div>
            <span className="eyebrow">Book a consultation — demo</span>
            <h2 id="booking-title">{title ?? "Choose a time — confirmation on record"}</h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close booking dialog">
            ×
          </button>
        </div>

        <div className="modal-body">
          {booked ? (
            <div className="modal-success" role="status">
              <span className="tick-big" aria-hidden="true">✓</span>
              <h3 className="serif" style={{ fontSize: 19, color: "var(--navy)", margin: "0 0 6px" }}>
                Booked and confirmed — {dayLabel(booked.date)} at {booked.time}
              </h3>
              <p style={{ fontSize: 14.5, color: "var(--muted)", margin: "0 0 6px" }}>
                {booked.name} · {matterType} consultation with {booked.with}.
              </p>
              <p style={{ fontSize: 14.5, margin: "0 0 18px" }}>
                Confirmation is sent on WhatsApp at once, with a reminder the
                day before. A no-show frees the slot automatically. The booking
                is already in the demo dashboard.
              </p>
              <div className="actions-row" style={{ marginTop: 0 }}>
                <a className="btn btn-gold btn-sm" href="/admin">Open the demo dashboard</a>
                <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                book();
              }}
            >
              <div className="modal-field" style={{ animationDelay: "0.05s" }}>
                <label htmlFor="bk-name">Your name</label>
                <input
                  id="bk-name"
                  ref={firstFieldRef}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  placeholder="e.g. Akosua D."
                />
              </div>
              <div className="modal-field" style={{ animationDelay: "0.12s" }}>
                <label htmlFor="bk-matter">What do you need help with?</label>
                <select id="bk-matter" value={matterType} onChange={(e) => setMatterType(e.target.value)}>
                  {MATTER_TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="modal-field" style={{ animationDelay: "0.19s" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label htmlFor="bk-date">Date</label>
                    <input
                      id="bk-date"
                      type="date"
                      value={date}
                      min={todayStr()}
                      onChange={(e) => setDate(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-time">Time</label>
                    <select id="bk-time" value={time} onChange={(e) => setTime(e.target.value)}>
                      {CONSULT_TIMES.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-field" style={{ animationDelay: "0.26s" }}>
                <p style={{ fontSize: 13.5, color: "var(--muted)", margin: "14px 0 16px" }}>
                  No payment in this demo — the slot is confirmed once booked,
                  and both sides receive a reminder the day before.
                </p>
                <button type="submit" className="btn btn-gold" style={{ width: "100%" }}>
                  Confirm booking
                </button>
                <p style={{ fontSize: 12.5, color: "var(--muted)", margin: "12px 0 0", textAlign: "center" }}>
                  Sample demo — fictional firm, no real booking is made.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
