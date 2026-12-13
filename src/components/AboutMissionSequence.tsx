"use client";

import gsap from "gsap";
import { useCallback, useEffect, useRef, useState } from "react";
import { AboutEarthCanvas } from "@/components/AboutEarthCanvas";

export interface MissionStage {
  readonly num: string;
  readonly railLabel: string;
  readonly title: string;
  readonly sectorCode: string;
  readonly tag: string;
  readonly description: string;
  readonly imageSrc: string;
  readonly previewLabel: string;
  readonly coordinates: string;
  readonly accent: string;
  readonly arcOffset: number;
  readonly optional?: boolean;
}

export const MISSION_STAGES: readonly MissionStage[] = [
  {
    num: "01",
    railLabel: "MISSION 01",
    title: "Online ideation",
    sectorCode: "PHASE 01 // VALIDATION ORBIT",
    tag: "OPEN ELIMINATION",
    description:
      "Choose a theme, identify a target user, validate the problem, and submit the idea.",
    imageSrc: "/mission/planet-01.webp",
    previewLabel: "01 // ONLINE IDEATION",
    coordinates: "23.2599° N · 77.4126° E",
    accent: "#ff8a3d",
    arcOffset: 16,
  },
  {
    num: "02",
    railLabel: "MISSION 02",
    title: "Online founder bootcamp",
    sectorCode: "PHASE 02 // DRILL DRYDOCK",
    tag: "MENTORSHIP SPRINT",
    description:
      "Shortlisted teams learn how to scope, deploy, and pitch an MVP.",
    imageSrc: "/mission/planet-02.webp",
    previewLabel: "02 // FOUNDER BOOTCAMP",
    coordinates: "14.8120° N · 92.1408° E",
    accent: "#7db2ff",
    arcOffset: -4,
  },
  {
    num: "03",
    railLabel: "MISSION 03",
    title: "On-campus MVP build",
    sectorCode: "PHASE 03 // ORBITAL LAB",
    tag: "24-HOUR HACKATHON",
    description:
      "Build and deploy the product during a 24-hour sprint with mentors.",
    imageSrc: "/mission/planet-03.webp",
    previewLabel: "03 // ON-CAMPUS MVP",
    coordinates: "00.0000° N · 118.4200° E",
    accent: "#59c9ff",
    arcOffset: -16,
  },
  {
    num: "04",
    railLabel: "MISSION 04",
    title: "Expo and pitch",
    sectorCode: "PHASE 04 // CITADEL EXPO",
    tag: "TOP 10 FINALE",
    description:
      "Demonstrate the product to judges. The top 10 teams advance to the final pitch.",
    imageSrc: "/mission/planet-04.webp",
    previewLabel: "04 // EXPO & PITCH",
    coordinates: "18.6500° S · 144.3200° E",
    accent: "#ff9b59",
    arcOffset: -4,
  },
  {
    num: "05",
    railLabel: "MISSION 05",
    title: "Launch phase",
    sectorCode: "PHASE 05 // LUNAR LIFTOFF",
    tag: "OPTIONAL STAGE",
    description:
      "Selected teams receive further mentoring and a Demo Day opportunity at TIT. Dates will be announced.",
    imageSrc: "/mission/planet-05.webp",
    previewLabel: "05 // LAUNCH PHASE",
    coordinates: "00.6740° N · 23.4730° E",
    accent: "#ff8a3d",
    arcOffset: 16,
    optional: true,
  },
];

function MissionSplitLine({
  text,
  accentWord,
}: {
  text: string;
  accentWord?: string;
}) {
  const words = text.split(" ");
  return (
    <span className="about-headline-line" aria-hidden="true">
      {words.map((word, wIdx) => {
        const isAccent = accentWord ? word === accentWord : false;
        return (
          <span key={`${word}-${wIdx}`} className="about-word-group">
              <span
                className={
                  isAccent ? "about-word-wrap about-word-wrap--accent" : "about-word-wrap"
                }
              >
                <span className="about-char-mask">
                  <span className="about-char">{word}</span>
                </span>
              </span>
            {wIdx < words.length - 1 ? (
              <span className="about-char-space">{"\u00A0"}</span>
            ) : null}
          </span>
        );
      })}
    </span>
  );
}

export function AboutMissionSequence() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOverview, setIsOverview] = useState(false);

  const activeStage = MISSION_STAGES[activeIndex] ?? MISSION_STAGES[0];

  // Sync ScrollTrigger stage events from SmoothScrollManager into clean UI state
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    function handleStageSync(event: Event) {
      const customEvent = event as CustomEvent<{
        stageIndex: number;
        overview: boolean;
      }>;
      const nextIdx = customEvent.detail?.stageIndex ?? 0;
      const nextOverview = Boolean(customEvent.detail?.overview);
      setActiveIndex(
        Math.max(0, Math.min(MISSION_STAGES.length - 1, nextIdx))
      );
      setIsOverview(nextOverview);
    }

    section.addEventListener("skyvex:mission-stage", handleStageSync);
    return () => {
      section.removeEventListener("skyvex:mission-stage", handleStageSync);
    };
  }, []);

  // Animate smooth GPU transform + opacity dock reveal whenever activeIndex changes
  useEffect(() => {
    const panel = sectionRef.current?.querySelector<HTMLElement>(
      ".about-stage-dock-body"
    );
    if (!panel) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.fromTo(
      panel,
      { opacity: 0.35, y: 8 },
      {
        opacity: 1,
        y: 0,
        duration: 0.34,
        ease: "power3.out",
        clearProps: "transform,opacity",
      }
    );
  }, [activeIndex]);

  const handleStationSelect = useCallback((index: number) => {
    setActiveIndex(index);
    setIsOverview(false);
    window.dispatchEvent(
      new CustomEvent("skyvex:mission-jump", {
        detail: { stageIndex: index },
      })
    );
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="band-midnight about-mission-section"
      data-active-stage={activeIndex}
      data-overview={isOverview ? "true" : "false"}
      aria-labelledby="about-mission-heading"
    >

      <div className="about-mission-pin">
        <div className="about-mission-frame">
          {/* Left vertical mission rail */}
          <nav
            className="about-mission-rail"
            aria-label="Mission stage navigation"
          >
            <div className="about-rail-line" aria-hidden="true" />
            {MISSION_STAGES.map((stage, idx) => {
              const active = idx === activeIndex && !isOverview;
              return (
                <button
                  key={stage.num}
                  type="button"
                  className={`about-rail-item${active ? " is-active" : ""}${
                    idx <= activeIndex ? " is-reached" : ""
                  }`}
                  onClick={() => handleStationSelect(idx)}
                  aria-current={active ? "step" : undefined}
                  data-magnetic="true"
                  data-preview-src={stage.imageSrc}
                  data-preview-label={stage.previewLabel}
                >
                  <span className="about-rail-dot" aria-hidden="true" />
                  <span className="about-rail-label">{stage.railLabel}</span>
                </button>
              );
            })}
          </nav>

          {/* Main right mission deck */}
          <div className="about-mission-main">
            {/* Top Mission Briefing grid */}
            <div className="about-briefing-grid">
              <div className="about-briefing-copy">
                <div className="mission-chapter">
                  <span className="beacon-dot" aria-hidden="true" />
                  <p>01 &nbsp; / &nbsp; MISSION BRIEFING &nbsp;·&nbsp; EARTH</p>
                </div>

                <h2
                  id="about-mission-heading"
                  className="display-h2 about-mission-headline"
                  aria-label="Build for users. Launch for real."
                >
                  <MissionSplitLine text="Build for users." />
                  <MissionSplitLine text="Launch for real." accentWord="real." />
                </h2>

                <div className="about-telemetry-bar">
                  <span>// INNOVATE · BUILD · LAUNCH //</span>
                  <span className="about-telemetry-mode">
                    {isOverview
                      ? "SYSTEM VIEW // 5 ORBITS ACTIVE"
                      : activeStage.sectorCode}
                  </span>
                </div>

                <p className="about-lead-copy">
                  Teams choose their own problem, gather evidence from potential
                  users, and develop a public MVP with a business model.
                </p>
                <p className="section-intro-copy about-sub-copy">
                  The event welcomes first-time hackathon participants and
                  students from engineering and other UG or PG programs.
                </p>
              </div>

              {/* 3D Earth + Astronaut Foreground Stage */}
              <div className="about-earth-stage">
                <div className="about-earth-scale-wrap">
                  <AboutEarthCanvas />
                </div>

                <div className="about-astronaut-wrap" aria-hidden="true">
                  <img
                    src="/hero/astronaut-cutout.webp"
                    alt=""
                    width={480}
                    height={480}
                    loading="lazy"
                    decoding="async"
                    className="about-astronaut-img"
                  />
                </div>

                <div className="about-earth-hud" aria-hidden="true">
                  <span className="about-earth-hud-title">EARTH</span>
                  <span className="about-earth-hud-coords">
                    {activeStage.coordinates}
                  </span>
                </div>
              </div>
            </div>

            {/* Horizontal 5-Station Orbital Trajectory Sequence */}
            <div className="about-orbital-system">
              <div className="about-trajectory-backdrop" aria-hidden="true">
                <svg
                  className="about-trajectory-svg"
                  viewBox="0 0 1200 130"
                  preserveAspectRatio="none"
                  fill="none"
                >
                  <defs>
                    <linearGradient
                      id="aboutOrbitGrad"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop offset="0%" stopColor="#ff8a3d" stopOpacity="0.25" />
                      <stop offset="35%" stopColor="#ff8a3d" stopOpacity="0.95" />
                      <stop offset="68%" stopColor="#ffb37e" stopOpacity="1" />
                      <stop offset="100%" stopColor="#ff8a3d" stopOpacity="0.9" />
                    </linearGradient>
                  </defs>

                  <path
                    className="about-orbit-track-base"
                    d="M 40 62 Q 600 8 1160 62"
                    stroke="rgba(167, 179, 229, 0.22)"
                    strokeWidth="1.5"
                    strokeDasharray="6 8"
                  />
                  <path
                    d="M 40 62 Q 600 8 1160 62"
                    stroke="url(#aboutOrbitGrad)"
                    strokeOpacity="0.22"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                  <path
                    className="about-orbit-track-active"
                    d="M 40 62 Q 600 8 1160 62"
                    stroke="url(#aboutOrbitGrad)"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div className="about-stations-row">
                {MISSION_STAGES.map((stage, idx) => {
                  const isActive = idx === activeIndex || isOverview;
                  const isFocused = idx === activeIndex && !isOverview;
                  return (
                    <article
                      key={stage.num}
                      className={`mission-station-node${
                        isFocused ? " is-focused" : ""
                      }${isActive ? " is-active" : ""}${
                        stage.num === "05" ? " mission-station-node--launch" : ""
                      }`}
                      style={
                        {
                          "--arc-offset": `${stage.arcOffset}px`,
                          "--station-accent": stage.accent,
                        } as React.CSSProperties
                      }
                      data-station-index={idx}
                    >
                      <button
                        type="button"
                        className="mission-station-trigger"
                        onClick={() => handleStationSelect(idx)}
                        aria-pressed={isFocused}
                        data-magnetic="true"
                        data-preview-src={stage.imageSrc}
                        data-preview-label={stage.previewLabel}
                      >
                        <div className="mission-station-orb-wrap">
                          <div
                            className="mission-station-aura"
                            aria-hidden="true"
                          />
                          {stage.num === "05" ? (
                            <div
                              className="mission-launch-ignition"
                              aria-hidden="true"
                            />
                          ) : null}
                          <img
                            src={stage.imageSrc}
                            alt={`${stage.num} ${stage.title} orbital station`}
                            width={480}
                            height={480}
                            className="mission-station-art"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>

                        <div className="mission-station-meta">
                          <span className="mission-station-num">
                            {stage.num}
                          </span>
                          <h3 className="mission-station-title">
                            {stage.title}
                          </h3>
                          {stage.optional ? (
                            <span className="mission-station-optional">
                              OPTIONAL STAGE
                            </span>
                          ) : null}
                        </div>
                      </button>

                      {/* Accessible + Mobile Inline Brief */}
                      <p className="mission-station-mobile-desc">
                        {stage.description}
                      </p>
                    </article>
                  );
                })}
              </div>

              {/* Active Stage Clip-Path Briefing Dock (Desktop + Tablet) */}
              <div className="about-stage-dock" role="region" aria-live="polite">
                <div className="about-stage-dock-index">
                  <span>{activeStage.num}</span>
                  <small>/ 05</small>
                </div>
                <div className="about-stage-dock-body">
                  <div className="about-stage-dock-head">
                    <span className="about-stage-dock-tag">
                      {activeStage.tag}
                    </span>
                    <h4>{activeStage.title}</h4>
                  </div>
                  <p>{activeStage.description}</p>
                </div>
                <div className="about-stage-dock-controls">
                  <button
                    type="button"
                    className="about-dock-step-btn"
                    onClick={() =>
                      handleStationSelect(
                        (activeIndex - 1 + MISSION_STAGES.length) %
                          MISSION_STAGES.length
                      )
                    }
                    aria-label="Previous mission stage"
                    data-magnetic="true"
                  >
                    &#8592;
                  </button>
                  <button
                    type="button"
                    className="about-dock-step-btn"
                    onClick={() =>
                      handleStationSelect(
                        (activeIndex + 1) % MISSION_STAGES.length
                      )
                    }
                    aria-label="Next mission stage"
                    data-magnetic="true"
                  >
                    &#8594;
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
