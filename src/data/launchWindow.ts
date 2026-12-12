import { SKYVEX_DATA } from "@/data/event";

export interface LaunchMilestoneSpec {
  readonly id: string;
  readonly indexLabel: string;
  readonly gateCode: string;
  readonly milestone: string;
  readonly date: string;
  readonly detail: string;
  readonly statusTag: string;
  readonly deliverable: string;
  readonly checklist: readonly string[];
  readonly coordinates: string;
  readonly accent: string;
  readonly secondary: string;
  readonly previewSrc: string;
  readonly curveStop: number;
}

const MILESTONE_PRESETS = [
  {
    id: "gate-registration",
    gateCode: "GATE 01 // LIFTOFF ENTRY",
    statusTag: "OPEN NOW",
    deliverable: "Unstop Team Registration",
    checklist: [
      "Form a team of 3–4 full-time UG or PG students",
      "Cross-college teams are welcome; one team per participant",
      "Free entry for Round 1 online elimination",
    ],
    coordinates: "T-01 // UNSTOP PORTAL",
    accent: "#ff8a3d",
    secondary: "#2f7bff",
    previewSrc: "/hero/earth-space.webp",
    curveStop: 0.12,
  },
  {
    id: "gate-submission",
    gateCode: "GATE 02 // DECK LOCK",
    statusTag: "CONFIRMED DATE",
    deliverable: "1 PPTX or PDF Pitch Deck",
    checklist: [
      "Submit your deck by 28 December 2026",
      "Explain problem, target users, proposed solution & impact",
      "Exact IST submission cutoff time announced soon",
    ],
    coordinates: "T-02 // 28 DEC 2026",
    accent: "#2f7bff",
    secondary: "#59c9ff",
    previewSrc: "/mission/planet-01.webp",
    curveStop: 0.39,
  },
  {
    id: "gate-shortlist",
    gateCode: "GATE 03 // ORBIT INSERTION",
    statusTag: "TENTATIVE WINDOW",
    deliverable: "Up to 100 Teams Advance",
    checklist: [
      "Evaluated on problem clarity & user understanding",
      "Shortlisted teams unlock online founder bootcamps",
      "₹350 per shortlisted participant for Round 2",
    ],
    coordinates: "T-03 // 3–5 JAN 2027",
    accent: "#8b6eff",
    secondary: "#ff8a3d",
    previewSrc: "/mission/planet-02.webp",
    curveStop: 0.67,
  },
  {
    id: "gate-campus",
    gateCode: "GATE 04 // LUNAR SPRINT",
    statusTag: "TO BE ANNOUNCED",
    deliverable: "24-Hour On-Campus MVP & Demo",
    checklist: [
      "Build, deploy live & commit every 3 hours on GitHub",
      "Expo review followed by Top-10 5m pitch + 3m Q&A",
      "Hosted at Technocrats Institute of Technology, Bhopal",
    ],
    coordinates: "T-04 // TIT BHOPAL",
    accent: "#ff9b59",
    secondary: "#5b3cff",
    previewSrc: "/assets/tit-campus-gate.jpeg",
    curveStop: 0.92,
  },
] as const;

export const LAUNCH_MILESTONES: readonly LaunchMilestoneSpec[] =
  SKYVEX_DATA.timeline.map((row, index) => {
    const preset = MILESTONE_PRESETS[index] ?? MILESTONE_PRESETS[0];
    return {
      ...preset,
      indexLabel: String(index + 1).padStart(2, "0"),
      milestone: row.milestone,
      date: row.date,
      detail: row.detail,
    };
  });

export const LAUNCH_MARQUEE_ITEMS = [
  "04 / LAUNCH WINDOW",
  "01 REGISTRATION OPEN NOW",
  "02 SUBMISSION DEADLINE · 28 DEC 2026",
  "03 SHORTLIST · 3–5 JAN 2027 (TENTATIVE)",
  "04 24-HOUR ON-CAMPUS SPRINT · TIT BHOPAL",
  "EXACT TIMES IN IST ONCE ANNOUNCED",
] as const;
