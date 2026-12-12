export type CrewModeId = "judges" | "mentors" | "checkpoints";

export interface CrewModeDeck {
  readonly id: CrewModeId;
  readonly tabLabel: string;
  readonly code: string;
  readonly title: string;
  readonly status: string;
  readonly summary: string;
  readonly highlights: readonly string[];
  readonly metricLabel: string;
  readonly metricValue: string;
}

export interface VisorPodSpec {
  readonly id: string;
  readonly unitCode: string;
  readonly mode: CrewModeId;
  readonly roleTitle: string;
  readonly focus: string;
  readonly statusLabel: string;
  readonly coordinates: string;
  readonly accent: string;
  readonly previewSrc: string;
  readonly previewLabel: string;
  readonly visorVariant: "alpha" | "beta" | "gamma";
}

export interface ClassifiedSlotSpec {
  readonly id: string;
  readonly code: string;
  readonly category: "Judge" | "Mentor";
  readonly domain: string;
  readonly brief: string;
  readonly stageTag: string;
  readonly accent: string;
  readonly visorVariant: "alpha" | "beta" | "gamma";
}

export const CREW_JUDGING_CRITERIA = [
  {
    code: "01",
    label: "Working product",
    detail: "Live deployed MVP or functional build demonstrating the core workflow.",
  },
  {
    code: "02",
    label: "Problem–solution fit",
    detail: "Validated user pain point with clear real-world evidence.",
  },
  {
    code: "03",
    label: "Business model & first-user strategy",
    detail: "Practical pricing, unit economics, and first-customer adoption plan.",
  },
  {
    code: "04",
    label: "Technical quality",
    detail: "Clean architecture, public GitHub cadence, security, and execution.",
  },
  {
    code: "05",
    label: "Pitch & live demo",
    detail: "5-minute Top-10 stage demo followed by 3 minutes of jury Q&A.",
  },
  {
    code: "06",
    label: "Innovation",
    detail: "Original insight across SKYVEX '26's five innovation tracks.",
  },
] as const;

export const CREW_MODE_DECKS: Record<CrewModeId, CrewModeDeck> = {
  judges: {
    id: "judges",
    tabLabel: "Judges Panel",
    code: "SECTOR 01 // EVALUATION PANEL",
    title: "Product-first jury across two rounds.",
    status: "TO BE ANNOUNCED",
    summary:
      "Judges shortlist up to 100 teams from Round 1 pitch decks, visit every booth during the on-campus expo, and evaluate the Top 10 live 5-minute demos plus 3 minutes of Q&A.",
    highlights: [
      "Working product & technical execution",
      "Problem–solution fit & user validation",
      "Business model & first-user strategy",
    ],
    metricLabel: "FINAL EVALUATION",
    metricValue: "6 CRITERIA · TOP 10 FINALE",
  },
  mentors: {
    id: "mentors",
    tabLabel: "Mentors Guild",
    code: "SECTOR 02 // BUILDERS & GUIDES",
    title: "Hands-on bootcamps & 24-hour sprint clinics.",
    status: "TO BE ANNOUNCED",
    summary:
      "Builders and founders guide teams from online MVP scoping and deployment bootcamps through two on-campus mentor rounds, shipping clinics, and late-night pitch rehearsals.",
    highlights: [
      "Bootcamps: MVP scope, deploy live & pitch",
      "On-campus shipping & pitch clinics",
      "Two structured 24-hour mentor rounds",
    ],
    metricLabel: "GUIDANCE CADENCE",
    metricValue: "3 BOOTCAMPS · 2 ON-CAMPUS ROUNDS",
  },
  checkpoints: {
    id: "checkpoints",
    tabLabel: "Checkpoints",
    code: "SECTOR 03 // FLIGHT PROTOCOL",
    title: "Four touchpoints from shortlist to Demo Day.",
    status: "CONFIRMED SCHEDULE",
    summary:
      "Every milestone pairs builder velocity with practical review so teams ship real products instead of slideware before stepping onto the finale stage at TIT Bhopal.",
    highlights: [
      "Online Elimination: up to 100 teams advance",
      "Founder Bootcamp: stack, auth & hosting",
      "Expo & Top-10 Pitch: 5 min demo + 3 min Q&A",
    ],
    metricLabel: "MISSION TIMELINE",
    metricValue: "R1 DEADLINE · 28 DEC 2026",
  },
};

export const VISOR_PODS: readonly VisorPodSpec[] = [
  {
    id: "pod-evaluation",
    unitCode: "UNIT 01 // JURY",
    mode: "judges",
    roleTitle: "Evaluation Panel",
    focus: "Product viability, architecture & Top-10 finale scoring",
    statusLabel: "To be announced",
    coordinates: "23.2599° N · SECTOR A1",
    accent: "#ff8a3d",
    previewSrc: "/hero/astronaut-preview.webp",
    previewLabel: "01 // EVALUATION PANEL",
    visorVariant: "alpha",
  },
  {
    id: "pod-mentors",
    unitCode: "UNIT 02 // BUILDERS",
    mode: "mentors",
    roleTitle: "Technical & Venture Mentors",
    focus: "Bootcamps, shipping clinics & 24-hour architecture unblockers",
    statusLabel: "To be announced",
    coordinates: "23.2614° N · SECTOR B2",
    accent: "#2f7bff",
    previewSrc: "/mission/planet-03.webp",
    previewLabel: "02 // BUILDER MENTORS",
    visorVariant: "beta",
  },
  {
    id: "pod-pitch",
    unitCode: "UNIT 03 // FINALE",
    mode: "checkpoints",
    roleTitle: "Expo & Pitch Advisors",
    focus: "Go-to-market readiness, live demo flow & Q&A preparation",
    statusLabel: "To be announced",
    coordinates: "23.2640° N · SECTOR C3",
    accent: "#5b3cff",
    previewSrc: "/mission/planet-04.webp",
    previewLabel: "03 // PITCH & DEMO",
    visorVariant: "gamma",
  },
];

export const JUDGE_DOSSIER_SLOTS: readonly ClassifiedSlotSpec[] = [
  {
    id: "judge-slot-01",
    code: "JDG // 01",
    category: "Judge",
    domain: "Product & User Validation",
    brief:
      "Evaluates problem–solution fit, user evidence, and real-world clarity across Round 1 decks and the Round 2 expo.",
    stageTag: "ROUND 1 + EXPO",
    accent: "#ff8a3d",
    visorVariant: "alpha",
  },
  {
    id: "judge-slot-02",
    code: "JDG // 02",
    category: "Judge",
    domain: "Systems & Technical Quality",
    brief:
      "Reviews live MVP builds, deployment readiness, GitHub commit hygiene, and architectural soundness during on-campus checkpoints.",
    stageTag: "CHECKPOINT + EXPO",
    accent: "#2f7bff",
    visorVariant: "beta",
  },
  {
    id: "judge-slot-03",
    code: "JDG // 03",
    category: "Judge",
    domain: "Venture & Business Viability",
    brief:
      "Assesses pricing logic, first-user acquisition strategy, and innovation during Top-10 5-minute live pitches and Q&A.",
    stageTag: "TOP-10 FINALE",
    accent: "#5b3cff",
    visorVariant: "gamma",
  },
];

export const MENTOR_DOSSIER_SLOTS: readonly ClassifiedSlotSpec[] = [
  {
    id: "mentor-slot-01",
    code: "MNT // 01",
    category: "Mentor",
    domain: "Bootcamp & MVP Scoping",
    brief:
      "Guides shortlisted teams before campus arrival on stack selection, rapid scoping, and responsible AI engineering.",
    stageTag: "BOOTCAMP 01–02",
    accent: "#2f7bff",
    visorVariant: "beta",
  },
  {
    id: "mentor-slot-02",
    code: "MNT // 02",
    category: "Mentor",
    domain: "24-Hour Shipping Clinic",
    brief:
      "Supports teams across both on-campus mentor rounds to debug bottlenecks and hit the 6:00 AM public deployment checkpoint.",
    stageTag: "ON-CAMPUS BUILD",
    accent: "#ff8a3d",
    visorVariant: "alpha",
  },
  {
    id: "mentor-slot-03",
    code: "MNT // 03",
    category: "Mentor",
    domain: "Pitch Clinic & Demo Polish",
    brief:
      "Sharpens 8-slide decks, 2-minute demo stories, and Q&A clarity before the expo floor and Top-10 stage.",
    stageTag: "BOOTCAMP 03 + PITCH",
    accent: "#5b3cff",
    visorVariant: "gamma",
  },
];

export const CREW_MARQUEE_ITEMS = [
  "02 / CREW MANIFEST",
  "EVALUATION PANEL",
  "BUILDERS & GUIDES",
  "6 SCORING CRITERIA",
  "TOP-10 LIVE FINALE",
  "SHIPPING & PITCH CLINICS",
  "NAMES TO BE ANNOUNCED AFTER CONFIRMATION",
] as const;
