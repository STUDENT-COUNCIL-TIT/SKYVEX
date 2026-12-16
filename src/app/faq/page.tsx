import type { Metadata, Viewport } from "next";
import { OpenChannelSection } from "@/components/OpenChannelSection";
import { SiteFooter } from "@/components/SiteFooter";
import { SubpageHeader } from "@/components/SubpageHeader";
import "@/styles/faq.css";
import "@/styles/people.css";

const FAQ_NAV = [
  { href: "/#about", label: "About" },
  { href: "/#themes", label: "Tracks" },
  { href: "/#timeline", label: "Timeline" },
  { href: "/guidelines", label: "Rules & Eligibility" },
  { href: "/partners", label: "Partners" },
  { href: "/core-team", label: "Core Team" },
] as const;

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

      <SubpageHeader navLabel="FAQ navigation" links={FAQ_NAV} />

      <main id="main" tabIndex={-1}>
        <OpenChannelSection />
      </main>

      <SiteFooter brandHref="/#top" />
    </>
  );
}
