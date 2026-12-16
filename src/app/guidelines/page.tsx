import type { Metadata, Viewport } from "next";
import { GuidelinesExperience } from "@/components/GuidelinesExperience";
import { SiteFooter } from "@/components/SiteFooter";
import { SubpageHeader } from "@/components/SubpageHeader";
import "@/styles/people.css";
import "@/styles/protocol.css";
import "@/styles/tracks.css";

const GUIDELINES_NAV = [
  { href: "#rules", label: "Rules" },
  { href: "#eligibility", label: "Eligibility" },
  { href: "#entry-pathway", label: "Entry Pathway" },
  { href: "#recognitions", label: "Awards" },
  { href: "/faq", label: "FAQ" },
  { href: "/core-team", label: "Core Team" },
] as const;

export const metadata: Metadata = {
  title: "Rules, Eligibility & Recognitions — SKYVEX '26",
  description:
    "Official competition rules, eligibility criteria, Round 2 fees, entry pathway, and special recognitions for SKYVEX '26 at TIT Bhopal.",
};

export const viewport: Viewport = {
  themeColor: "#05060F",
};

export default function GuidelinesPage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <SubpageHeader navLabel="Guidelines navigation" links={GUIDELINES_NAV} />

      <GuidelinesExperience />

      <SiteFooter brandHref="/#top" />
    </>
  );
}
