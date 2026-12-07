"use client";

/**
 * Mensah & Co — brand mark + wordmark lockup.
 *
 * The recognition anchor for the demo: a seal-style monogram — a navy
 * square with a double gold keyline, a Georgia serif "M", and a gold
 * diamond finial (the seal's full stop). Two variants:
 *  - "light": navy square, gold M — for light backgrounds.
 *  - "dark":  gold square, navy M — for navy backgrounds (sidebar, footer).
 *
 * The header shows this logo only — the firm name appears solely as the
 * wordmark inside the SVG, never as plain header text.
 * Full spec: brand-spec.md at the repo root.
 */

type Variant = "light" | "dark";

function MarkArt({ variant }: { variant: Variant }) {
  const bg = variant === "light" ? "#0F2A44" : "#B8933F";
  const fg = variant === "light" ? "#B8933F" : "#0F2A44";
  return (
    <g>
      <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="2" fill={bg} stroke={fg} strokeWidth="1.5" />
      <rect x="5.5" y="5.5" width="37" height="37" rx="1" fill="none" stroke={fg} strokeOpacity="0.5" strokeWidth="0.75" />
      <text
        x="24"
        y="30.5"
        textAnchor="middle"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="700"
        fontSize="23"
        fill={fg}
      >
        M
      </text>
      <polygon points="24,35.5 26.75,38.25 24,41 21.25,38.25" fill={fg} />
    </g>
  );
}

export function LogoMark({
  variant = "light",
  size = 42,
  label = "Mensah & Co logo mark",
}: {
  variant?: Variant;
  size?: number;
  label?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label={label}
      style={{ display: "block", flex: "none" }}
    >
      <MarkArt variant={variant} />
    </svg>
  );
}

export function LogoLockup({
  variant = "light",
  subline = "LEGAL & ACCOUNTING · ACCRA",
  height = 42,
  label = "Mensah & Co — Legal & Accounting, Accra",
}: {
  variant?: Variant;
  subline?: string;
  height?: number;
  label?: string;
}) {
  const wordFill = variant === "light" ? "#0F2A44" : "#FFFFFF";
  const subFill = variant === "light" ? "#5C6672" : "#8FA1B5";
  return (
    <svg
      height={height}
      viewBox="0 0 236 48"
      role="img"
      aria-label={label}
      style={{ display: "block", width: "auto", maxWidth: "100%" }}
    >
      <MarkArt variant={variant} />
      <text
        x="60"
        y="21.5"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="700"
        fontSize="20"
        fill={wordFill}
      >
        Mensah &amp; Co
      </text>
      <text
        x="60"
        y="38"
        fontFamily="Inter, -apple-system, 'Segoe UI', Roboto, sans-serif"
        fontWeight="600"
        fontSize="9.5"
        letterSpacing="2.4"
        fill={subFill}
      >
        {subline}
      </text>
    </svg>
  );
}
