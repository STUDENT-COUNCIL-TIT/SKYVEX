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

export function LandingSiteSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      section
        .querySelector(".crew-word-wrap--accent")
        ?.classList.add("is-lit");
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const headline = section.querySelector<HTMLElement>(".venue-headline");
      if (headline) {
        gsap.from(headline.querySelectorAll(".crew-char"), {
          yPercent: 112,
          opacity: 0,
          duration: 0.62,
          stagger: 0.016,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: headline,
            start: "top 88%",
            once: true,
            refreshPriority: -9,
            invalidateOnRefresh: true,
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
          invalidateOnRefresh: true,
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
          invalidateOnRefresh: true,
        },
      });

      const marqueeEl = marqueeTrackRef.current;
      if (marqueeEl) {
        const marqueeTween = gsap.to(marqueeEl, {
          xPercent: -50,
          duration: 30,
          ease: "none",
          repeat: -1,
        });

        ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          refreshPriority: -9,
          onUpdate: (self) => {
            const vel = Math.abs(self.getVelocity());
            const boost = Math.min(3.4, 1 + vel / 750);
            gsap.to(marqueeTween, {
              timeScale: boost,
              duration: 0.35,
              overwrite: true,
            });
          },
          onLeave: () => marqueeTween.pause(),
          onLeaveBack: () => marqueeTween.pause(),
          onEnter: () => marqueeTween.resume(),
          onEnterBack: () => marqueeTween.resume(),
        });
      }
    }, section);

    return () => {
      ctx.revert();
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
              text="COORDINATES // 23.2599° N · 77.4126° E"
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

        <div className="venue-split">
          <VenueCarousel />

          <div className="venue-right">
            <h3>{SKYVEX_DATA.venue}</h3>
            <p className="venue-organizer">
              Organizing body: <b>{SKYVEX_DATA.organizer}</b>
            </p>

            <div className="facility-grid">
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
          </div>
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
