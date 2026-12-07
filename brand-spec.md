# Mensah & Co — Brand Spec

Sample/demo firm (fictional). Legal & accounting automation demo for Accra.
This file is the single record of the brand: logo, tokens, type, voice, usage.
Tokens live in code as the Tailwind v4 `@theme` block in `app/globals.css`;
the values below are the same numbers — if they ever disagree, the spec wins
and the code is fixed to match.

## 1. Logo

**Component:** `app/components/Logo.tsx` — `LogoMark` and `LogoLockup`
(inline SVG, text — no image files). **Favicon:** `app/icon.svg` (same mark).

**The mark — a seal monogram.** A square badge with a double gold keyline
(the engraved frame of a legal seal), a Georgia serif **M**, and a gold
diamond finial — the seal's full stop. Not a CSS shape, not a coloured
rectangle: the monogram is drawn SVG.

- **Light variant** (on light backgrounds): navy square `#0F2A44`, gold
  `M` and keylines `#B8933F`.
- **Dark variant** (on navy backgrounds — sidebar, footer): gold square
  `#B8933F`, navy `M` and keylines `#0F2A44`.
- Minimum size: 24px for the mark alone, 120px wide for the lockup.
  Never stretch, recolour, add effects, or set the mark on a busy photo.
- Clear space: at least the height of the diamond on all sides.

**The lockup.** Mark + wordmark **"Mensah & Co"** (Georgia Bold 20) +
sub-line **"LEGAL & ACCOUNTING · ACCRA"** (Inter SemiBold 9.5, tracked
2.4). The sub-line may be swapped for a context label only in the admin
sidebar (`ADMIN · SAMPLE DEMO`).

**Header rule (locked):** the site header shows the logo lockup only. The
firm name never appears as plain header text anywhere in the demo — it
lives inside the SVG logo. Same mark in the footer brand area, the admin
sidebar, and the sign-in card.

## 2. Colour — full token system

Primary navy, single gold accent (gold on <5% of pixels), warm neutrals.
Ground is **white** — the old cream base is retired; the only warm wash is
`neutral-50` for alternate sections.

| Token | Hex | Role |
|---|---|---|
| `navy-950` | `#071524` | deepest ground (overlays) |
| `navy-900` | `#0A1F33` | footer, login wrap, dark panels |
| `navy-800` / `navy` | `#0F2A44` | **primary** — headers, hero, sidebar, primary dark |
| `navy-700` | `#1B3A5C` | hover / active surfaces |
| `navy-600` | `#2A4A6B` | secondary navy |
| `navy-500` | `#3D5F83` | tertiary navy |
| `navy-200` | `#B9C6D4` | hairlines on navy |
| `navy-100` | `#E8EEF5` | "New" pill background |
| `navy-50` | `#F4F7FA` | lightest navy tint |
| `gold-700` | `#8A6D22` | darkest gold (small text on light) |
| `gold-600` / `gold-dark` | `#9A7A2E` | gold text on light, badge text |
| `gold-500` / `gold` | `#B8933F` | **accent** — primary buttons, active edges, the mark |
| `gold-400` | `#C8A95C` | gold mid-tone |
| `gold-300` | `#D9BE7E` | gold light |
| `gold-200` | `#E9D6A8` | gold pale |
| `gold-100` | `#F3E8C8` | current-stage ring, soft highlight |
| `gold-50` / `gold-soft` | `#FBF6E8` | sample badge + demo-creds background |
| `neutral-900` / `ink` | `#1A1A1A` | body text |
| `neutral-700` | `#3D4450` | strong secondary text |
| `neutral-500` / `muted` | `#5C6672` | secondary text |
| `neutral-400` | `#8A94A0` | disabled / placeholder text |
| `neutral-300` | `#C9CDD3` | faint hairlines |
| `neutral-200` / `line` | `#E7E5DE` | borders |
| `neutral-100` | `#F0EEE9` | chart tracks |
| `neutral-50` / `tint` | `#FAF9F6` | alternate section wash |
| `white` / `ground` | `#FFFFFF` | page ground, cards |
| `green` | `#2E7D4F` | received / done / engaged (status only) |
| `amber` | `#B7791F` | waiting / missing (status only) |
| `red` | `#B3402E` | overdue / cold (status only) |
| `wa` | `#25D366` | WhatsApp button only |
| `lede` (on navy) | `#CDD6E0` | hero body text |
| `note` (on navy) | `#8FA1B5` | hero footnote, sidebar note |

**Never:** new hues, purple/blue gradients, coloured shadows, gold as a
body background, more than one saturated colour on a screen.

## 3. Typography

| Role | Font | Notes |
|---|---|---|
| Display / headings | **Georgia** (Bold 600), `Times New Roman` fallback | tight tracking −0.01em; the authority voice |
| Body / UI | **Inter** 400–800 | 15px base, 1.6 line-height |
| Code / IDs | `ui-monospace`, SF Mono, Menlo | enquiry IDs, demo credentials only |

Google Fonts via CSS `@import` in `app/globals.css` (Inter). Never
`next/font/google`, never binary font files (the GitHub push path is
text-only).

## 4. Radius, shadow, spacing

- **Radius:** sharp `2px` (buttons, inputs), card `3px`, pill `999px`.
  Never above 3px except pills and the phone mockup.
- **Shadow:** subtle `0 1px 2px rgba(15,42,68,.06)`; card
  `0 4px 16px rgba(15,42,68,.06)`; modal
  `0 24px 64px rgba(10,31,51,.28)`; hero
  `0 24px 48px rgba(0,0,0,.35)`. No glow, no coloured shadow.
- **Spacing:** 4px base unit; section padding 72px; card padding 20–24px;
  gaps 14–16px. Hairline 1px borders separate every panel.
- **Motion:** 150ms ease-out hovers; modal spring-in 320ms
  `cubic-bezier(0.22, 1, 0.36, 1)`; staggered fade-ups on scroll;
  `prefers-reduced-motion` disables all of it.

## 5. Brand voice

**Tone:** formal, precise, reassuring. A firm that keeps records, not a
startup that moves fast. Short sentences. Everything confirmed, nothing
assumed.

**Words it uses:** *advised, in order, on record, confirmed, lodged,
received, at once, booked and confirmed.*
**Words it never uses:** slang, hype, "cheap", "fast", "instant/instantly",
"seamless", "unleash", "elevate", superlatives about itself.

**In practice:** buttons say "Confirm booking", not "Book & confirm
instantly"; the modal says "Choose a time — confirmation on record";
replies arrive "at once", never "instantly". Headings state what happened
and what happens next — no exclamation, no urgency theatre.

## 6. Photography

Real photos only (Pexels, verified 200 before use). Hero:
`images.pexels.com/photos/8112109` — lawyer at a desk, certificate +
Lady Justice statue, warm office. No Unsplash, no AI imagery, no stock
photos of people as decoration elsewhere.

## 7. Usage rules (locked)

- **No prices anywhere in this demo.** No fee amounts of any kind, no
  Nosyra prices. The demo says "No prices in this demo."
- Booking is a **popup modal** (`app/components/BookingModal.tsx`), never
  a page or route. It closes on Esc, backdrop click, and the close button,
  traps focus, and is a full-screen sheet on mobile.
- Routes `/`, `/admin`, `/customer` stay. Demo login stays:
  `demo@mensahco.com` / `demo123`, shown on the sign-in page.
- State lives in `localStorage` (shared diary across the three views).
- Never invent stats: every number on the dashboard is computed from
  `lib/data.ts` seed data.
- Accessibility: skip link, labelled forms, `role="dialog"` modal,
  `aria-current="step"` timelines, status text never carried by colour
  alone, visible focus rings, reduced-motion support.
