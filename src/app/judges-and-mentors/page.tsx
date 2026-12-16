import type { Metadata, Viewport } from "next";
import { JudgesMentorsExperience } from "@/components/JudgesMentorsExperience";
import { SiteFooter } from "@/components/SiteFooter";
import { SubpageHeader } from "@/components/SubpageHeader";
import "@/styles/people.css";

const JUDGES_NAV = [
  { href: "/#about", label: "About" },
  { href: "/#themes", label: "Tracks" },
  { href: "#judges-panel", label: "Judges" },
  { href: "#mentors-panel", label: "Mentors" },
  { href: "/guidelines", label: "Rules" },
  { href: "/faq", label: "FAQ" },
  { href: "/core-team", label: "Core Team" },
] as const;

export const metadata: Metadata = {
  title: "Judges & Mentors — SKYVEX '26",
  description:
    "Meet the judges and mentors for SKYVEX '26, the National Startup Hackathon at TIT Bhopal.",
};

export const viewport: Viewport = {
  themeColor: "#05060F",
};

export default function JudgesAndMentorsPage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <SubpageHeader
        headerClassName="site-header people-directory-header"
        navLabel="Crew manifest navigation"
        links={JUDGES_NAV}
        backHref="/#judges-and-mentors"
      />

      <JudgesMentorsExperience />

      <SiteFooter brandHref="/#top" />
    </>
  );
}
