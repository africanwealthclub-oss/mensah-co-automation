// Sample data for the Mensah & Co automation demo.
// EVERYTHING here is fictional/sample. No real clients, no real matters.

export type Channel = "WhatsApp" | "Phone" | "Email" | "Web form";
export type EnquiryStatus = "new" | "replied" | "waiting" | "cold" | "engaged";

export interface FollowUp {
  id: string;
  at: string; // ISO
  kind: "auto-24h" | "auto-72h" | "manual" | "partner-alert";
  note: string;
}

export interface Consultation {
  date: string; // YYYY-MM-DD
  time: string; // "10:00"
  with: string;
  topic: string;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  channel: Channel;
  matterType: string;
  message: string;
  receivedAt: string; // ISO
  status: EnquiryStatus;
  assignedTo: string;
  followUps: FollowUp[];
  consultation?: Consultation;
}

export interface DocItem {
  id: string;
  name: string;
  required: boolean;
  received: boolean;
  receivedAt?: string;
  nudgedAt?: string;
}

export interface Matter {
  id: string;
  clientName: string;
  title: string;
  type: string;
  stage: number; // 0 Enquiry logged, 1 Engaged, 2 Documents, 3 Consultation, 4 Done
  status: string;
  assignedTo: string;
  openedAt: string;
  docs: DocItem[];
  nextStep: string;
}

export interface Deadline {
  id: string;
  label: string;
  due: string; // YYYY-MM-DD
  kind: string;
  client: string;
}

export const STAFF = [
  { name: "Kwame Mensah", role: "Managing Partner — Property & Land" },
  { name: "Ama Serwaa", role: "Senior Associate — Tax & Accounting" },
  { name: "Yaw Boateng", role: "Associate — Corporate & Company Secretarial" },
  { name: "Efua Danso", role: "Client Care — Intake & Follow-up" },
];

export const MATTER_TYPES = [
  "Land & Property",
  "Tax & GRA",
  "Company Secretarial",
  "Wills & Probate",
  "Audit & Bookkeeping",
];

export const PRACTICE_AREAS = [
  {
    title: "Land & Property",
    desc: "Title verification, land documents, conveyancing and disputes — without the file going missing.",
  },
  {
    title: "Tax & GRA",
    desc: "VAT, PAYE and corporate tax filings, audit notices and penalties — chased before the deadline, not after.",
  },
  {
    title: "Company Secretarial",
    desc: "Annual returns, incorporations and governance filings, with reminders before they fall due.",
  },
  {
    title: "Wills & Probate",
    desc: "Wills, probate and estate administration, handled with a clear checklist and no repeated phone calls.",
  },
  {
    title: "Audit & Bookkeeping",
    desc: "Books, payroll and audits — documents collected by checklist, not dug out of WhatsApp photos.",
  },
];

export const STAGES = [
  "Enquiry logged",
  "Engaged",
  "Documents",
  "Consultation",
  "Done",
];

export const CONSULT_TIMES = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"];

const H = 60 * 60 * 1000;
const now = Date.now();
const iso = (ms: number) => new Date(ms).toISOString();
const day = (offset: number) => {
  const d = new Date(now + offset * 24 * H);
  return d.toISOString().slice(0, 10);
};

export function seedEnquiries(): Enquiry[] {
  return [
    {
      id: "ENQ-1042",
      name: "Akosua D.",
      phone: "+233 24 111 2222",
      channel: "WhatsApp",
      matterType: "Land & Property",
      message: "Hello, I need a lawyer for a land document at East Legon. The seller is pressing me to pay this week.",
      receivedAt: iso(now - 26 * H),
      status: "waiting",
      assignedTo: "Kwame Mensah",
      followUps: [
        { id: "fu-1", at: iso(now - 25 * H), kind: "auto-24h", note: "Auto follow-up sent on WhatsApp: \"Thank you for your message. We have logged your enquiry and Kwame Mensah will call you today.\"" },
        { id: "fu-2", at: iso(now - 25 * H), kind: "partner-alert", note: "Alert to Kwame Mensah: enquiry over 24 hours old with no reply from the firm." },
      ],
    },
    {
      id: "ENQ-1043",
      name: "Kwabena O.",
      phone: "+233 20 333 4444",
      channel: "WhatsApp",
      matterType: "Tax & GRA",
      message: "My VAT filing is late and GRA is asking questions. Can you help before penalties get worse?",
      receivedAt: iso(now - 5 * H),
      status: "new",
      assignedTo: "Ama Serwaa",
      followUps: [],
    },
    {
      id: "ENQ-1044",
      name: "Mr. Owusu",
      phone: "+233 27 555 6666",
      channel: "Phone",
      matterType: "Company Secretarial",
      message: "We need annual returns filed for our company before the deadline.",
      receivedAt: iso(now - 2 * 24 * H),
      status: "replied",
      assignedTo: "Yaw Boateng",
      followUps: [
        { id: "fu-3", at: iso(now - 2 * 24 * H + 2 * H), kind: "manual", note: "Yaw called back — consultation booked for tomorrow 09:30." },
      ],
      consultation: { date: day(1), time: "09:30", with: "Yaw Boateng", topic: "Annual returns filing" },
    },
    {
      id: "ENQ-1045",
      name: "Esi A.",
      phone: "+233 55 777 8888",
      channel: "Email",
      matterType: "Wills & Probate",
      message: "I want to make a will for my house in Kumasi. What do I need to bring?",
      receivedAt: iso(now - 4 * H),
      status: "new",
      assignedTo: "Kwame Mensah",
      followUps: [],
    },
    {
      id: "ENQ-1046",
      name: "Kofi M.",
      phone: "+233 24 999 0000",
      channel: "Web form",
      matterType: "Audit & Bookkeeping",
      message: "We need our books done before year end. We are a small trading company in Accra.",
      receivedAt: iso(now - 3 * 24 * H),
      status: "cold",
      assignedTo: "Ama Serwaa",
      followUps: [
        { id: "fu-4", at: iso(now - 2 * 24 * H), kind: "auto-24h", note: "Auto follow-up sent: \"Thank you for your enquiry. Ama Serwaa can walk you through your books this week — shall we book a time?\"" },
        { id: "fu-5", at: iso(now - 1 * 24 * H), kind: "auto-72h", note: "Second auto follow-up sent. No reply — lead marked cold, not lost." },
      ],
    },
    {
      id: "ENQ-1047",
      name: "Adwoa T.",
      phone: "+233 26 123 4567",
      channel: "WhatsApp",
      matterType: "Land & Property",
      message: "Land title search for a plot at Amasaman. How long does it take?",
      receivedAt: iso(now - 30 * 60 * 1000),
      status: "new",
      assignedTo: "Kwame Mensah",
      followUps: [],
    },
  ];
}

export function seedMatters(): Matter[] {
  return [
    {
      id: "M-1042",
      clientName: "Akosua D.",
      title: "Land title verification — East Legon",
      type: "Land & Property",
      stage: 2,
      status: "Documents in progress",
      assignedTo: "Kwame Mensah",
      openedAt: iso(now - 26 * H),
      nextStep: "Title certificate still missing — nudge sent, consultation booked.",
      docs: [
        { id: "d1", name: "National ID (Ghana Card)", required: true, received: true, receivedAt: iso(now - 20 * H) },
        { id: "d2", name: "Land title certificate", required: true, received: false },
        { id: "d3", name: "Site plan", required: true, received: true, receivedAt: iso(now - 18 * H) },
        { id: "d4", name: "Proof of payment to seller", required: true, received: false },
        { id: "d5", name: "Previous indenture (if any)", required: false, received: false },
      ],
    },
    {
      id: "M-1038",
      clientName: "Mr. Owusu",
      title: "Annual returns filing — Owusu Ltd",
      type: "Company Secretarial",
      stage: 2,
      status: "Documents in progress",
      assignedTo: "Yaw Boateng",
      openedAt: iso(now - 2 * 24 * H),
      nextStep: "Directors' IDs missing — consultation tomorrow 09:30.",
      docs: [
        { id: "d6", name: "Company registration certificate", required: true, received: true, receivedAt: iso(now - 2 * 24 * H) },
        { id: "d7", name: "Previous annual returns", required: true, received: true, receivedAt: iso(now - 2 * 24 * H) },
        { id: "d8", name: "Directors' Ghana Cards", required: true, received: false },
      ],
    },
    {
      id: "M-1043",
      clientName: "Kwabena O.",
      title: "Late VAT filing — GRA correspondence",
      type: "Tax & GRA",
      stage: 1,
      status: "Engaged — documents requested",
      assignedTo: "Ama Serwaa",
      openedAt: iso(now - 5 * H),
      nextStep: "VAT returns still missing — checklist sent on WhatsApp.",
      docs: [
        { id: "d9", name: "VAT returns (last 3 months)", required: true, received: false },
        { id: "d10", name: "Sales invoices", required: true, received: true, receivedAt: iso(now - 3 * H) },
        { id: "d11", name: "GRA correspondence letter", required: true, received: true, receivedAt: iso(now - 3 * H) },
      ],
    },
  ];
}

export function seedDeadlines(): Deadline[] {
  return [
    { id: "dl1", label: "GRA VAT filing — Kwabena O.", due: day(4), kind: "Tax deadline", client: "Kwabena O." },
    { id: "dl2", label: "SSNIT contributions — Owusu Ltd", due: day(3), kind: "Payroll deadline", client: "Mr. Owusu" },
    { id: "dl3", label: "Annual returns — Owusu Ltd", due: day(5), kind: "Filing deadline", client: "Mr. Owusu" },
    { id: "dl4", label: "Court date — land case, Accra High Court", due: day(6), kind: "Court date", client: "Akosua D." },
    { id: "dl5", label: "Wills & probate — Esi A. first draft", due: day(7), kind: "Client deadline", client: "Esi A." },
  ];
}

export function seedConsultations(): Consultation[] {
  return [
    { date: day(0), time: "10:00", with: "Ama Serwaa", topic: "VAT filing consultation — Kwabena O." },
    { date: day(0), time: "14:00", with: "Kwame Mensah", topic: "Land title consultation — Akosua D." },
    { date: day(1), time: "09:30", with: "Yaw Boateng", topic: "Annual returns filing — Mr. Owusu" },
  ];
}
