"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { VenueCarousel } from "@/components/VenueCarousel";
import { DecryptedText } from "@/components/crew/DecryptedText";
import { SplitDisplayLines } from "@/components/crew/SplitDisplayLines";
import { TiltedHoloCard } from "@/components/crew/TiltedHoloCard";
import { SKYVEX_DATA } from "@/data/event";
import { useScrollMarquee } from "@/lib/useScrollMarquee";
import { onIntroReady, prefersReducedMotion } from "@/lib/viewportSignals";

const VENUE_HEADLINE_LINES = [
  { text: "Meet at TIT." },
  { text: "Bhopal.", accentWord: "Bhopal." },
] as const;

const VENUE_FACILITIES = [
  {
    code: "01 / WORKSPACE",
    title: "At the venue",
    desc: "Wi-Fi and power at team tables, meals, tea and coffee, midnight snacks, participant kits, and badges.",
    accent: "#2f7bff",
  },
  {
    code: "02 / CARE & SAFETY",
    title: "Rest & safety",
    desc: "Designated rest areas, separate supervised rest area for women, female coordinators, security staff, CCTV, first-aid desk, and a doctor on call. On-site helpline and confidential complaint handling.",
    accent: "#ff8a3d",
  },
  {
    code: "03 / HOSPITALITY",
    title: "Outstation stay",
    desc: "Accommodation details will be shared with shortlisted teams.",
    accent: "#5b3cff",
  },
  {
    code: "04 / PACKING LIST",
    title: "What to bring",
    desc: "Laptop and charger, extension board, college ID, government photo ID, warm clothes and blanket, toiletries, water bottle, and personal medicines.",
    accent: "#2f7bff",
  },
] as const;

const VENUE_MARQUEE_ITEMS = [
  "10 / LANDING SITE",
  "TECHNOCRATS INSTITUTE OF TECHNOLOGY, BHOPAL",
  "24-HOUR POWER & WI-FI",
  "SEPARATE SUPERVISED REST AREA FOR WOMEN",
  "FIRST-AID & DOCTOR ON CALL",
  "MEALS & MIDNIGHT SNACKS INCLUDED",
] as const;

const TIT_ADDRESS =
  "Anand Nagar, P.B. No. 24, Post Piplani, Opp. Hathaikheda Dam, BHEL, Bhopal, Madhya Pradesh — 462021";

const TIT_DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=Technocrats+Institute+of+Technology,+Anand+Nagar,+Bhopal,+Madhya+Pradesh+462021";

const TIT_MAPS_SEARCH_URL =
  "https://www.google.com/maps/search/?api=1&query=Technocrats+Institute+of+Technology,+Anand+Nagar,+Bhopal,+Madhya+Pradesh+462021";

const TIT_MAPS_EMBED_URL =
  "https://www.google.com/maps?q=Technocrats+Institute+of+Technology,+Anand+Nagar,+Bhopal,+Madhya+Pradesh+462021&z=16&output=embed";

export function LandingSiteSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);

  useScrollMarquee(sectionRef, marqueeTrackRef, 30);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (prefersReducedMotion()) {
      section
        .querySelector(".crew-word-wrap--accent")
        ?.classList.add("is-lit");
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    let ctx: gsap.Context | null = null;
    const cancelIntro = onIntroReady(() => {
      ctx = gsap.context(() => {
        const headline = section.querySelector<HTMLElement>(".venue-headline");
        if (headline) {
          gsap.from(headline.querySelectorAll(".crew-char"), {
            yPercent: 112,
            opacity: 0,
            duration: 0.56,
            stagger: 0.048,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: headline,
              start: "top 88%",
              once: true,
              refreshPriority: -9,
              onEnter: () => {
                headline
                  .querySelector(".crew-word-wrap--accent")
                  ?.classList.add("is-lit");
              },
            },
          });
        }

        gsap.from(".venue-facility-slot", {
          y: 26,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".facility-grid",
            start: "top 86%",
            once: true,
            refreshPriority: -9,
          },
        });

        gsap.from(".venue-coordinators-holo", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".venue-coordinators-holo",
            start: "top 90%",
            once: true,
            refreshPriority: -9,
          },
        });
      }, section);
    });

    return () => {
      cancelIntro();
      ctx?.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="venue"
      className="band-paper venue-landing-section"
      aria-labelledby="venue-section-title"
    >
      <div className="venue-blueprint-grid" aria-hidden="true" />

      <div className="section-container venue-section-container">
        <div className="venue-topbar">
          <div className="mission-chapter mission-chapter--light">
            <span className="beacon-dot" aria-hidden="true" />
            <p>10 &nbsp; / &nbsp; LANDING SITE</p>
          </div>

          <div className="venue-status-pill">
            <span className="venue-status-dot" aria-hidden="true" />
            <DecryptedText
              text="LOCATION // ANAND NAGAR, BHOPAL 462021"
              speedMs={24}
            />
          </div>
        </div>

        <div className="venue-heading-stack">
          <p className="section-kicker venue-kicker">
            <DecryptedText text="08   /   VENUE" speedMs={28} />
          </p>
          <h2
            id="venue-section-title"
            className="display-h2 display-h2--dark venue-headline"
            aria-label="Meet at TIT. Bhopal."
          >
            <SplitDisplayLines lines={VENUE_HEADLINE_LINES} />
          </h2>
        </div>

        <div className="venue-showcase-grid">
          <VenueCarousel />

          <TiltedHoloCard
            accent="#2f7bff"
            maxTilt={4}
            className="venue-location-card"
          >
            <div className="venue-location-header">
              <span className="facility-code" style={{ color: "#2f7bff" }}>
                OFFICIAL CAMPUS COORDINATES
              </span>
              <h3>{SKYVEX_DATA.venue}</h3>
              <p className="venue-address">{TIT_ADDRESS}</p>
              <p className="venue-organizer">
                Organizing body: <b>{SKYVEX_DATA.organizer}</b>
              </p>
            </div>

            <div className="venue-real-map-frame">
              <iframe
                src={TIT_MAPS_EMBED_URL}
                title="Technocrats Institute of Technology, Anand Nagar, Bhopal — Campus Location"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>

            <div className="venue-location-actions">
              <a
                className="btn-primary venue-directions-btn"
                href={TIT_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                data-magnetic="true"
              >
                Get Directions <span aria-hidden="true">&#8599;</span>
              </a>
              <a
                className="venue-map-secondary"
                href={TIT_MAPS_SEARCH_URL}
                target="_blank"
                rel="noopener noreferrer"
                data-magnetic="true"
              >
                Open in Google Maps <span aria-hidden="true">&#8599;</span>
              </a>
            </div>
          </TiltedHoloCard>
        </div>

        <div className="facility-grid venue-facilities-four">
          {VENUE_FACILITIES.map((item) => (
            <div key={item.title} className="venue-facility-slot">
              <TiltedHoloCard
                accent={item.accent}
                maxTilt={6}
                className="facility-card facility-card--light"
              >
                <span
                  className="facility-code"
                  style={{ color: item.accent }}
                >
                  {item.code}
                </span>
                <h4>{item.title}</h4>
                <p>{item.desc}</p>
              </TiltedHoloCard>
            </div>
          ))}
        </div>

        <div className="coordinators-bar venue-coordinators-holo">
          <p>CORE TEAM</p>
          <strong>Alok Raj</strong>
          <span>B.Tech CSE, V Semester</span>
          <div className="venue-coord-links">
            <a href={`mailto:${SKYVEX_DATA.contactEmail}`}>
              {SKYVEX_DATA.contactEmail}
            </a>
            <Link
              className="venue-core-team-pill"
              href="/core-team"
              data-magnetic="true"
            >
              Meet Core Team &#8599;
            </Link>
          </div>
        </div>

        <div
          className="venue-telemetry-marquee"
          aria-label="Campus facilities summary"
        >
          <div ref={marqueeTrackRef} className="venue-telemetry-track">
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                className="venue-telemetry-group"
                aria-hidden={dupIdx === 1}
              >
                {VENUE_MARQUEE_ITEMS.map((token, idx) => (
                  <span
                    key={`${dupIdx}-${idx}`}
                    className="venue-marquee-token"
                  >
                    <span>{token}</span>
                    <span className="venue-marquee-sep" aria-hidden="true">
                      &#10022;
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
