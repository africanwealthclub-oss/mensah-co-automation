import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mensah & Co — Legal & Accounting | Enquiry-to-Engagement Demo",
  description:
    "Sample automation demo for a Ghanaian law & accounting firm: enquiries logged automatically, follow-ups sent on their own, documents collected by checklist, consultations that confirm themselves. SAMPLE — fictional firm.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
