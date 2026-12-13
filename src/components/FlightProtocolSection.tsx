"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { RegistrationButton } from "@/components/RegistrationButton";
import { SpaceStarfield } from "@/components/SpaceStarfield";
import { DecryptedText } from "@/components/crew/DecryptedText";
import { SplitDisplayLines } from "@/components/crew/SplitDisplayLines";
import { TiltedHoloCard } from "@/components/crew/TiltedHoloCard";
import { CREW_JUDGING_CRITERIA } from "@/data/crewManifest";
import { PROTOCOL_MARQUEE_ITEMS } from "@/data/guidelines";
import { useScrollMarquee } from "@/lib/useScrollMarquee";
import { onIntroReady, prefersReducedMotion } from "@/lib/viewportSignals";

const PROTOCOL_HEADLINE_LINES = [
  { text: "Evaluation" },
  { text: "& guidelines.", accentWord: "guidelines." },
] as const;

export function FlightProtocolSection() {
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
        const headline = section.querySelector<HTMLElement>(".protocol-headline");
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
              refreshPriority: -6,
              onEnter: () => {
                headline
                  .querySelector(".crew-word-wrap--accent")
                  ?.classList.add("is-lit");
              },
            },
          });
        }

        gsap.from(".protocol-criteria-slot", {
          y: 26,
          opacity: 0,
          duration: 0.62,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".protocol-criteria-grid",
            start: "top 86%",
            once: true,
            refreshPriority: -6,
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
      id="guidelines"
      className="band-midnight protocol-section"
      aria-labelledby="protocol-title"
    >
      <SpaceStarfield className="protocol-starfield" />
      <div className="protocol-blueprint-grid" aria-hidden="true" />

      <div className="section-container protocol-section-container">
        <div className="protocol-topbar">
          <div className="mission-chapter">
            <span className="beacon-dot" aria-hidden="true" />
            <p>07 &nbsp; / &nbsp; FLIGHT PROTOCOL</p>
          </div>

          <div className="protocol-status-pill">
            <span className="protocol-status-pulse" aria-hidden="true" />
            <DecryptedText text="PROTOCOL // MISSION HANDBOOK" speedMs={24} />
          </div>
        </div>

        <div className="protocol-heading-stack">
          <p className="section-kicker">
            <DecryptedText text="06   /   EVALUATION & RULES" speedMs={28} />
          </p>
          <h2
            id="protocol-title"
            className="display-h2 protocol-headline"
            aria-label="Evaluation and guidelines."
          >
            <SplitDisplayLines lines={PROTOCOL_HEADLINE_LINES} />
          </h2>
        </div>

        {/* 6 Judging Criteria Holo Cards */}
        <div className="criteria-section-wrap">
          <div className="criteria-grid protocol-criteria-grid">
            {CREW_JUDGING_CRITERIA.map((criterion, idx) => (
              <div key={criterion.code} className="protocol-criteria-slot">
                <TiltedHoloCard
                  accent={idx % 2 === 0 ? "#2f7bff" : "#ff8a3d"}
                  maxTilt={6}
                  className="protocol-criteria-card"
                >
                  <span className="protocol-criteria-num">
                    {criterion.code} / CRITERION
                  </span>
                  <strong>{criterion.label}</strong>
                  <p>{criterion.detail}</p>
                </TiltedHoloCard>
              </div>
            ))}
          </div>
          <p className="timeline-footnote">
            Organizers share scoring weights with shortlisted teams before Round
            2. Judges&rsquo; decisions are final.
          </p>
        </div>

        {/* Clean Portal Card to Full Rules, Eligibility, Recognitions & FAQ */}
        <TiltedHoloCard
          accent="#ff8a3d"
          maxTilt={4}
          className="protocol-handbook-portal"
        >
          <div className="protocol-portal-copy">
            <span className="protocol-vault-badge">
              RULES · ELIGIBILITY · FAQ
            </span>
            <h3>Need the full rulebook, fee matrix, or FAQs?</h3>
            <p>
              All competition rules, Round 2 eligibility &amp; fees, 5-step
              entry pathway, special recognitions, and frequently asked
              questions live on dedicated mission handbook pages to keep your
              flight briefing focused.
            </p>
          </div>
          <div className="protocol-portal-actions">
            <Link
              className="btn-primary"
              href="/guidelines"
              data-magnetic="true"
            >
              Rules &amp; Eligibility &#8599;
            </Link>
            <Link className="btn-secondary" href="/faq" data-magnetic="true">
              Read FAQs &#8599;
            </Link>
            <RegistrationButton
              label={"REGISTER TEAM \u2197"}
              className="btn-secondary"
            />
          </div>
        </TiltedHoloCard>

        {/* Velocity Telemetry Marquee */}
        <div
          className="protocol-telemetry-marquee"
          aria-label="Protocol highlights"
        >
          <div ref={marqueeTrackRef} className="protocol-telemetry-track">
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                className="protocol-telemetry-group"
                aria-hidden={dupIdx === 1}
              >
                {PROTOCOL_MARQUEE_ITEMS.map((token, idx) => (
                  <span
                    key={`${dupIdx}-${idx}`}
                    className="protocol-marquee-token"
                  >
                    <span>{token}</span>
                    <span className="protocol-marquee-sep" aria-hidden="true">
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
