export type FlightStageFocus = "round1" | "round2" | "payload";

export interface FlightStageBrief {
  readonly id: FlightStageFocus;
  readonly tabLabel: string;
  readonly code: string;
  readonly statusTag: string;
  readonly title: string;
  readonly metric: string;
  readonly summary: string;
  readonly accent: string;
  readonly secondary: string;
  readonly coordinates: string;
}

export const FLIGHT_STAGE_BRIEFS: Record<FlightStageFocus, FlightStageBrief> = {
  round1: {
    id: "round1",
    tabLabel: "01 // Elimination",
    code: "STAGE 01 // ONLINE ELIMINATION",
    statusTag: "FREE ENTRY",
    title: "Pitch deck shortlisting up to 100 teams.",
    metric: "DEADLINE · 28 DEC 2026",
    summary:
      "Teams submit one PPTX or PDF pitch deck explaining the problem, target users, proposed solution, and why it matters. Judges score clarity, user understanding, potential, and ability to build.",
    accent: "#2f7bff",
    secondary: "#59c9ff",
    coordinates: "ALTITUDE 01 // REMOTE ORBIT",
  },
  round2: {
    id: "round2",
    tabLabel: "02 // Build & Demo",
    code: "STAGE 02 // 24-HOUR OFFLINE SPRINT",
    statusTag: "TIT BHOPAL",
    title: "24 hours on campus to build, deploy, and demo.",
    metric: "₹350 / SHORTLISTED PARTICIPANT",
    summary:
      "Shortlisted teams receive a problem statement and build a live working MVP in 24 hours, demonstrating the core user workflow plus business model and first-user strategy.",
    accent: "#ff8a3d",
    secondary: "#5b3cff",
    coordinates: "ALTITUDE 02 // TIT BHOPAL",
  },
  payload: {
    id: "payload",
    tabLabel: "03 // Final Payload",
    code: "PAYLOAD // ROUND 2 DELIVERABLES",
    statusTag: "4 ARTIFACTS",
    title: "Code, live build, 8-slide deck, and 2-min demo.",
    metric: "TOP 10 · 5M PITCH + 3M Q&A",
    summary:
      "Judges visit every team during the campus expo to inspect all four deliverables before the Top 10 teams present a 5-minute live pitch followed by 3 minutes of Q&A.",
    accent: "#8b6eff",
    secondary: "#ff8a3d",
    coordinates: "ALTITUDE 03 // EXPO & FINALE",
  },
};

export const ROUND2_PAYLOAD_ITEMS = [
  {
    code: "01 / REPO",
    title: "Source code",
    spec: "Public GitHub repository with README",
    detail: "Commit at least once every 3 hours during the 24-hour sprint.",
    accent: "#2f7bff",
  },
  {
    code: "02 / MVP",
    title: "Working product",
    spec: "Live public MVP or accessible app build",
    detail: "Meet the public deployment checkpoint with core workflow intact.",
    accent: "#ff8a3d",
  },
  {
    code: "03 / DECK",
    title: "Pitch deck",
    spec: "Up to 8 slides",
    detail: "Cover problem, solution workflow, pricing, and first-user plan.",
    accent: "#8b6eff",
  },
  {
    code: "04 / VIDEO",
    title: "Demo video",
    spec: "Up to 2 minutes",
    detail: "Walk through the live product workflow before code freeze.",
    accent: "#59c9ff",
  },
] as const;

export const FLIGHT_MARQUEE_ITEMS = [
  "05 / FLIGHT STAGES",
  "ROUND 01 · ONLINE ELIMINATION (FREE)",
  "UP TO 100 TEAMS ADVANCE",
  "ROUND 02 · 24H BUILD & DEMO AT TIT BHOPAL",
  "GITHUB REPO + LIVE MVP + 8 SLIDES + 2M VIDEO",
  "TOP 10 · 5M LIVE PITCH + 3M Q&A",
] as const;
