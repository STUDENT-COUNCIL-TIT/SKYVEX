import type { Metadata, Viewport } from "next";
import { PartnersDirectoryExperience } from "@/components/PartnersDirectoryExperience";
import { SiteFooter } from "@/components/SiteFooter";
import { SubpageHeader } from "@/components/SubpageHeader";
import "@/styles/partners.css";
import "@/styles/people.css";

const PARTNERS_NAV = [
  { href: "/#about", label: "About" },
  { href: "/judges-and-mentors", label: "Judges & Mentors" },
  { href: "/#themes", label: "Tracks" },
  { href: "/guidelines", label: "Rules" },
  { href: "/faq", label: "FAQ" },
  { href: "/core-team", label: "Core Team" },
] as const;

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

      <SubpageHeader
        headerClassName="site-header partners-header"
        navLabel="Partners navigation"
        links={PARTNERS_NAV}
        backHref="/#partners-showcase"
      />

      <PartnersDirectoryExperience />

      <SiteFooter brandHref="/#top" />
    </>
  );
}
