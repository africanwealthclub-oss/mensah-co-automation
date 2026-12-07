"use client";

import { useEffect, useState } from "react";
import { CONSULT_TIMES, STAGES } from "../../lib/data";
import {
  dayLabel,
  fmtDate,
  fmtTime,
  loadState,
  saveState,
  todayStr,
  type FirmState,
} from "../../lib/store";
import { LogoLockup } from "../components/Logo";

export default function Customer() {
  const [state, setState] = useState<FirmState | null>(null);
  const [matterId, setMatterId] = useState("M-1042");
  const [resDate, setResDate] = useState(todayStr());
  const [resTime, setResTime] = useState("10:00");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    setState(loadState());
  }, []);

  function update(fn: (s: FirmState) => void) {
    if (!state) return;
    const next: FirmState = JSON.parse(JSON.stringify(state));
    fn(next);
    saveState(next);
    setState(next);
  }

  if (!state) return null;
  const matter = state.matters.find((m) => m.id === matterId) ?? state.matters[0];
  const missing = matter.docs.filter((d) => d.required && !d.received);
  const received = matter.docs.filter((d) => d.received).length;
  const consult = state.consultations.find((c) => c.topic.includes(matter.clientName));

  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <a className="brand" href="/">
            <span className="logo-lockup">
              <LogoLockup variant="light" />
            </span>
          </a>
          <nav className="topnav" aria-label="Primary">
            <span className="sample-badge">Sample demo · Client view</span>
          </nav>
        </div>
      </header>

      <main id="main">
      <section className="client-hero">
        <div className="wrap">
          <span className="eyebrow">Your matter — demo link view</span>
          <h1 className="serif">Hello, {matter.clientName}</h1>
          <p>
            This is the link a client opens from WhatsApp. No login, no app to
            install — just where your matter stands and what we still need
            from you. Sample data — nothing here is real.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 32 }}>
        <div className="wrap">
          <div className="tabs" role="tablist" aria-label="Choose a matter" style={{ marginBottom: 20 }}>
            {state.matters.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={m.id === matter.id}
                className={m.id === matter.id ? "active" : ""}
                onClick={() => { setMatterId(m.id); setSaved(""); }}
              >
                {m.clientName} — {m.type}
              </button>
            ))}
          </div>

          <div className="card panel" role="tabpanel">
            <span className="eyebrow">Matter {matter.id}</span>
            <h2 style={{ marginTop: 6 }}>{matter.title}</h2>
            <p className="muted" style={{ margin: "0 0 4px", fontSize: 14.5 }}>
              Handled by {matter.assignedTo} · Opened {fmtDate(matter.openedAt)} · Status: <b style={{ color: "var(--navy)" }}>{matter.status}</b>
            </p>

            <ol className="timeline" aria-label="Matter progress">
              {STAGES.map((s, i) => (
                <li
                  key={s}
                  className={`st ${i < matter.stage ? "done" : i === matter.stage ? "now" : ""}`}
                  aria-current={i === matter.stage ? "step" : undefined}
                >
                  <span className="st-num" aria-hidden="true">{i + 1}</span>
                  <span className="st-label">{s}</span>
                </li>
              ))}
            </ol>

            <p style={{ fontSize: 14.5, margin: "14px 0 0" }}>
              <b>Next step:</b> {matter.nextStep}
            </p>
          </div>

          <div className="card panel">
            <h2>Your document checklist</h2>
            <p className="muted" style={{ margin: "0 0 12px", fontSize: 14 }}>
              {received} of {matter.docs.length} documents received ·{" "}
              {missing.length === 0
                ? "Everything we need is in — thank you."
                : `${missing.length} still missing. Upload from your phone — no more digging through WhatsApp photos.`}
            </p>
            {matter.docs.map((d) => (
              <div className="doc-row" key={d.id}>
                <span className={`tick ${d.received ? "tick-yes" : "tick-no"}`}>{d.received ? "✓" : "!"}</span>
                <span className="grow">
                  <b>{d.name}</b>
                  {!d.required && <span className="muted"> (optional)</span>}
                  {d.received && d.receivedAt && (
                    <span className="muted"> — received {fmtDate(d.receivedAt)} {fmtTime(d.receivedAt)}</span>
                  )}
                </span>
                {!d.received ? (
                  <button
                    className="btn btn-gold btn-sm"
                    onClick={() => update((s) => {
                      const mm = s.matters.find((x) => x.id === matter.id);
                      const dd = mm?.docs.find((x) => x.id === d.id);
                      if (dd) { dd.received = true; dd.receivedAt = new Date().toISOString(); }
                      s.activity.unshift({ id: `a-${Date.now()}`, at: new Date().toISOString(), text: `${matter.clientName} uploaded ${d.name} from their phone — ${matter.title}.` });
                    })}
                  >
                    Upload
                  </button>
                ) : (
                  <span className="pill pill-engaged">Received</span>
                )}
              </div>
            ))}
          </div>

          <div className="card panel">
            <h2>Your consultation</h2>
            {consult ? (
              <>
                <p style={{ fontSize: 15, margin: "0 0 4px" }}>
                  <b>{dayLabel(consult.date)} {fmtDate(consult.date)} at {consult.time}</b> with {consult.with} — {consult.topic}
                </p>
                <p className="muted" style={{ fontSize: 14, margin: "0 0 14px" }}>
                  You will get a WhatsApp reminder the day before. If you cannot make it, reschedule below — the slot frees itself for the next client.
                </p>
                <form
                  style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    update((s) => {
                      const c = s.consultations.find((x) => x.topic.includes(matter.clientName));
                      if (c) { c.date = resDate; c.time = resTime; }
                      const enq = s.enquiries.find((x) => x.name === matter.clientName);
                      if (enq && enq.consultation) { enq.consultation.date = resDate; enq.consultation.time = resTime; }
                    });
                    setSaved(`Rescheduled to ${dayLabel(resDate)} ${resDate} at ${resTime}. Confirmation sent on WhatsApp.`);
                  }}
                >
                  <div>
                    <label htmlFor="res-date" style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--navy)", marginBottom: 5 }}>Date</label>
                    <input id="res-date" type="date" value={resDate} onChange={(e) => setResDate(e.target.value)} style={{ padding: "10px 12px", border: "1px solid var(--line)", borderRadius: 2 }} />
                  </div>
                  <div>
                    <label htmlFor="res-time" style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--navy)", marginBottom: 5 }}>Time</label>
                    <select id="res-time" value={resTime} onChange={(e) => setResTime(e.target.value)} style={{ padding: "10px 12px", border: "1px solid var(--line)", borderRadius: 2 }}>
                      {CONSULT_TIMES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <button type="submit" className="btn btn-navy btn-sm">
                    Reschedule
                  </button>
                </form>
                {saved && <p role="status" style={{ color: "var(--green)", fontSize: 14, marginTop: 10 }}>{saved}</p>}
              </>
            ) : (
              <p className="muted">No consultation booked yet for this matter. The firm will send you a booking link on WhatsApp.</p>
            )}
          </div>

          <div className="card panel" style={{ background: "var(--navy)", borderColor: "var(--navy)" }}>
            <h2 style={{ color: "#fff" }}>Questions about your matter?</h2>
            <p style={{ color: "#cdd6e0", fontSize: 14.5, margin: "0 0 16px" }}>
              Message the firm on WhatsApp — your message is logged automatically and {matter.assignedTo} picks it up.
            </p>
            <a
              className="btn btn-wa"
              href={`https://wa.me/233240000000?text=${encodeURIComponent(`Hello Mensah & Co, this is ${matter.clientName} — about matter ${matter.id} (${matter.title}).`)}`}
              target="_blank"
              rel="noreferrer"
            >
              Message on WhatsApp (demo)
            </a>
            <p style={{ color: "#8fa1b5", fontSize: 13, margin: "14px 0 0" }}>
              Sample number — this link does not message a real firm. ·{" "}
              <a href="/" style={{ color: "#fff" }}>Back to the public demo page →</a>
            </p>
          </div>
        </div>
      </section>
      </main>

      <footer className="footer">
        <div className="wrap">
          <span className="logo-lockup">
            <LogoLockup variant="dark" />
          </span>
          <p style={{ margin: "10px 0 0" }}>
            Sample demo — fictional firm, fictional clients, fictional matters.
            Built by Nosyra Digital. No prices in this demo.
          </p>
        </div>
      </footer>
    </>
  );
}
