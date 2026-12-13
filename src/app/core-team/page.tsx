import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { CoreTeamExperience } from "@/components/CoreTeamExperience";
import { RegistrationButton } from "@/components/RegistrationButton";
import { SiteFooter } from "@/components/SiteFooter";
import "@/styles/core-team.css";
import "@/styles/people.css";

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

      <header className="site-header team-header">
        <div className="site-header-inner">
          <div className="brand-divider-wrap">
            <BrandLogo href="/" />
            <span className="header-vertical-rule" aria-hidden="true" />
          </div>

          <nav className="main-nav" aria-label="Core team navigation">
            <Link href="/#about">About</Link>
            <Link href="/judges-and-mentors">Judges &amp; Mentors</Link>
            <Link href="/#themes">Tracks</Link>
            <Link href="/guidelines">Rules</Link>
            <Link href="/partners">Partners</Link>
            <Link href="/faq">FAQ</Link>
          </nav>

          <div className="header-actions" data-registration-slot>
            <Link className="people-back-link" href="/" data-magnetic="true">
              &#8592; Event
            </Link>
            <RegistrationButton label={"REGISTER NOW \u2197"} />
          </div>
        </div>
      </header>

      <CoreTeamExperience />

      <SiteFooter brandHref="/#top" />
    </>
  );
}
