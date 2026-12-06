# Mensah & Co — Legal & Accounting: Automation Demo (SAMPLE)

A sample "Enquiry-to-Engagement Machine" for a fictional Ghanaian law &
accounting firm. Built as a Loom demo for Nosyra Digital — clearly marked
SAMPLE everywhere, no real firm, no real clients, no prices.

## What it shows

- **Public page (`/`)** — the problem (a WhatsApp enquiry at 7:42pm that
  nobody answers), the 5-scene automation flow, a live "send a test
  enquiry" simulator, the four problems it fixes, practice areas, and a
  preview of the owner's daily summary.
- **Admin (`/admin`)** — demo login shown on the page
  (`demo@mensahco.com` / `demo123`). Clio-style workbench: Today,
  Enquiries, Follow-ups, Documents, Calendar, Daily Summary. Enquiries
  age in hours; follow-ups fire at 24h and 72h; document checklists show
  received vs missing; consultations book from a calendar.
- **Client view (`/customer`)** — demo link view, no login wall: matter
  status timeline, document checklist with simulated uploads, next
  consultation with reschedule, WhatsApp the firm.

All state lives in the browser's `localStorage`, so the public simulator,
admin and client views share one diary in the same browser.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # production
```
