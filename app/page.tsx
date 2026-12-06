"use client";

import { useEffect, useState } from "react";
import {
  MATTER_TYPES,
  PRACTICE_AREAS,
  STAFF,
  type Enquiry,
} from "../lib/data";
import {
  autoReplyPreview,
  loadState,
  saveState,
} from "../lib/store";

const FLOW = [
  {
    n: 1,
    title: "Enquiry arrives",
    body: "A client messages on WhatsApp, calls or emails. The message is logged automatically — name, number, what they need, when it arrived. Nothing is typed by hand.",
  },
  {
    n: 2,
    title: "Instant reply",
    body: "The client gets an acknowledgement straight away, with what happens next and a short form link. The enquiry is assigned to the right person automatically.",
  },
  {
    n: 3,
    title: "Follow-up, on its own",
    body: "If nobody replies within 24 hours, the partner is alerted and the client gets a polite follow-up. A second one goes out at 72 hours. Nothing goes quiet unnoticed.",
  },
  {
    n: 4,
    title: "Documents by checklist",
    body: "The client gets the exact documents needed, uploads from their phone, and the firm sees what has arrived and what is still missing — no more WhatsApp photos.",
  },
  {
    n: 5,
    title: "Booking confirms itself",
    body: "The client picks a consultation time from a link. It confirms instantly, both sides get a reminder the day before, and a no-show frees the slot.",
  },
];

const PROBLEMS = [
  {
    title: "Enquiries arrive and die there",
    body: "7 of the 8 firms we checked take enquiries on WhatsApp, phone or email — and a human has to notice, remember and reply. A message at 7pm, on a weekend, or while the lawyer is in court simply waits. Or is forgotten.",
    fix: "Fixed: every enquiry is logged the second it arrives.",
  },
  {
    title: "No follow-up system anywhere",
    body: "Not one firm we checked follows up: no check-back in 24 hours, no nudge when a client goes quiet, no re-engagement of old enquiries. Once the first reply is sent, the thread only moves if the client chases it.",
    fix: "Fixed: follow-ups at 24 and 72 hours, sent automatically.",
  },
  {
    title: "Documents scatter on WhatsApp",
    body: "IDs, contracts, receipts and bank statements arrive as WhatsApp photos and email attachments. No upload portal, no list of what is still missing — the firm chases missing documents by hand, for weeks.",
    fix: "Fixed: one checklist per matter, with ticks and nudges.",
  },
  {
    title: "Booking is a form, not a calendar",
    body: "Several firms have a “Book a Consultation” button — but it opens a form. The client waits for a phone call to agree a time. No instant confirmation, no reminder, no way to take a fee upfront.",
    fix: "Fixed: pick a time, it confirms instantly, reminder the day before.",
  },
];

export default function Home() {
  const [name, setName] = useState("Test Client");
  const [matterType, setMatterType] = useState(MATTER_TYPES[0]);
  const [message, setMessage] = useState("Hello, I need help with a land document. How do we start?");
  const [sent, setSent] = useState<Enquiry | null>(null);
  const [log, setLog] = useState<Enquiry[]>([]);

  useEffect(() => {
    const s = loadState();
    setLog(s.enquiries.slice(0, 4));
  }, []);

  function sendTest() {
    const s = loadState();
    const assigned =
      matterType === "Tax & GRA" || matterType === "Audit & Bookkeeping"
        ? "Ama Serwaa"
        : matterType === "Company Secretarial"
          ? "Yaw Boateng"
          : "Kwame Mensah";
    const enq: Enquiry = {
      id: `ENQ-${1048 + s.enquiries.length}`,
      name: name.trim() || "Test Client",
      phone: "+233 24 000 0000",
      channel: "WhatsApp",
      matterType,
      message: message.trim(),
      receivedAt: new Date().toISOString(),
      status: "new",
      assignedTo: assigned,
      followUps: [],
    };
    s.enquiries.unshift(enq);
    s.activity.unshift({
      id: `a-${Date.now()}`,
      at: new Date().toISOString(),
      text: `New WhatsApp enquiry from ${enq.name} — ${matterType}. Auto-logged and assigned to ${assigned}.`,
    });
    saveState(s);
    setSent(enq);
    setLog(s.enquiries.slice(0, 4));
  }

  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <a className="brand" href="/">
            <span className="brand-mark">M</span>
            <span>
              <span className="brand-name">Mensah &amp; Co</span>
              <br />
              <span className="brand-sub">Legal &amp; Accounting · Accra</span>
            </span>
          </a>
          <nav className="topnav">
            <a href="#how">How it works</a>
            <a href="#problems">What it fixes</a>
            <a href="#areas">Practice areas</a>
            <span className="sample-badge">Sample demo</span>
          </nav>
        </div>
      </header>

      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <span className="eyebrow">Demo — The Enquiry-to-Engagement Machine</span>
            <h1>
              A client messaged at <em>7:42pm</em>. By morning, they had already
              messaged the next firm.
            </h1>
            <p className="lede">
              We looked at law and accounting firms across Accra, Kumasi and
              Takoradi. The same thing everywhere: an enquiry arrives on
              WhatsApp in the evening, nobody replies until the next day — or
              nobody replies at all. This system fixes that. Watch it work.
            </p>
            <div className="hero-cta">
              <a className="btn btn-gold" href="#how">See how it works</a>
              <a className="btn btn-ghost" style={{ color: "#fff", borderColor: "#fff" }} href="#try">Send a test enquiry</a>
            </div>
            <p className="hero-note">
              Sample demo for a fictional firm — Mensah &amp; Co, Accra. No real
              clients, no real matters, no prices.
            </p>
          </div>
          <div className="phone">
            <div className="phone-screen">
              <div className="phone-head">
                <span className="phone-avatar">M</span>
                <span>
                  Mensah &amp; Co — WhatsApp
                  <small>online · replies instantly</small>
                </span>
              </div>
              <div className="chat">
                <div className="bubble bubble-in">
                  Hello, I need a lawyer for a land document at East Legon.
                  <span className="t">7:42 PM ✓✓</span>
                </div>
                <div className="bubble bubble-out">
                  Hello, thank you for messaging Mensah &amp; Co. We have logged
                  your enquiry about land &amp; property and Kwame Mensah will
                  speak with you today.
                  <span className="t">7:42 PM ✓✓</span>
                </div>
                <div className="bubble bubble-in">
                  Thank you. What do you need from me?
                  <span className="t">7:43 PM ✓✓</span>
                </div>
                <div className="bubble bubble-out">
                  Please tap here to tell us a little more — it takes one
                  minute: mensahco.demo/form
                  <span className="t">7:43 PM ✓✓</span>
                </div>
              </div>
              <div className="chat-log">
                <b>✓ Logged automatically</b> — ENQ-1042 · Land &amp; Property ·
                assigned to Kwame Mensah · 7:42 PM. No one in the firm typed
                anything.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="how">
        <div className="wrap">
          <span className="eyebrow">How it works</span>
          <h2>One system, from first message to first meeting</h2>
          <p className="intro">
            WhatsApp stays the front door — clients already use it and trust
            it. The system automates what happens <em>after</em> the message
            arrives. Five scenes, no one remembering anything by hand.
          </p>
          <div className="steps">
            {FLOW.map((s) => (
              <div className="card step" key={s.n}>
                <span className="n">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="try" style={{ background: "#fff", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
        <div className="wrap">
          <span className="eyebrow">Try it live</span>
          <h2>Send a test enquiry — watch it land in the firm&rsquo;s log</h2>
          <p className="intro">
            This is the same flow a real client goes through. Your test
            enquiry is stored in this browser only, and it appears in the
            demo dashboard straight away.
          </p>
          <div className="sim">
            <div className="card sim-form" style={{ padding: 24 }}>
              <label htmlFor="nm">Your name</label>
              <input id="nm" value={name} onChange={(e) => setName(e.target.value)} />
              <label htmlFor="mt">What do you need help with?</label>
              <select id="mt" value={matterType} onChange={(e) => setMatterType(e.target.value)}>
                {MATTER_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <label htmlFor="ms">Your message</label>
              <textarea id="ms" value={message} onChange={(e) => setMessage(e.target.value)} />
              <div style={{ marginTop: 18 }}>
                <button className="btn btn-gold" onClick={sendTest}>
                  Send on WhatsApp (demo)
                </button>
              </div>
              {sent && (
                <div className="autoreply">
                  <b>Instant auto-reply the client receives:</b>
                  <br />
                  {autoReplyPreview(sent.name, sent.matterType, sent.assignedTo)}
                </div>
              )}
            </div>
            <div className="sim-log">
              <h3 className="serif">Firm&rsquo;s enquiry log — live</h3>
              <p style={{ margin: "4px 0 8px", fontSize: 13.5, color: "#8fa1b5" }}>
                Every enquiry, its age, and its next automatic action.
              </p>
              {log.map((e) => (
                <div className="log-line" key={e.id}>
                  <b>{e.id}</b> · {e.name} · {e.channel} · {e.matterType}
                  <br />
                  “{e.message.slice(0, 80)}{e.message.length > 80 ? "…" : ""}”
                  <br />
                  Assigned to {e.assignedTo} ·{" "}
                  {e.status === "new" ? "auto-reply sent" : e.status}
                </div>
              ))}
              <p style={{ fontSize: 13, color: "#8fa1b5", marginTop: 12 }}>
                Staff on duty: {STAFF.map((s) => s.name).join(" · ")}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="problems">
        <div className="wrap">
          <span className="eyebrow">What it fixes</span>
          <h2>The four problems we found in Accra, Kumasi and Takoradi</h2>
          <p className="intro">
            Checked across 8 real firms. None of this is a people problem — it
            is a system problem, and systems can be fixed.
          </p>
          <div className="problems">
            {PROBLEMS.map((p) => (
              <div className="card problem" key={p.title}>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
                <span className="fix">{p.fix}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="areas" style={{ background: "#fff", borderTop: "1px solid var(--line)" }}>
        <div className="wrap">
          <span className="eyebrow">Practice areas</span>
          <h2>Built for the work these firms actually do</h2>
          <div className="areas">
            {PRACTICE_AREAS.map((a) => (
              <div className="card area" key={a.title}>
                <h3>{a.title}</h3>
                <p>{a.desc}</p>
              </div>
            ))}
            <div className="card area" style={{ background: "var(--navy)", borderColor: "var(--navy)" }}>
              <h3 style={{ color: "#fff" }}>And every morning…</h3>
              <p style={{ color: "#cdd6e0" }}>
                The owner gets one short message: new enquiries, follow-ups
                sent, documents still missing, today&rsquo;s consultations, and
                the deadlines coming up this week. The whole firm, in one
                message, before the first cup of tea.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <span className="eyebrow">The morning summary</span>
          <h2>One message. The whole firm.</h2>
          <div className="summary-card">
            <h3 className="serif">Good morning, Kwame — Mensah &amp; Co, today</h3>
            <p style={{ margin: "4px 0 0", fontSize: 13.5, color: "#8fa1b5" }}>
              Sample of the daily summary the owner receives every morning.
            </p>
            <ul>
              <li><b>3 new enquiries</b> overnight — 2 on WhatsApp, 1 by email. All logged and assigned.</li>
              <li><b>1 follow-up due</b> — Akosua D. (land matter) is 26 hours old. Auto follow-up already sent.</li>
              <li><b>4 documents still missing</b> across 3 matters. Nudges sent for the title certificate and directors&rsquo; IDs.</li>
              <li><b>2 consultations today</b> — 10:00 Kwabena O. (VAT, Ama), 14:00 Akosua D. (land, Kwame).</li>
              <li><b>Deadlines this week</b> — SSNIT contributions Wed, GRA VAT filing Fri, court date Thu.</li>
            </ul>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="wrap">
          <span className="brand-name serif">Mensah &amp; Co</span>
          <span className="muted"> — Legal &amp; Accounting, Accra</span>
          <p style={{ margin: "10px 0 0" }}>
            Sample demo — fictional firm, fictional clients, fictional matters.
            Built by Nosyra Digital to show how enquiry automation works for
            law &amp; accounting firms in Ghana. No prices in this demo.
          </p>
        </div>
      </footer>
    </>
  );
}
