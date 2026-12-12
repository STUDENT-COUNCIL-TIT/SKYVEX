import { AboutMissionSequence } from "@/components/AboutMissionSequence";
import { CrewManifestSection } from "@/components/CrewManifestSection";
import { FinalCallSection } from "@/components/FinalCallSection";
import { FlightProtocolSection } from "@/components/FlightProtocolSection";
import { FlightStagesSection } from "@/components/FlightStagesSection";
import { HeroStage } from "@/components/HeroStage";
import { LandingSiteSection } from "@/components/LandingSiteSection";
import { LaunchWindowSection } from "@/components/LaunchWindowSection";
import { LunarPayloadSection } from "@/components/LunarPayloadSection";
import { MissionControlSection } from "@/components/MissionControlSection";
import { OpenChannelSection } from "@/components/OpenChannelSection";
import { OpeningIntro } from "@/components/OpeningIntro";
import { OrbitalTracksSection } from "@/components/OrbitalTracksSection";
import { PartnerShowcase } from "@/components/PartnerShowcase";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SKYVEX_DATA } from "@/data/event";
import { SKYVEX_PARTNERS } from "@/data/partners";
import "@/styles/faq.css";
import "@/styles/final-call.css";
import "@/styles/flight.css";
import "@/styles/launch.css";
import "@/styles/partners.css";
import "@/styles/people.css";
import "@/styles/prizes.css";
import "@/styles/protocol.css";
import "@/styles/schedule.css";
import "@/styles/tracks.css";
import "@/styles/venue.css";

export default function HomePage() {
  const prizePartner = SKYVEX_PARTNERS.find(
    (partner) => partner.id === "coding-thinker"
  );
  const prizePartnerName =
    prizePartner?.name ?? SKYVEX_DATA.officialPrizePartner;

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <OpeningIntro />
      <SiteHeader />

      <main id="main" tabIndex={-1}>
        {/* Hero */}
        <HeroStage prizePartnerName={prizePartnerName} />

        {/* Event at a glance */}
        <section
          id="figures-bar"
          className="figures-bar"
          aria-label="Event figures"
        >
          <div className="figures-inner">
            <div className="figure-item">
              <strong>24 hours</strong>
              <span>Offline hackathon</span>
            </div>
            <div className="figure-item">
              <strong>3–4</strong>
              <span>Members per team</span>
            </div>
            <div className="figure-item">
              <strong>5</strong>
              <span>Innovation tracks</span>
            </div>
            <div className="figure-item">
              <strong>Free</strong>
              <span>Online elimination</span>
            </div>
            <div className="figure-item figure-item--amber">
              <strong>₹1 lakh</strong>
              <span>Total prize pool</span>
            </div>
          </div>
        </section>

        {/* 01 / About */}
        <AboutMissionSequence />

        {/* 02 / Crew Manifest — Judges & Mentors */}
        <CrewManifestSection />

        {/* 03 / Orbital Tracks */}
        <OrbitalTracksSection />

        {/* 04 / Launch Window — Timeline */}
        <LaunchWindowSection />

        {/* 05 / Flight Stages — Rounds */}
        <FlightStagesSection />

        {/* 06 / Mission Control — Schedule & Sessions */}
        <MissionControlSection />

        {/* 07 / Flight Protocol — Judging, Rules & Eligibility */}
        <FlightProtocolSection />

        {/* 08 / Lunar Payload — Prizes */}
        <LunarPayloadSection prizePartnerName={prizePartnerName} />

        {/* 09 / Ground Control — Partners */}
        <PartnerShowcase />

        {/* 10 / Landing Site — Venue (Light Section) */}
        <LandingSiteSection />

        {/* 11 / Open Channel — FAQ (White Section) */}
        <OpenChannelSection />

        {/* Final Call */}
        <FinalCallSection />
      </main>

      <SiteFooter brandHref="#top" />
    </>
  );
}
