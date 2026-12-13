import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { OpenChannelSection } from "@/components/OpenChannelSection";
import { RegistrationButton } from "@/components/RegistrationButton";
import { SiteFooter } from "@/components/SiteFooter";
import "@/styles/faq.css";
import "@/styles/people.css";

export const metadata: Metadata = {
  title: "FAQ — SKYVEX '26",
  description:
    "Frequently asked questions about eligibility, team size, submissions, campus schedule, and rules for SKYVEX '26 at TIT Bhopal.",
};

export const viewport: Viewport = {
  themeColor: "#05060F",
};

export default function FaqPage() {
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

          <nav className="main-nav" aria-label="FAQ navigation">
            <Link href="/#about">About</Link>
            <Link href="/#themes">Tracks</Link>
            <Link href="/#timeline">Timeline</Link>
            <Link href="/guidelines">Rules &amp; Eligibility</Link>
            <Link href="/partners">Partners</Link>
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

      <main id="main" tabIndex={-1}>
        <OpenChannelSection />
      </main>

      <SiteFooter brandHref="/#top" />
    </>
  );
}
