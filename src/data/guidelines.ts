export type RuleFilter = "all" | "code" | "submission" | "conduct";

export const COMPETITION_RULES_DATA = [
  {
    num: "01",
    group: "code" as const,
    tag: "ORIGINAL CODE",
    text: "Write all product code during the 24-hour final. Open-source libraries, frameworks, public APIs, and UI kits are allowed. Old projects, purchased code, and copied code are grounds for disqualification.",
  },
  {
    num: "02",
    group: "code" as const,
    tag: "STARTER BOILERPLATE",
    text: "Declare any basic starter boilerplate, including authentication starters, at check-in.",
  },
  {
    num: "03",
    group: "code" as const,
    tag: "TEAM IP OWNERSHIP",
    text: "Teams own their projects. Sponsors or organizers acquire rights only through written agreement.",
  },
  {
    num: "04",
    group: "code" as const,
    tag: "AI ASSISTANTS",
    text: "AI coding assistants are allowed. Team members must be able to explain their product and implementation.",
  },
  {
    num: "05",
    group: "submission" as const,
    tag: "GITHUB CADENCE",
    text: "Use one public GitHub repository per team and commit at least once every three hours.",
  },
  {
    num: "06",
    group: "submission" as const,
    tag: "CHECKPOINTS",
    text: "Meet the public deployment checkpoint and final submission deadline. Late submissions are ineligible.",
  },
  {
    num: "07",
    group: "conduct" as const,
    tag: "GEAR & CONNECTIVITY",
    text: "Bring laptops, chargers, and extension boards. Campus Wi-Fi is provided. Teams should carry backup mobile data.",
  },
  {
    num: "08",
    group: "conduct" as const,
    tag: "CODE OF CONDUCT",
    text: "Respect fellow participants and event infrastructure. Harassment, plagiarism, cheating, and network tampering are grounds for disqualification.",
  },
] as const;

export const ELIGIBILITY_ROWS = [
  [
    "Participants",
    "Full-time UG or PG students at recognized Indian institutions.",
  ],
  [
    "Team size",
    "3–4 members. Cross-college teams are welcome. Each participant may join one team.",
  ],
  [
    "Final attendance",
    "All members of shortlisted teams must attend the entire on-campus round.",
  ],
  [
    "Member changes",
    "Written organizer approval is required after shortlisting.",
  ],
  ["Identification", "Carry a college ID and government-issued photo ID."],
  ["Round 1", "Free."],
  [
    "Round 2",
    "₹350 per shortlisted participant, covering meals, participant kit, and campus arrangements.",
  ],
  ["Refunds", "Non-refundable unless organizers cancel the event."],
] as const;

export const ENTRY_STEPS = [
  "Register on Unstop",
  "Submit your idea",
  "Check the shortlist",
  "Confirm your seat",
  "Build on campus",
] as const;

export const PROTOCOL_MARQUEE_ITEMS = [
  "07 / FLIGHT PROTOCOL",
  "06 JUDGING CRITERIA",
  "TEAMS OWN THEIR PROJECTS",
  "COMMIT EVERY 3 HOURS ON GITHUB",
  "ROUND 1 FREE · ROUND 2 ₹350",
  "FULL RULEBOOK COMING SOON",
] as const;
