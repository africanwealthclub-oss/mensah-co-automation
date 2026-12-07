"use client";

import { useEffect, useMemo, useState } from "react";
import { STAGES, STAFF, type Channel, type EnquiryStatus } from "../../lib/data";
import {
  ageLabel,
  dayLabel,
  fmtDate,
  fmtTime,
  followUpDue,
  loadState,
  nextAction,
  resetDemo,
  saveState,
  statusPill,
  todayStr,
  type FirmState,
} from "../../lib/store";
import BookingModal from "../components/BookingModal";
import { LogoLockup, LogoMark } from "../components/Logo";

type Tab = "today" | "enquiries" | "followups" | "documents" | "calendar" | "summary";

const NAV: { id: Tab; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "enquiries", label: "Enquiries" },
  { id: "followups", label: "Follow-ups" },
  { id: "documents", label: "Documents" },
  { id: "calendar", label: "Calendar" },
  { id: "summary", label: "Daily summary" },
];

// Minimal custom SVG glyphs (stroke = currentColor, no icon library).
const NAV_ICONS: Record<Tab, React.ReactNode> = {
  today: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5" /><path d="M8 4.5V8l2.5 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
  ),
  enquiries: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="1.5" y="3" width="13" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5" /><path d="M2.5 4.5 8 8.5l5.5-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
  ),
  followups: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8a5 5 0 1 1 1.5 3.6M3 8V4.5M3 8h3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
  ),
  documents: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 1.5h5.5L13 5v9.5H4V1.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /><path d="M9 1.5V5.5h4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
  ),
  calendar: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.5" /><path d="M1.5 6h13M5 1v3M11 1v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
  ),
  summary: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
  ),
};

export default function Admin() {
  const [authed, setAuthed] = useState(false);
  const [email, setEmail] = useState("demo@mensahco.com");
  const [pw, setPw] = useState("demo123");
  const [err, setErr] = useState("");
  const [state, setState] = useState<FirmState | null>(null);
  const [tab, setTab] = useState<Tab>("today");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | EnquiryStatus>("all");
  const [channelFilter, setChannelFilter] = useState<"all" | Channel>("all");
  const [selected, setSelected] = useState<string | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [copied, setCopied] = useState(false);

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

  function login() {
    if (email.trim() === "demo@mensahco.com" && pw === "demo123") {
      setAuthed(true);
      setErr("");
    } else {
      setErr("Those demo details do not match. Use demo@mensahco.com / demo123.");
    }
  }

  const filtered = useMemo(() => {
    if (!state) return [];
    const q = query.trim().toLowerCase();
    return state.enquiries.filter((e) => {
      if (statusFilter !== "all" && e.status !== statusFilter) return false;
      if (channelFilter !== "all" && e.channel !== channelFilter) return false;
      if (!q) return true;
      return [e.name, e.matterType, e.message, e.channel, e.assignedTo, e.status, e.id]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [state, query, statusFilter, channelFilter]);

  const stats = useMemo(() => {
    if (!state) return { newToday: 0, due: 0, docsMissing: 0, consultsToday: 0, unanswered: 0, openCount: 0, mattersWithMissing: 0, nextConsult: "" };
    const today = todayStr();
    const newToday = state.enquiries.filter((e) => e.receivedAt.slice(0, 10) === today).length;
    const due = state.enquiries.filter(followUpDue).length;
    const docsMissing = state.matters.reduce(
      (n, m) => n + m.docs.filter((d) => d.required && !d.received).length,
      0
    );
    const consultsToday = state.consultations.filter((c) => c.date === today).length;
    const unanswered = state.enquiries.filter((e) => e.status === "new").length;
    const openCount = state.enquiries.filter((e) => e.status === "new" || e.status === "waiting").length;
    const mattersWithMissing = state.matters.filter((m) => m.docs.some((d) => d.required && !d.received)).length;
    const nextConsult = state.consultations
      .filter((c) => c.date === today)
      .slice()
      .sort((a, b) => a.time.localeCompare(b.time))[0]?.time ?? "";
    return { newToday, due, docsMissing, consultsToday, unanswered, openCount, mattersWithMissing, nextConsult };
  }, [state]);

  // Channel mix + matters-by-stage — CSS bar charts, computed from data only.
  const channelMix = useMemo(() => {
    if (!state) return [];
    const order: Channel[] = ["WhatsApp", "Phone", "Email", "Web form"];
    return order.map((ch) => ({ label: ch, count: state.enquiries.filter((e) => e.channel === ch).length }));
  }, [state]);

  const stageMix = useMemo(() => {
    if (!state) return [];
    return STAGES.map((label, i) => ({ label, count: state.matters.filter((m) => m.stage === i).length }));
  }, [state]);

  const statusCounts = useMemo(() => {
    if (!state) return {} as Record<EnquiryStatus, number>;
    const counts = { new: 0, replied: 0, waiting: 0, cold: 0, engaged: 0 } as Record<EnquiryStatus, number>;
    for (const e of state.enquiries) counts[e.status] += 1;
    return counts;
  }, [state]);

  const dueList = useMemo(
    () => (state ? state.enquiries.filter(followUpDue) : []),
    [state]
  );

  const sel = state?.enquiries.find((e) => e.id === selected) ?? null;

  const summaryText = useMemo(() => {
    if (!state) return "";
    const missing = state.matters.flatMap((m) =>
      m.docs.filter((d) => d.required && !d.received).map((d) => `${d.name} — ${m.clientName}`)
    );
    const lines = [
      `Good morning — Mensah & Co, ${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} (SAMPLE)`,
      ``,
      `New enquiries: ${stats.newToday} today (${state.enquiries.filter((e) => e.status === "new").length} still unanswered).`,
      `Follow-ups due: ${stats.due} — ${dueList.map((e) => `${e.name} (${ageLabel(e.receivedAt)})`).join("; ") || "none"}.`,
      `Documents still missing (${missing.length}): ${missing.join("; ") || "none"}.`,
      `Consultations today (${stats.consultsToday}): ${state.consultations
        .filter((c) => c.date === todayStr())
        .map((c) => `${c.time} ${c.topic}`)
        .join("; ") || "none"}.`,
      `Deadlines this week: ${state.deadlines.map((d) => `${d.label} — ${fmtDate(d.due)}`).join("; ")}.`,
    ];
    return lines.join("\n");
  }, [state, stats, dueList]);

  if (!authed) {
    return (
      <div className="login-wrap">
        <form
          className="login-card"
          onSubmit={(e) => {
            e.preventDefault();
            login();
          }}
        >
          <span className="logo-lockup">
            <LogoMark variant="light" size={42} />
          </span>
          <h1>Mensah &amp; Co — Admin demo</h1>
          <p className="muted" style={{ margin: "0 0 8px", fontSize: 14.5 }}>
            The firm&rsquo;s enquiry dashboard. This is a sample demo — sign in
            with the demo account shown below.
          </p>
          <label htmlFor="em">Email</label>
          <input id="em" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
          <label htmlFor="pw">Password</label>
          <input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
          {err && <p className="err" role="alert">{err}</p>}
          <div style={{ marginTop: 20 }}>
            <button type="submit" className="btn btn-gold" style={{ width: "100%" }}>
              Sign in to the demo
            </button>
          </div>
          <div className="demo-creds">
            <b>Demo login (shown on the page):</b>
            <br />
            Email: <code>demo@mensahco.com</code>
            <br />
            Password: <code>demo123</code>
          </div>
          <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 14 }}>
            <a href="/">← Back to the public demo page</a> ·{" "}
            <a href="/customer">Client view →</a>
          </p>
        </form>
      </div>
    );
  }

  if (!state) return null;

  const todayConsults = state.consultations.filter((c) => c.date === todayStr());

  // calendar for current month
  const now = new Date();
  const y = now.getFullYear();
  const mo = now.getMonth();
  const firstDow = (new Date(y, mo, 1).getDay() + 6) % 7; // Monday-first
  const daysInMonth = new Date(y, mo + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstDow }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  const dateStr = (d: number) =>
    `${y}-${String(mo + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="logo-lockup">
            <LogoLockup variant="dark" subline="ADMIN · SAMPLE DEMO" label="Mensah & Co — Admin, sample demo" />
          </span>
        </div>
        <nav className="side-nav" aria-label="Admin sections">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              className={tab === n.id ? "active" : ""}
              aria-current={tab === n.id ? "page" : undefined}
              onClick={() => setTab(n.id)}
            >
              {NAV_ICONS[n.id]}
              <span>{n.label}</span>
              {n.id === "followups" && dueList.length > 0 ? <span className="nav-count">{dueList.length}</span> : ""}
            </button>
          ))}
        </nav>
        <div className="side-note">
          Sample data — fictional clients and matters. Nothing here is real.
          <br />
          <br />
          <button
            onClick={() => { setState(resetDemo()); setSelected(null); }}
            style={{ background: "none", border: "1px solid #44586e", color: "#cdd6e0", borderRadius: 2, padding: "6px 10px", fontSize: 12 }}
          >
            Reset demo data
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-head">
          <h1 className="serif">
            {tab === "today" && "Today"}
            {tab === "enquiries" && "Enquiries"}
            {tab === "followups" && "Follow-up queue"}
            {tab === "documents" && "Documents"}
            {tab === "calendar" && "Calendar"}
            {tab === "summary" && "Daily summary"}
          </h1>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <label className="sr-only" htmlFor="admin-search">Search enquiries</label>
            <input
              id="admin-search"
              type="search"
              placeholder="Search enquiries…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              className="btn btn-gold btn-sm"
              onClick={() => {
                update((s) => {
                  const id = `ENQ-${1048 + s.enquiries.length}`;
                  s.enquiries.unshift({
                    id,
                    name: "Walk-in Client",
                    phone: "+233 24 000 0000",
                    channel: "Phone",
                    matterType: "Land & Property",
                    message: "Walked into the office — needs help with a land matter.",
                    receivedAt: new Date().toISOString(),
                    status: "new",
                    assignedTo: "Efua Danso",
                    followUps: [],
                  });
                  s.activity.unshift({ id: `a-${Date.now()}`, at: new Date().toISOString(), text: `New phone enquiry ${id} logged manually by Efua Danso.` });
                });
                setTab("enquiries");
              }}
            >
              + New enquiry
            </button>
          </div>
        </div>

        <div className="stats">
          <div className="card stat">
            <div className="v-row">
              <div className="v">{stats.newToday}</div>
              <span className="ico" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 16 16" fill="none"><rect x="1.5" y="3" width="13" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.4" /><path d="M2.5 4.5 8 8.5l5.5-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
              </span>
            </div>
            <div className="l">New enquiries today</div>
            <div className="sub"><b>{stats.unanswered}</b> still unanswered · {state.enquiries.length} total</div>
          </div>
          <div className="card stat">
            <div className="v-row">
              <div className="v" style={{ color: dueList.length ? "var(--amber)" : "var(--navy)" }}>{stats.due}</div>
              <span className="ico" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 16 16" fill="none"><path d="M3 8a5 5 0 1 1 1.5 3.6M3 8V4.5M3 8h3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </span>
            </div>
            <div className="l">Follow-ups due now</div>
            <div className="sub"><b>{stats.openCount}</b> enquiries still open</div>
          </div>
          <div className="card stat">
            <div className="v-row">
              <div className="v">{stats.docsMissing}</div>
              <span className="ico" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 16 16" fill="none"><path d="M4 1.5h5.5L13 5v9.5H4V1.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /><path d="M9 1.5V5.5h4" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /></svg>
              </span>
            </div>
            <div className="l">Documents still missing</div>
            <div className="sub">across <b>{stats.mattersWithMissing}</b> of {state.matters.length} matters</div>
          </div>
          <div className="card stat">
            <div className="v-row">
              <div className="v">{stats.consultsToday}</div>
              <span className="ico" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 16 16" fill="none"><rect x="1.5" y="2.5" width="13" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.4" /><path d="M1.5 6h13M5 1v3M11 1v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
              </span>
            </div>
            <div className="l">Consultations today</div>
            <div className="sub">{stats.nextConsult ? <>next at <b>{stats.nextConsult}</b></> : "nothing booked yet"}</div>
          </div>
        </div>

        {tab === "today" && (
          <>
            <div className="card panel">
              <h2>Today&rsquo;s agenda</h2>
              <p className="muted" style={{ margin: "0 0 12px", fontSize: 14 }}>
                Consultations and follow-ups that need a human today.
              </p>
              {todayConsults.length === 0 && <p className="muted">No consultations booked for today.</p>}
              {todayConsults.map((c, i) => (
                <div className="doc-row" key={i}>
                  <span className="dot dot-navy" />
                  <span className="grow"><b>{c.time}</b> — {c.topic} <span className="muted">({c.with})</span></span>
                </div>
              ))}
              {dueList.map((e) => (
                <div className="doc-row" key={e.id}>
                  <span className="dot dot-amber" />
                  <span className="grow">
                    <b>Follow-up due:</b> {e.name} — {e.matterType}, {ageLabel(e.receivedAt)} old, {e.channel}.
                  </span>
                  <button className="btn btn-gold btn-sm" onClick={() => setTab("followups")}>Open queue</button>
                </div>
              ))}
            </div>
            <div className="card panel">
              <h2>Firm feed</h2>
              <p className="muted" style={{ margin: "0 0 12px", fontSize: 14 }}>
                Everything the system did, newest first.
              </p>
              {state.activity.slice(0, 8).map((a) => (
                <div className="doc-row" key={a.id}>
                  <span className="grow" style={{ fontSize: 14 }}>{a.text}</span>
                  <span className="muted" style={{ fontSize: 12.5, whiteSpace: "nowrap" }}>{fmtDate(a.at)} {fmtTime(a.at)}</span>
                </div>
              ))}
            </div>
            <div className="today-charts">
              <div className="card panel" style={{ marginBottom: 0 }}>
                <h2>Enquiries by channel</h2>
                <p className="muted" style={{ margin: "0 0 4px", fontSize: 14 }}>
                  Where the {state.enquiries.length} enquiries on file came from.
                </p>
                <div className="bars">
                  {channelMix.map((b) => (
                    <div className="bar-row" key={b.label}>
                      <span className="bar-label">{b.label}</span>
                      <span className="bar-track" role="img" aria-label={`${b.label}: ${b.count} enquiries`}>
                        <span
                          className={`bar-fill${b.label === "WhatsApp" ? " gold" : ""}`}
                          style={{ display: "block", width: `${state.enquiries.length ? Math.round((b.count / state.enquiries.length) * 100) : 0}%` }}
                        />
                      </span>
                      <span className="bar-val">{b.count}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card panel" style={{ marginBottom: 0 }}>
                <h2>Matters by stage</h2>
                <p className="muted" style={{ margin: "0 0 4px", fontSize: 14 }}>
                  The {state.matters.length} open matters, across the workflow.
                </p>
                <div className="bars">
                  {stageMix.map((b) => (
                    <div className="bar-row" key={b.label}>
                      <span className="bar-label">{b.label}</span>
                      <span className="bar-track" role="img" aria-label={`${b.label}: ${b.count} matters`}>
                        <span
                          className={`bar-fill${b.label === "Done" ? " green" : ""}`}
                          style={{ display: "block", width: `${state.matters.length ? Math.round((b.count / state.matters.length) * 100) : 0}%` }}
                        />
                      </span>
                      <span className="bar-val">{b.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="card panel" style={{ marginTop: 18 }}>
              <h2>Deadlines this week</h2>
              <p className="muted" style={{ margin: "0 0 12px", fontSize: 14 }}>
                Filings, contributions and court dates coming up — chased before they fall due.
              </p>
              {state.deadlines
                .slice()
                .sort((a, b) => a.due.localeCompare(b.due))
                .map((d) => {
                  const days = Math.max(0, Math.round((new Date(d.due + "T12:00:00").getTime() - Date.now()) / 86400000));
                  return (
                    <div className="doc-row" key={d.id}>
                      <span className={`dot ${days <= 3 ? "dot-red" : days <= 5 ? "dot-amber" : "dot-green"}`} aria-hidden="true" />
                      <span className="grow">
                        <b>{d.label}</b> <span className="muted">· {d.kind}</span>
                      </span>
                      <span className="muted" style={{ fontSize: 13, whiteSpace: "nowrap" }}>
                        {dayLabel(d.due)} {fmtDate(d.due)} · in {days} day{days === 1 ? "" : "s"}
                      </span>
                    </div>
                  );
                })}
            </div>
          </>
        )}

        {tab === "enquiries" && (
          <div className="card panel">
            <h2>All enquiries</h2>
            <p className="muted" style={{ margin: "0 0 12px", fontSize: 14 }}>
              Click a row to open it. Age is counted live from when the message arrived.
            </p>
            <div className="chips" role="group" aria-label="Filter enquiries by status">
              {(
                [
                  ["all", "All", state.enquiries.length],
                  ["new", "New", statusCounts.new],
                  ["waiting", "Waiting", statusCounts.waiting],
                  ["replied", "Replied", statusCounts.replied],
                  ["engaged", "Engaged", statusCounts.engaged],
                  ["cold", "Cold", statusCounts.cold],
                ] as const
              ).map(([id, label, count]) => (
                <button
                  key={id}
                  type="button"
                  className={`chip${statusFilter === id ? " active" : ""}`}
                  aria-pressed={statusFilter === id}
                  onClick={() => setStatusFilter(id)}
                >
                  {label}
                  <span className="count">{count}</span>
                </button>
              ))}
              <label className="sr-only" htmlFor="channel-filter">Filter by channel</label>
              <select
                id="channel-filter"
                className="chip-select"
                value={channelFilter}
                onChange={(e) => setChannelFilter(e.target.value as "all" | Channel)}
              >
                <option value="all">All channels</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Phone">Phone</option>
                <option value="Email">Email</option>
                <option value="Web form">Web form</option>
              </select>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th scope="col">Enquiry</th><th scope="col">Channel</th><th scope="col">Matter</th><th scope="col">Age</th><th scope="col">Status</th><th scope="col">Assigned</th><th scope="col">Next automatic action</th></tr>
                </thead>
                <tbody>
                  {filtered.map((e) => {
                    const p = statusPill(e.status);
                    return (
                      <tr key={e.id} className={`clickable ${selected === e.id ? "selected" : ""}`} onClick={() => setSelected(selected === e.id ? null : e.id)}>
                        <td>
                          <button
                            type="button"
                            className="row-btn"
                            aria-expanded={selected === e.id}
                            onClick={(ev) => {
                              ev.stopPropagation();
                              setSelected(selected === e.id ? null : e.id);
                            }}
                          >
                            {e.name}
                          </button>
                          <br /><span className="muted">{e.id} · {e.phone}</span>
                        </td>
                        <td>{e.channel}</td>
                        <td>{e.matterType}</td>
                        <td>{ageLabel(e.receivedAt)}</td>
                        <td><span className={`pill ${p.cls}`}>{p.label}</span></td>
                        <td>{e.assignedTo}</td>
                        <td style={{ fontSize: 13 }}>{nextAction(e)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && <p className="muted">No enquiries match that search.</p>}

            {sel && (
              <div className="card detail" style={{ marginTop: 18, padding: 20 }}>
                <h3 className="serif">{sel.name} — {sel.matterType}</h3>
                <dl className="kv">
                  <dt>Enquiry</dt><dd>{sel.id} · {sel.channel} · received {fmtDate(sel.receivedAt)} at {fmtTime(sel.receivedAt)} ({ageLabel(sel.receivedAt)})</dd>
                  <dt>Phone</dt><dd>{sel.phone}</dd>
                  <dt>Assigned to</dt><dd>{sel.assignedTo}</dd>
                  <dt>Status</dt><dd>{statusPill(sel.status).label}</dd>
                  {sel.consultation && (
                    <>
                      <dt>Consultation</dt>
                      <dd>{dayLabel(sel.consultation.date)} {fmtDate(sel.consultation.date)} at {sel.consultation.time} with {sel.consultation.with}</dd>
                    </>
                  )}
                </dl>
                <div className="msg-box">“{sel.message}”</div>
                <h3 style={{ marginTop: 16 }}>Follow-up history</h3>
                {sel.followUps.length === 0 && <p className="muted" style={{ fontSize: 14 }}>Nothing sent yet — the 24-hour rule will fire first.</p>}
                {sel.followUps.map((f) => (
                  <div className="doc-row" key={f.id}>
                    <span className="dot dot-green" />
                    <span className="grow" style={{ fontSize: 14 }}>{f.note}</span>
                    <span className="muted" style={{ fontSize: 12.5 }}>{fmtDate(f.at)} {fmtTime(f.at)}</span>
                  </div>
                ))}
                <div className="actions-row">
                  <button
                    className="btn btn-navy btn-sm"
                    onClick={() => update((s) => {
                      const t = s.enquiries.find((x) => x.id === sel.id);
                      if (t) { t.status = "replied"; s.activity.unshift({ id: `a-${Date.now()}`, at: new Date().toISOString(), text: `${t.name} marked as replied by the firm.` }); }
                    })}
                  >
                    Mark replied
                  </button>
                  <button
                    className="btn btn-gold btn-sm"
                    onClick={() => update((s) => {
                      const t = s.enquiries.find((x) => x.id === sel.id);
                      if (t) {
                        t.followUps.push({ id: `fu-${Date.now()}`, at: new Date().toISOString(), kind: "manual", note: `Follow-up sent on ${t.channel}: "Hello ${t.name.split(" ")[0]}, just checking in — ${t.assignedTo} is ready to speak with you about your ${t.matterType.toLowerCase()} matter. Shall we book a time?"` });
                        if (t.status === "new" || t.status === "waiting") t.status = "waiting";
                        s.activity.unshift({ id: `a-${Date.now()}`, at: new Date().toISOString(), text: `Manual follow-up sent to ${t.name} on ${t.channel}.` });
                      }
                    })}
                  >
                    Send follow-up now
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => update((s) => {
                      const t = s.enquiries.find((x) => x.id === sel.id);
                      if (t) { t.status = "engaged"; s.activity.unshift({ id: `a-${Date.now()}`, at: new Date().toISOString(), text: `${t.name} engaged — document checklist sent.` }); }
                    })}
                  >
                    Mark engaged — send checklist
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => update((s) => {
                      const t = s.enquiries.find((x) => x.id === sel.id);
                      if (t) { t.status = "cold"; s.activity.unshift({ id: `a-${Date.now()}`, at: new Date().toISOString(), text: `${t.name} marked cold — kept on file, no further auto follow-up.` }); }
                    })}
                  >
                    Mark cold
                  </button>
                </div>
                <div style={{ marginTop: 18, borderTop: "1px solid var(--line)", paddingTop: 14 }}>
                  <h3>Book a consultation</h3>
                  {sel.consultation ? (
                    <p style={{ fontSize: 14.5, margin: "0 0 10px" }}>
                      Booked: <b>{dayLabel(sel.consultation.date)} {fmtDate(sel.consultation.date)} at {sel.consultation.time}</b> with {sel.consultation.with}.
                    </p>
                  ) : (
                    <p className="muted" style={{ fontSize: 14, margin: "0 0 10px" }}>
                      No consultation booked yet for this enquiry.
                    </p>
                  )}
                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    onClick={() => setBookingOpen(true)}
                  >
                    {sel.consultation ? "Reschedule — book a new time" : "Book a consultation"}
                  </button>
                  <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
                    Confirmation is sent on {sel.channel} at once, with a reminder the day before. A no-show frees the slot automatically.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "followups" && (
          <div className="card panel">
            <h2>Follow-up queue</h2>
            <p className="muted" style={{ margin: "0 0 12px", fontSize: 14 }}>
              The rule: if nobody in the firm replies within 24 hours, the partner is alerted and the client gets a polite follow-up. A second one goes out at 72 hours. Then the lead is marked cold — not lost.
            </p>
            {dueList.length === 0 && (
              <p><span className="dot dot-green" /> Nothing due right now. Every open enquiry is inside its 24-hour window.</p>
            )}
            {dueList.map((e) => (
              <div className="doc-row" key={e.id}>
                <span className="dot dot-amber" />
                <span className="grow">
                  <b>{e.name}</b> — {e.matterType} · {ageLabel(e.receivedAt)} old · {e.channel} · assigned to {e.assignedTo}
                  <br />
                  <span className="muted" style={{ fontSize: 13 }}>{nextAction(e)}</span>
                </span>
                <button
                  className="btn btn-gold btn-sm"
                  onClick={() => update((s) => {
                    const t = s.enquiries.find((x) => x.id === e.id);
                    if (!t) return;
                    const h = (Date.now() - new Date(t.receivedAt).getTime()) / 3600000;
                    const kind = h >= 72 ? "auto-72h" : "auto-24h";
                    t.followUps.push({ id: `fu-${Date.now()}`, at: new Date().toISOString(), kind, note: `${kind === "auto-72h" ? "Second auto" : "Auto"} follow-up sent on ${t.channel}: "Hello ${t.name.split(" ")[0]}, just checking in on your ${t.matterType.toLowerCase()} enquiry — ${t.assignedTo} is ready when you are."` });
                    s.activity.unshift({ id: `a-${Date.now()}`, at: new Date().toISOString(), text: `${kind === "auto-72h" ? "Second auto" : "Auto"} follow-up sent to ${t.name}.` });
                  })}
                >
                  Send follow-up now
                </button>
              </div>
            ))}
            <h3 style={{ marginTop: 22 }}>Already followed up</h3>
            {state.enquiries.filter((e) => e.followUps.length > 0 && !followUpDue(e)).map((e) => (
              <div className="doc-row" key={e.id}>
                <span className="dot dot-green" />
                <span className="grow" style={{ fontSize: 14 }}>
                  <b>{e.name}</b> — {e.followUps.length} follow-up{e.followUps.length > 1 ? "s" : ""} sent · {statusPill(e.status).label}
                </span>
              </div>
            ))}
          </div>
        )}

        {tab === "documents" && (
          <>
            {state.matters.map((m) => {
              const missing = m.docs.filter((d) => d.required && !d.received);
              const received = m.docs.filter((d) => d.received).length;
              return (
                <div className="card panel" key={m.id}>
                  <h2>{m.title}</h2>
                  <p className="muted" style={{ margin: "0 0 6px", fontSize: 14 }}>
                    {m.id} · {m.clientName} · {m.type} · {m.assignedTo} · Stage: {STAGES[m.stage]} · {received} of {m.docs.length} documents received
                  </p>
                  <ol className="timeline" aria-label={`Workflow progress for ${m.title}`}>
                    {STAGES.map((s, i) => (
                      <li
                        key={s}
                        className={`st ${i < m.stage ? "done" : i === m.stage ? "now" : ""}`}
                        aria-current={i === m.stage ? "step" : undefined}
                      >
                        <span className="st-num" aria-hidden="true">{i + 1}</span>
                        <span className="st-label">{s}</span>
                      </li>
                    ))}
                  </ol>
                  <p style={{ fontSize: 14 }}><b>Next step:</b> {m.nextStep}</p>
                  {m.docs.map((d) => (
                    <div className="doc-row" key={d.id}>
                      <span className={`tick ${d.received ? "tick-yes" : "tick-no"}`}>{d.received ? "✓" : "!"}</span>
                      <span className="grow">
                        <b>{d.name}</b>
                        {!d.required && <span className="muted"> (optional)</span>}
                        {d.received && d.receivedAt && <span className="muted"> — received {fmtDate(d.receivedAt)} {fmtTime(d.receivedAt)}</span>}
                        {!d.received && d.nudgedAt && <span className="muted"> — nudge sent {fmtDate(d.nudgedAt)}</span>}
                      </span>
                      {!d.received ? (
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => update((s) => {
                            const mm = s.matters.find((x) => x.id === m.id);
                            const dd = mm?.docs.find((x) => x.id === d.id);
                            if (dd) { dd.received = true; dd.receivedAt = new Date().toISOString(); }
                          })}
                        >
                          Mark received
                        </button>
                      ) : (
                        <span className="pill pill-engaged">Received</span>
                      )}
                    </div>
                  ))}
                  {missing.length > 0 && (
                    <div className="actions-row">
                      <button
                        className="btn btn-gold btn-sm"
                        onClick={() => update((s) => {
                          const mm = s.matters.find((x) => x.id === m.id);
                          mm?.docs.forEach((d) => {
                            if (d.required && !d.received) d.nudgedAt = new Date().toISOString();
                          });
                          if (mm) s.activity.unshift({ id: `a-${Date.now()}`, at: new Date().toISOString(), text: `Nudge sent to ${mm.clientName} for ${missing.length} missing document${missing.length > 1 ? "s" : ""} on ${mm.title}.` });
                        })}
                      >
                        Nudge {missing.length} missing document{missing.length > 1 ? "s" : ""}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}

        {tab === "calendar" && (
          <div className="card panel">
            <h2>{now.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</h2>
            <p className="muted" style={{ margin: "0 0 14px", fontSize: 14 }}>
              Consultations book from a link sent on WhatsApp and are confirmed at once. A no-show frees the slot.
            </p>
            <div className="cal-grid">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <div className="dow" key={d}>{d}</div>
              ))}
              {cells.map((d, i) => {
                if (d === null) return <div key={i} />;
                const ds = dateStr(d);
                const evs = state.consultations.filter((c) => c.date === ds);
                const isToday = ds === todayStr();
                return (
                  <div key={i} className={`cal-day ${isToday ? "today" : ""}`}>
                    <span className="num">{d}</span>
                    {evs.map((c, j) => (
                      <span key={j} className="ev">{c.time} {c.topic}</span>
                    ))}
                  </div>
                );
              })}
            </div>
            <h3 style={{ marginTop: 20 }}>Upcoming consultations</h3>
            {state.consultations
              .slice()
              .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
              .map((c, i) => (
                <div className="doc-row" key={i}>
                  <span className="dot dot-navy" />
                  <span className="grow"><b>{dayLabel(c.date)} {fmtDate(c.date)} at {c.time}</b> — {c.topic} <span className="muted">({c.with})</span></span>
                </div>
              ))}
          </div>
        )}

        {tab === "summary" && (
          <div className="card panel">
            <h2>Daily summary — what the owner gets every morning</h2>
            <p className="muted" style={{ margin: "0 0 12px", fontSize: 14 }}>
              One short message, whole firm. Sent automatically each morning on WhatsApp.
            </p>
            <pre style={{ whiteSpace: "pre-wrap", fontFamily: "var(--sans)", fontSize: 15, background: "#fdfaf2", border: "1px solid var(--line)", borderRadius: 3, padding: 18, margin: 0 }}>
              {summaryText}
            </pre>
            <div className="actions-row">
              <button
                className="btn btn-gold btn-sm"
                onClick={() => {
                  if (navigator.clipboard) navigator.clipboard.writeText(summaryText).then(() => setCopied(true)).catch(() => setCopied(false));
                  else setCopied(false);
                }}
              >
                {copied ? "Copied ✓" : "Copy summary"}
              </button>
              <span className="muted" style={{ fontSize: 13.5, alignSelf: "center" }}>
                In the live system this goes out on WhatsApp at 7:30am every morning.
              </span>
            </div>
          </div>
        )}
      </main>

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        onBooked={() => setState(loadState())}
        prefill={sel ? { name: sel.name, matterType: sel.matterType, assignedTo: sel.assignedTo } : undefined}
        title={sel ? `Book a consultation — ${sel.name}` : "Book a consultation"}
      />
    </div>
  );
}
