import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { GuidelinesExperience } from "@/components/GuidelinesExperience";
import { RegistrationButton } from "@/components/RegistrationButton";
import { SiteFooter } from "@/components/SiteFooter";
import "@/styles/people.css";
import "@/styles/protocol.css";
import "@/styles/tracks.css";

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

      <header className="site-header">
        <div className="site-header-inner">
          <div className="brand-divider-wrap">
            <BrandLogo href="/" />
            <span className="header-vertical-rule" aria-hidden="true" />
          </div>

          <nav className="main-nav" aria-label="Guidelines navigation">
            <a href="#rules">Rules</a>
            <a href="#eligibility">Eligibility</a>
            <a href="#entry-pathway">Entry Pathway</a>
            <a href="#recognitions">Awards</a>
            <Link href="/faq">FAQ</Link>
            <Link href="/core-team">Core Team</Link>
          </nav>

          <div className="header-actions" data-registration-slot>
            <Link className="people-back-link" href="/" data-magnetic="true">
              &#8592; Event
            </Link>
            <RegistrationButton label={"REGISTER NOW \u2197"} />
          </div>
        </div>
      </header>

      <GuidelinesExperience />

      <SiteFooter brandHref="/#top" />
    </>
  );
}
