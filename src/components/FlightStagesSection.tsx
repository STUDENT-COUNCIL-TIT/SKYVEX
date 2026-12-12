"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useRef, useState } from "react";
import { RegistrationButton } from "@/components/RegistrationButton";
import { SpaceStarfield } from "@/components/SpaceStarfield";
import { DecryptedText } from "@/components/crew/DecryptedText";
import { useLiquidVisorFilter } from "@/components/crew/LiquidVisorFilter";
import { SplitDisplayLines } from "@/components/crew/SplitDisplayLines";
import { TiltedHoloCard } from "@/components/crew/TiltedHoloCard";
import { FlightStagesCanvas } from "@/components/flight/FlightStagesCanvas";
import {
  FLIGHT_MARQUEE_ITEMS,
  FLIGHT_STAGE_BRIEFS,
  ROUND2_PAYLOAD_ITEMS,
  type FlightStageFocus,
} from "@/data/flightStages";

const FLIGHT_HEADLINE_LINES = [
  { text: "Two rounds." },
  { text: "One launch.", accentWord: "launch." },
] as const;

const FOCUS_ORDER: readonly FlightStageFocus[] = ["round1", "round2", "payload"];

export function FlightStagesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);

  const [activeFocus, setActiveFocus] = useState<FlightStageFocus>("round1");
  const { filterId, FilterSvg, triggerWave } = useLiquidVisorFilter(
    "skyvex-flight-ripple"
  );

  const activeBrief = FLIGHT_STAGE_BRIEFS[activeFocus];

  const handleSelectFocus = useCallback(
    (focus: FlightStageFocus) => {
      setActiveFocus(focus);
      triggerWave(true);
    },
    [triggerWave]
  );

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
      const headline = section.querySelector<HTMLElement>(".flight-headline");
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
            refreshPriority: -4,
            invalidateOnRefresh: true,
            onEnter: () => {
              headline
                .querySelector(".crew-word-wrap--accent")
                ?.classList.add("is-lit");
            },
          },
        });
      }

      gsap.from(".flight-reveal-item", {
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
          refreshPriority: -4,
          invalidateOnRefresh: true,
        },
      });

      gsap.from(".flight-capsule-slot", {
        y: 30,
        opacity: 0,
        duration: 0.68,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".flight-round-grid",
          start: "top 86%",
          once: true,
          refreshPriority: -4,
          invalidateOnRefresh: true,
        },
      });

      gsap.from(".flight-payload-slot", {
        y: 24,
        opacity: 0,
        duration: 0.62,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".flight-submission-deck",
          start: "top 86%",
          once: true,
          refreshPriority: -4,
          invalidateOnRefresh: true,
        },
      });

      const marqueeEl = marqueeTrackRef.current;
      if (marqueeEl) {
        const marqueeTween = gsap.to(marqueeEl, {
          xPercent: -50,
          duration: 28,
          ease: "none",
          repeat: -1,
        });

        ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          refreshPriority: -4,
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
      id="rounds"
      className="band-midnight flight-stages-section"
      aria-labelledby="flight-stages-title"
    >
      {FilterSvg}

      <SpaceStarfield className="flight-starfield" />
      <div className="flight-blueprint-grid" aria-hidden="true" />

      <div className="section-container flight-section-container">
        {/* Chapter Topbar */}
        <div className="flight-topbar">
          <div className="mission-chapter">
            <span className="beacon-dot" aria-hidden="true" />
            <p>05 &nbsp; / &nbsp; FLIGHT STAGES</p>
          </div>

          <div className="flight-status-pill">
            <span className="flight-status-pulse" aria-hidden="true" />
            <DecryptedText
              text="TWO-STAGE LAUNCH // TOP-10 FINALE"
              speedMs={24}
            />
          </div>
        </div>

        {/* Hero Stage Separation Observatory */}
        <div className="flight-hero-grid">
          <div className="flight-copy-col">
            <p className="section-kicker flight-reveal-item">
              <DecryptedText text="04   /   COMPETITION ROUNDS" speedMs={28} />
            </p>

            <h2
              id="flight-stages-title"
              className="display-h2 flight-headline"
              aria-label="Two rounds. One launch."
            >
              <SplitDisplayLines lines={FLIGHT_HEADLINE_LINES} />
            </h2>

            <div className="flight-telemetry-bar flight-reveal-item">
              <span>// STAGE SEPARATION SEQUENCE //</span>
              <span className="flight-telemetry-code">
                <DecryptedText
                  text={activeBrief.code}
                  triggerKey={activeBrief.id}
                  speedMs={18}
                />
              </span>
            </div>

            <div className="flight-mode-switcher flight-reveal-item">
              <LayoutGroup id="flight-stage-tabs">
                <div
                  className="crew-mode-tablist"
                  role="tablist"
                  aria-label="Competition stage briefing"
                >
                  {FOCUS_ORDER.map((id) => {
                    const brief = FLIGHT_STAGE_BRIEFS[id];
                    const selected = activeFocus === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        aria-controls={`flight-brief-panel-${id}`}
                        className={`crew-mode-tab${selected ? " is-selected" : ""}`}
                        onClick={() => handleSelectFocus(id)}
                        data-magnetic="true"
                      >
                        {selected ? (
                          <motion.span
                            layoutId="flightStagePill"
                            className="crew-mode-pill"
                            style={{ backgroundColor: brief.accent }}
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 32,
                            }}
                          />
                        ) : null}
                        <span className="crew-mode-tab-label">
                          {brief.tabLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeBrief.id}
                  id={`flight-brief-panel-${activeBrief.id}`}
                  role="tabpanel"
                  className="flight-brief-card"
                  initial={{ opacity: 0, y: 10, clipPath: "inset(0 8% 0 0)" }}
                  animate={{ opacity: 1, y: 0, clipPath: "inset(0 0% 0 0)" }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flight-brief-head">
                    <span
                      className="flight-brief-badge"
                      style={{
                        borderColor: `${activeBrief.accent}66`,
                        color: activeBrief.accent,
                        backgroundColor: `${activeBrief.accent}18`,
                      }}
                    >
                      {activeBrief.statusTag}
                    </span>
                    <span className="flight-brief-metric">
                      {activeBrief.metric}
                    </span>
                  </div>
                  <h3>{activeBrief.title}</h3>
                  <p>{activeBrief.summary}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="flight-stage-col flight-reveal-item">
            <div className="flight-stage-frame">
              <div className="flight-stage-hud-top" aria-hidden="true">
                <span>TWO-STAGE SEPARATION // 3D RIG</span>
                <DecryptedText
                  text={activeBrief.coordinates}
                  triggerKey={activeBrief.id}
                  speedMs={18}
                />
              </div>

              <FlightStagesCanvas
                activeFocus={activeFocus}
                accentColor={activeBrief.accent}
                secondaryColor={activeBrief.secondary}
              />

              <div className="flight-stage-hud-bottom">
                <div
                  className="flight-hud-chips"
                  role="group"
                  aria-label="Inspect stage in 3D"
                >
                  {FOCUS_ORDER.map((id) => {
                    const brief = FLIGHT_STAGE_BRIEFS[id];
                    const selected = activeFocus === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        className={`flight-hud-chip${selected ? " is-active" : ""}`}
                        style={
                          selected
                            ? ({
                                borderColor: brief.accent,
                                color: brief.accent,
                              } as React.CSSProperties)
                            : undefined
                        }
                        onClick={() => handleSelectFocus(id)}
                        data-magnetic="true"
                      >
                        {brief.tabLabel}
                      </button>
                    );
                  })}
                </div>
                <span className="flight-hud-hint" aria-hidden="true">
                  STAGE DOCK TELEMETRY
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Two Interactive 3D Round Capsules */}
        <LayoutGroup id="flight-capsules">
          <div className="round-grid flight-round-grid">
            <div className="flight-capsule-slot">
              <TiltedHoloCard
                asButton
                active={activeFocus === "round1"}
                accent="#2f7bff"
                maxTilt={6}
                ariaPressed={activeFocus === "round1"}
                ariaLabel="Round 01 Online Elimination"
                onClick={() => handleSelectFocus("round1")}
                onMouseEnter={() => {
                  setActiveFocus("round1");
                  triggerWave(true);
                }}
                onMouseLeave={() => triggerWave(false)}
                dataMagnetic
                className="flight-capsule-holo"
              >
                <div className="flight-capsule-head">
                  <div className="capsule-dots" aria-hidden="true">
                    <span className="beacon-dot" />
                    <span className="beacon-dot beacon-dot--muted" />
                    <span className="beacon-dot beacon-dot--muted" />
                  </div>
                  {activeFocus === "round1" ? (
                    <motion.span
                      layoutId="activeRoundBeacon"
                      className="flight-locked-badge"
                      style={{ borderColor: "#2f7bff88", color: "#5ca8ff" }}
                    >
                      STAGE 01 ACTIVE
                    </motion.span>
                  ) : (
                    <span
                      className="flight-stage-pill"
                      style={{ filter: `url(#${filterId})` }}
                    >
                      STAGE 01
                    </span>
                  )}
                </div>

                <p className="round-meta">
                  01 &nbsp; / &nbsp; ONLINE ELIMINATION &nbsp;&middot;&nbsp;
                  FREE ENTRY
                </p>
                <h3>Online Elimination</h3>
                <p className="round-date">
                  Submission deadline &middot; 28 December 2026
                </p>
                <p className="round-body">
                  Teams submit one PPTX or PDF pitch deck that explains the
                  problem, target users, proposed solution, and why it matters.
                </p>
                <p className="round-body">
                  Judges shortlist teams based on problem clarity, user
                  understanding, solution potential, and the team&rsquo;s
                  ability to build.
                </p>

                <div className="round-divider" aria-hidden="true" />
                <div className="flight-capsule-foot">
                  <p className="round-footer-note">UP TO 100 TEAMS ADVANCE</p>
                  <RegistrationButton label={"SUBMIT DECK \u2197"} />
                </div>
              </TiltedHoloCard>
            </div>

            <div className="flight-capsule-slot">
              <TiltedHoloCard
                asButton
                active={activeFocus === "round2"}
                accent="#ff8a3d"
                maxTilt={6}
                ariaPressed={activeFocus === "round2"}
                ariaLabel="Round 02 Build and Demo at TIT Bhopal"
                onClick={() => handleSelectFocus("round2")}
                onMouseEnter={() => {
                  setActiveFocus("round2");
                  triggerWave(true);
                }}
                onMouseLeave={() => triggerWave(false)}
                dataMagnetic
                className="flight-capsule-holo flight-capsule-holo--panel"
              >
                <div className="flight-capsule-head">
                  <div className="capsule-dots" aria-hidden="true">
                    <span className="beacon-dot" />
                    <span className="beacon-dot" />
                    <span className="beacon-dot beacon-dot--muted" />
                  </div>
                  {activeFocus === "round2" ? (
                    <motion.span
                      layoutId="activeRoundBeacon"
                      className="flight-locked-badge"
                      style={{ borderColor: "#ff8a3d88", color: "#ff8a3d" }}
                    >
                      STAGE 02 ACTIVE
                    </motion.span>
                  ) : (
                    <span
                      className="flight-stage-pill"
                      style={{ filter: `url(#${filterId})` }}
                    >
                      STAGE 02
                    </span>
                  )}
                </div>

                <p className="round-meta">
                  02 &nbsp; / &nbsp; 24-HOUR OFFLINE HACKATHON &nbsp;&middot;&nbsp;
                  TIT BHOPAL
                </p>
                <h3>Build &amp; Demo</h3>
                <p className="round-date">On-campus date &middot; To be announced</p>
                <p className="round-body">
                  Shortlisted teams get a problem statement and 24 hours to
                  build and demo a working solution at TIT Bhopal.
                </p>
                <p className="round-sublabel">BUILD, SHIP, AND PITCH</p>
                <ul className="round-checklist">
                  <li>
                    &bull;&nbsp;&nbsp;Develop a working MVP for the given
                    problem
                  </li>
                  <li>
                    &bull;&nbsp;&nbsp;Deploy a public product or provide an
                    accessible app build
                  </li>
                  <li>&bull;&nbsp;&nbsp;Demonstrate the core user workflow</li>
                  <li>
                    &bull;&nbsp;&nbsp;Explain the business model and first-user
                    strategy
                  </li>
                </ul>

                <div className="round-divider" aria-hidden="true" />
                <div className="flight-capsule-foot">
                  <p className="round-footer-note">
                    ₹350 PER SHORTLISTED PARTICIPANT
                  </p>
                  <a
                    className="btn-secondary"
                    href="#schedule"
                    data-magnetic="true"
                  >
                    See schedule <span aria-hidden="true">&#8595;</span>
                  </a>
                </div>
              </TiltedHoloCard>
            </div>
          </div>
        </LayoutGroup>

        {/* Round 2 Final Submission Payload Deck */}
        <div className="submission-box flight-submission-deck">
          <div className="flight-submission-head">
            <div>
              <p className="section-kicker">ROUND 2 PAYLOAD MANIFEST</p>
              <h3>Round 2 final submission</h3>
            </div>
            <button
              type="button"
              className="flight-payload-focus-btn"
              data-magnetic="true"
              onClick={() => handleSelectFocus("payload")}
            >
              Inspect payload stage &#8599;
            </button>
          </div>

          <div className="submission-grid flight-payload-grid">
            {ROUND2_PAYLOAD_ITEMS.map((item) => (
              <div key={item.code} className="flight-payload-slot">
                <TiltedHoloCard
                  accent={item.accent}
                  maxTilt={7}
                  onMouseEnter={() => {
                    setActiveFocus("payload");
                    triggerWave(true);
                  }}
                  onMouseLeave={() => triggerWave(false)}
                  className="flight-payload-card"
                >
                  <span
                    className="flight-payload-code"
                    style={{ color: item.accent }}
                  >
                    {item.code}
                  </span>
                  <small>{item.title}</small>
                  <b>{item.spec}</b>
                  <p>{item.detail}</p>
                </TiltedHoloCard>
              </div>
            ))}
          </div>

          <div className="flight-expo-banner">
            <p>
              Judges visit every team during the expo. The top 10 teams give a
              5-minute pitch with a live demo, followed by 3 minutes of Q&amp;A.
            </p>
            <div className="flight-expo-chips" aria-hidden="true">
              <span>ALL TEAMS · EXPO FLOOR</span>
              <span>TOP 10 · 5M LIVE PITCH</span>
              <span>+ 3M JURY Q&amp;A</span>
            </div>
          </div>
        </div>

        {/* Velocity-Reactive Telemetry Strip */}
        <div
          className="flight-telemetry-marquee"
          aria-label="Flight stages overview"
        >
          <div ref={marqueeTrackRef} className="flight-telemetry-track">
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                className="flight-telemetry-group"
                aria-hidden={dupIdx === 1}
              >
                {FLIGHT_MARQUEE_ITEMS.map((token, idx) => (
                  <span
                    key={`${dupIdx}-${idx}`}
                    className="flight-marquee-token"
                  >
                    <span>{token}</span>
                    <span className="flight-marquee-sep" aria-hidden="true">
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
