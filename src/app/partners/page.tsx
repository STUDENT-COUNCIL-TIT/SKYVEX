import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { PartnersDirectoryExperience } from "@/components/PartnersDirectoryExperience";
import { RegistrationButton } from "@/components/RegistrationButton";
import { SiteFooter } from "@/components/SiteFooter";
import "@/styles/partners.css";
import "@/styles/people.css";

export const metadata: Metadata = {
  title: "Partners & Sponsors — SKYVEX '26",
  description:
    "Meet the organizations supporting SKYVEX '26, the national student startup hackathon in Bhopal.",
};

export const viewport: Viewport = {
  themeColor: "#05060F",
};

export default function PartnersPage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="site-header partners-header">
        <div className="site-header-inner">
          <div className="brand-divider-wrap">
            <BrandLogo href="/" />
            <span className="header-vertical-rule" aria-hidden="true" />
          </div>

          <nav className="main-nav" aria-label="Partners navigation">
            <Link href="/#about">About</Link>
            <Link href="/judges-and-mentors">Judges &amp; Mentors</Link>
            <Link href="/#themes">Tracks</Link>
            <Link href="/guidelines">Rules</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/core-team">Core Team</Link>
          </nav>

          <div className="header-actions" data-registration-slot>
            <Link
              className="people-back-link"
              href="/#partners-showcase"
              data-magnetic="true"
            >
              &#8592; Event
            </Link>
            <RegistrationButton label={"REGISTER NOW \u2197"} />
          </div>
        </div>
      </header>

      <PartnersDirectoryExperience />

      <SiteFooter brandHref="/#top" />
    </>
  );
}
