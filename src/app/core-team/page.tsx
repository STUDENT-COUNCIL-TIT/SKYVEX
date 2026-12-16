import type { Metadata, Viewport } from "next";
import { CoreTeamExperience } from "@/components/CoreTeamExperience";
import { SiteFooter } from "@/components/SiteFooter";
import { SubpageHeader } from "@/components/SubpageHeader";
import "@/styles/core-team.css";
import "@/styles/people.css";

const CORE_TEAM_NAV = [
  { href: "/#about", label: "About" },
  { href: "/judges-and-mentors", label: "Judges & Mentors" },
  { href: "/#themes", label: "Tracks" },
  { href: "/guidelines", label: "Rules" },
  { href: "/partners", label: "Partners" },
  { href: "/faq", label: "FAQ" },
] as const;

export const metadata: Metadata = {
  title: "Core Team — SKYVEX '26",
  description:
    "Meet the student organizers behind SKYVEX '26 at Technocrats Institute of Technology, Bhopal.",
};

export const viewport: Viewport = {
  themeColor: "#05060F",
};

export default function CoreTeamPage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <SubpageHeader
        headerClassName="site-header team-header"
        navLabel="Core team navigation"
        links={CORE_TEAM_NAV}
      />

      <CoreTeamExperience />

      <SiteFooter brandHref="/#top" />
    </>
  );
}
