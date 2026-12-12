"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { ScheduleTabs, type ScheduleTabId } from "@/components/ScheduleTabs";
import { SessionsAccordion } from "@/components/SessionsAccordion";
import { SpaceStarfield } from "@/components/SpaceStarfield";
import { DecryptedText } from "@/components/crew/DecryptedText";
import { SplitDisplayLines } from "@/components/crew/SplitDisplayLines";
import { MissionControlRadarCanvas } from "@/components/schedule/MissionControlRadarCanvas";

const SCHEDULE_HEADLINE_LINES = [
  { text: "On-campus" },
  { text: "schedule.", accentWord: "schedule." },
] as const;

const SCHEDULE_MARQUEE_ITEMS = [
  "06 / MISSION CONTROL",
  "ARRIVAL & CHECK-IN",
  "24-HOUR BUILD SPRINT",
  "SHIPPING CLINIC & TWO MENTOR ROUNDS",
  "PUBLIC DEPLOYMENT · 6:00 AM",
  "CODE FREEZE · 10:30 AM",
  "EXPO & TOP-10 PITCHES",
] as const;

export function MissionControlSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const [activePhase, setActivePhase] = useState<ScheduleTabId>("build");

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
      const headline = section.querySelector<HTMLElement>(".schedule-headline");
      if (headline) {
        gsap.from(headline.querySelectorAll(".crew-char"), {
          yPercent: 112,
          opacity: 0,
          duration: 0.62,
          stagger: 0.015,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: headline,
            start: "top 88%",
            once: true,
            refreshPriority: -5,
            invalidateOnRefresh: true,
            onEnter: () => {
              headline
                .querySelector(".crew-word-wrap--accent")
                ?.classList.add("is-lit");
            },
          },
        });
      }

      gsap.from(".schedule-reveal-item", {
        y: 26,
        opacity: 0,
        duration: 0.68,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: section,
          start: "top 82%",
          once: true,
          refreshPriority: -5,
          invalidateOnRefresh: true,
        },
      });

      gsap.from(".session-holo-row", {
        y: 22,
        opacity: 0,
        duration: 0.58,
        stagger: 0.07,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".sessions-holo-list",
          start: "top 86%",
          once: true,
          refreshPriority: -5,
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
          refreshPriority: -5,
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
      id="schedule"
      className="band-surface schedule-mission-section"
      aria-labelledby="schedule-section-title"
    >
      <SpaceStarfield className="schedule-starfield" />
      <div className="schedule-blueprint-grid" aria-hidden="true" />

      <div className="section-container schedule-section-container">
        <div className="schedule-topbar">
          <div className="mission-chapter">
            <span className="beacon-dot" aria-hidden="true" />
            <p>06 &nbsp; / &nbsp; MISSION CONTROL</p>
          </div>

          <div className="schedule-status-pill">
            <span className="schedule-status-pulse" aria-hidden="true" />
            <DecryptedText
              text="PROGRAMME // ROUND 2 TIMINGS TBA"
              speedMs={24}
            />
          </div>
        </div>

        <div className="schedule-split schedule-hero-split">
          <div className="schedule-heading-col">
            <p className="section-kicker schedule-reveal-item">
              <DecryptedText text="05   /   EVENT PROGRAMME" speedMs={28} />
            </p>
            <h2
              id="schedule-section-title"
              className="display-h2 schedule-headline"
              aria-label="On-campus schedule."
            >
              <SplitDisplayLines lines={SCHEDULE_HEADLINE_LINES} />
            </h2>
            <p className="section-intro-copy schedule-reveal-item">
              Round 2 dates and detailed timings will be announced.
            </p>

            {/* Live Three.js Radar Telemetry Stage */}
            <div className="schedule-radar-card schedule-reveal-item">
              <div className="schedule-radar-hud" aria-hidden="true">
                <span>FLIGHT RADAR</span>
                <DecryptedText
                  text={
                    activePhase === "arrival"
                      ? "TRACKING // DAY 00"
                      : activePhase === "build"
                        ? "TRACKING // 24H BUILD"
                        : "TRACKING // DEMO FINALE"
                  }
                  triggerKey={activePhase}
                  speedMs={18}
                />
              </div>
              <MissionControlRadarCanvas activePhase={activePhase} />
            </div>
          </div>

          <div className="schedule-tabs-col schedule-reveal-item">
            <ScheduleTabs
              activeTab={activePhase}
              onTabChange={setActivePhase}
            />
          </div>
        </div>

        <SessionsAccordion />

        <p className="timeline-footnote">
          Speaker, mentor, and judge names will be announced after confirmation.
        </p>

        <div
          className="schedule-telemetry-marquee"
          aria-label="Event programme overview"
        >
          <div ref={marqueeTrackRef} className="schedule-telemetry-track">
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                className="schedule-telemetry-group"
                aria-hidden={dupIdx === 1}
              >
                {SCHEDULE_MARQUEE_ITEMS.map((token, idx) => (
                  <span
                    key={`${dupIdx}-${idx}`}
                    className="schedule-marquee-token"
                  >
                    <span>{token}</span>
                    <span className="schedule-marquee-sep" aria-hidden="true">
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
