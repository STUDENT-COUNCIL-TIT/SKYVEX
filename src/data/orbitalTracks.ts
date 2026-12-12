import { SKYVEX_DATA } from "@/data/event";

export interface OrbitalTrackSpec {
  readonly id: string;
  readonly indexLabel: string;
  readonly sectorCode: string;
  readonly shortName: string;
  readonly title: string;
  readonly description: string;
  readonly focusPillars: readonly [string, string, string];
  readonly coordinates: string;
  readonly accent: string;
  readonly secondary: string;
  readonly sphereSrc: string;
  readonly bandsSrc: string;
  readonly ringSrc: string;
  readonly iconSrc: string;
  readonly previewSrc: string;
  readonly featured: boolean;
}

const TRACK_VISUAL_PRESETS = [
  {
    id: "healthtech",
    sectorCode: "ORBIT 01 // BIO-ACCESS",
    shortName: "HealthTech",
    focusPillars: [
      "Accessible Care",
      "Assistive Tools",
      "Inclusive Community Services",
    ] as const,
    coordinates: "23.2599° N · BIO-SECTOR 01",
    accent: "#59c9ff",
    secondary: "#2f7bff",
    sphereSrc: "/figma/89bf5.svg",
    bandsSrc: "/figma/ac0b2.svg",
    ringSrc: "/figma/61470.svg",
    iconSrc: "/figma/38513.svg",
    previewSrc: "/mission/planet-01.webp",
    featured: true,
  },
  {
    id: "agriculture",
    sectorCode: "ORBIT 02 // TERRA-RURAL",
    shortName: "Agri & Rural",
    focusPillars: [
      "Farming Systems",
      "Food Supply Chains",
      "Rural Market Access",
    ] as const,
    coordinates: "22.9734° N · AGRI-SECTOR 02",
    accent: "#ff9b59",
    secondary: "#38b27b",
    sphereSrc: "/figma/2d734.svg",
    bandsSrc: "/figma/95140.svg",
    ringSrc: "/figma/4b055.svg",
    iconSrc: "/figma/f4218.svg",
    previewSrc: "/mission/planet-02.webp",
    featured: false,
  },
  {
    id: "climatetech",
    sectorCode: "ORBIT 03 // AERO-GRID",
    shortName: "Climate & Cities",
    focusPillars: [
      "Climate Resilience",
      "Clean Energy Systems",
      "Smart Urban Infrastructure",
    ] as const,
    coordinates: "28.6139° N · GRID-SECTOR 03",
    accent: "#2f7bff",
    secondary: "#ff8a3d",
    sphereSrc: "/figma/f3d9a.svg",
    bandsSrc: "/figma/18225.svg",
    ringSrc: "/figma/61470.svg",
    iconSrc: "/figma/d594c.svg",
    previewSrc: "/mission/planet-03.webp",
    featured: false,
  },
  {
    id: "digital-trust",
    sectorCode: "ORBIT 04 // CIVIC-TRUST",
    shortName: "Trust & Finance",
    focusPillars: [
      "Digital Service Safety",
      "Accessible Financial Tools",
      "Civic & Governance Systems",
    ] as const,
    coordinates: "19.0760° N · CIVIC-SECTOR 04",
    accent: "#8b6eff",
    secondary: "#59c9ff",
    sphereSrc: "/figma/c9f7b.svg",
    bandsSrc: "/figma/4af08.svg",
    ringSrc: "/figma/4b055.svg",
    iconSrc: "/figma/16c79.svg",
    previewSrc: "/mission/planet-04.webp",
    featured: false,
  },
  {
    id: "education-commerce",
    sectorCode: "ORBIT 05 // OPEN-COMMERCE",
    shortName: "Ed & Commerce",
    focusPillars: [
      "Accessible Learning",
      "Workplace Opportunity",
      "Inclusive Local Commerce",
    ] as const,
    coordinates: "12.9716° N · LEARN-SECTOR 05",
    accent: "#ff8a3d",
    secondary: "#ffd8bc",
    sphereSrc: "/figma/e2a75.svg",
    bandsSrc: "/figma/350f6.svg",
    ringSrc: "/figma/61470.svg",
    iconSrc: "/figma/99473.svg",
    previewSrc: "/mission/planet-05.webp",
    featured: false,
  },
] as const;

export const ORBITAL_TRACKS: readonly OrbitalTrackSpec[] =
  SKYVEX_DATA.themes.map(([title, description], index) => {
    const preset = TRACK_VISUAL_PRESETS[index] ?? TRACK_VISUAL_PRESETS[0];
    return {
      ...preset,
      indexLabel: String(index + 1).padStart(2, "0"),
      title,
      description,
    };
  });

export const RECOGNITION_DESCRIPTIONS: Record<string, string> = {
  "Best Bharat-first Product":
    "Practical solutions designed around real regional, accessibility, and local-scale needs across India.",
  "Best Women-led Team":
    "Recognizing standout product execution and leadership by a women-led participating team.",
  "Best First-time Team":
    "Celebrating builders shipping their first-ever working hackathon MVP on campus.",
};

export const TRACKS_MARQUEE_ITEMS = [
  "03 / ORBITAL TRACKS",
  "01 HEALTHTECH",
  "02 AGRI & RURAL",
  "03 CLIMATETECH & CITIES",
  "04 TRUST & GOVERNANCE",
  "05 EDUCATION & COMMERCE",
  "PROBLEM STATEMENT CATALOGUE COMING SOON",
] as const;
