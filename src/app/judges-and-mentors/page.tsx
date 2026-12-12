import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { JudgesMentorsExperience } from "@/components/JudgesMentorsExperience";
import { RegistrationButton } from "@/components/RegistrationButton";
import { SiteFooter } from "@/components/SiteFooter";
import "@/styles/people.css";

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

      <header className="site-header people-directory-header">
        <div className="site-header-inner">
          <div className="brand-divider-wrap">
            <BrandLogo href="/" />
            <span className="header-vertical-rule" aria-hidden="true" />
          </div>

          <nav className="main-nav" aria-label="Crew manifest navigation">
            <Link href="/#about">About</Link>
            <Link href="/#themes">Tracks</Link>
            <a href="#judges-panel">Judges</a>
            <a href="#mentors-panel">Mentors</a>
            <a href="#evaluation-matrix">Evaluation</a>
            <Link href="/core-team">Core Team</Link>
            <Link href="/partners">Partners</Link>
          </nav>

          <div className="header-actions" data-registration-slot>
            <Link
              className="people-back-link"
              href="/#judges-and-mentors"
              data-magnetic="true"
            >
              &#8592; Event
            </Link>
            <RegistrationButton label={"REGISTER NOW \u2197"} />
          </div>
        </div>
      </header>

      <JudgesMentorsExperience />

      <SiteFooter brandHref="/#top" />
    </>
  );
}
