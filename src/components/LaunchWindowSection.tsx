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
import { LaunchWindowCanvas } from "@/components/launch/LaunchWindowCanvas";
import {
  LAUNCH_MARQUEE_ITEMS,
  LAUNCH_MILESTONES,
} from "@/data/launchWindow";

const LAUNCH_HEADLINE_LINES = [
  { text: "Dates" },
  { text: "to know.", accentWord: "know." },
] as const;

const DEADLINE_TARGET_MS = Date.parse("2026-12-28T23:59:59+05:30");

const STATION_STOPS = LAUNCH_MILESTONES.map((m) => m.curveStop);

const SVG_STATION_COORDS = [
  { cx: 162, cy: 96 },
  { cx: 486, cy: 84 },
  { cx: 810, cy: 60 },
  { cx: 1134, cy: 22 },
] as const;

function formatCountdown(): string {
  const diff = DEADLINE_TARGET_MS - Date.now();
  if (diff <= 0) {
    return "DEADLINE // 28 DEC 2026";
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `T-${String(days).padStart(2, "0")}D : ${String(hours).padStart(
    2,
    "0"
  )}H : ${String(mins).padStart(2, "0")}M : ${String(secs).padStart(2, "0")}S`;
}

export function LaunchWindowSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const svgActivePathRef = useRef<SVGPathElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [countdownLabel, setCountdownLabel] = useState(
    "SUBMISSION // 28 DEC 2026"
  );

  const { filterId, FilterSvg, triggerWave } = useLiquidVisorFilter(
    "skyvex-launch-ripple"
  );

  const activeMilestone =
    LAUNCH_MILESTONES[activeIndex] ?? LAUNCH_MILESTONES[0];

  const handleSelectMilestone = useCallback(
    (index: number) => {
      const normalized =
        (index + LAUNCH_MILESTONES.length) % LAUNCH_MILESTONES.length;
      setActiveIndex(normalized);
      triggerWave(true);
    },
    [triggerWave]
  );

  // Live client-only countdown clock paused when scrolled off-screen
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    setCountdownLabel(formatCountdown());
    if (reducedMotion) return;

    let timerId = 0;
    let isVisible = true;

    function tick() {
      setCountdownLabel(formatCountdown());
    }

    function startTimer() {
      if (!timerId && isVisible) {
        tick();
        timerId = window.setInterval(tick, 1000);
      }
    }

    function stopTimer() {
      if (timerId) {
        window.clearInterval(timerId);
        timerId = 0;
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) startTimer();
        else stopTimer();
      },
      { rootMargin: "120px" }
    );
    observer.observe(section);

    return () => {
      stopTimer();
      observer.disconnect();
    };
  }, []);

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
      const headline = section.querySelector<HTMLElement>(".launch-headline");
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
            refreshPriority: -3,
            invalidateOnRefresh: true,
            onEnter: () => {
              headline
                .querySelector(".crew-word-wrap--accent")
                ?.classList.add("is-lit");
            },
          },
        });
      }

      gsap.from(".launch-reveal-item", {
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
          refreshPriority: -3,
          invalidateOnRefresh: true,
        },
      });

      const activeArc = svgActivePathRef.current;
      if (activeArc && typeof activeArc.getTotalLength === "function") {
        const len = Math.max(200, activeArc.getTotalLength());
        gsap.fromTo(
          activeArc,
          { strokeDasharray: len, strokeDashoffset: len * 0.85 },
          {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: {
              trigger: ".launch-trajectory-rail",
              start: "top 88%",
              end: "top 34%",
              scrub: 0.9,
              refreshPriority: -3,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      gsap.from(".launch-milestone-slot", {
        y: 30,
        opacity: 0,
        scale: 0.96,
        duration: 0.66,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "#timeline-list",
          start: "top 86%",
          once: true,
          refreshPriority: -3,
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
          refreshPriority: -3,
          onUpdate: (self) => {
            const vel = Math.abs(self.getVelocity());
            const boost = Math.min(3.5, 1 + vel / 750);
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
      id="timeline"
      className="band-surface launch-window-section"
      aria-labelledby="launch-window-title"
    >
      {FilterSvg}

      <SpaceStarfield className="launch-starfield" />
      <div className="launch-blueprint-grid" aria-hidden="true" />

      <div className="section-container launch-section-container">
        {/* Top Mission Beacon & Live T-Minus Countdown */}
        <div className="launch-topbar">
          <div className="mission-chapter">
            <span className="beacon-dot" aria-hidden="true" />
            <p>04 &nbsp; / &nbsp; LAUNCH WINDOW</p>
          </div>

          <div
            className="launch-countdown-pill"
            aria-label="Countdown to Round 1 submission deadline on 28 December 2026"
          >
            <span className="launch-countdown-pulse" aria-hidden="true" />
            <span>{countdownLabel}</span>
          </div>
        </div>

        {/* Hero Observatory Grid: Left Inspector + Right 3D Rocket Spline Canvas */}
        <div className="launch-hero-grid">
          <div className="launch-copy-col">
            <p className="section-kicker launch-reveal-item">
              <DecryptedText text="03   /   TIMELINE" speedMs={28} />
            </p>

            <h2
              id="launch-window-title"
              className="display-h2 launch-headline"
              aria-label="Dates to know."
            >
              <SplitDisplayLines lines={LAUNCH_HEADLINE_LINES} />
            </h2>

            <div className="launch-telemetry-bar launch-reveal-item">
              <span>// T-MINUS SEQUENCE · FOUR FLIGHT GATES //</span>
              <span className="launch-telemetry-code">
                <DecryptedText
                  text={activeMilestone.gateCode}
                  triggerKey={activeMilestone.id}
                  speedMs={18}
                />
              </span>
            </div>

            {/* Interactive Gate Inspector */}
            <div className="launch-gate-inspector launch-reveal-item">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMilestone.id}
                  className="launch-gate-card"
                  initial={{ opacity: 0, y: 10, clipPath: "inset(0 8% 0 0)" }}
                  animate={{ opacity: 1, y: 0, clipPath: "inset(0 0% 0 0)" }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="launch-gate-head">
                    <span
                      className="launch-gate-badge"
                      style={{
                        borderColor: `${activeMilestone.accent}66`,
                        color: activeMilestone.accent,
                        backgroundColor: `${activeMilestone.accent}18`,
                      }}
                    >
                      {activeMilestone.statusTag}
                    </span>
                    <span className="launch-gate-deliverable">
                      {activeMilestone.deliverable}
                    </span>
                  </div>

                  <p className="launch-gate-date">{activeMilestone.date}</p>
                  <h3>{activeMilestone.milestone}</h3>
                  <p className="launch-gate-detail">{activeMilestone.detail}</p>

                  <ul className="launch-gate-checklist">
                    {activeMilestone.checklist.map((item) => (
                      <li key={item}>
                        <span
                          className="launch-check-dot"
                          style={{ backgroundColor: activeMilestone.accent }}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="launch-gate-actions">
                    <div className="launch-gate-cta">
                      <RegistrationButton label={"REGISTER ON UNSTOP \u2197"} />
                      <a
                        className="btn-secondary"
                        href="#rounds"
                        data-magnetic="true"
                      >
                        Competition rounds <span aria-hidden="true">&#8595;</span>
                      </a>
                    </div>

                    <div className="launch-step-controls">
                      <button
                        type="button"
                        className="about-dock-step-btn"
                        aria-label="Previous launch gate"
                        data-magnetic="true"
                        onClick={() => handleSelectMilestone(activeIndex - 1)}
                      >
                        &#8592;
                      </button>
                      <button
                        type="button"
                        className="about-dock-step-btn"
                        aria-label="Next launch gate"
                        data-magnetic="true"
                        onClick={() => handleSelectMilestone(activeIndex + 1)}
                      >
                        &#8594;
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="launch-stage-col launch-reveal-item">
            <div className="launch-stage-frame">
              <div className="launch-stage-hud-top" aria-hidden="true">
                <span>ASCENT TRAJECTORY // 3D FLIGHT PATH</span>
                <DecryptedText
                  text={activeMilestone.coordinates}
                  triggerKey={activeMilestone.id}
                  speedMs={18}
                />
              </div>

              <LaunchWindowCanvas
                activeIndex={activeIndex}
                targetStop={activeMilestone.curveStop}
                accentColor={activeMilestone.accent}
                secondaryColor={activeMilestone.secondary}
                stationStops={STATION_STOPS}
              />

              <div className="launch-stage-hud-bottom">
                <div
                  className="launch-gate-pips"
                  role="group"
                  aria-label="Select timeline milestone"
                >
                  {LAUNCH_MILESTONES.map((item, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`launch-gate-pip${
                          isActive ? " is-active" : ""
                        }`}
                        style={
                          isActive
                            ? ({
                                borderColor: item.accent,
                                color: item.accent,
                              } as React.CSSProperties)
                            : undefined
                        }
                        onClick={() => handleSelectMilestone(idx)}
                        aria-label={`Milestone ${item.indexLabel}: ${item.milestone}`}
                        aria-pressed={isActive}
                        data-magnetic="true"
                      >
                        {item.indexLabel}
                      </button>
                    );
                  })}
                </div>
                <span className="launch-stage-hint" aria-hidden="true">
                  TARGET: 28 DEC &rsquo;26
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive SVG Orbital Trajectory Curve */}
        <div
          className="launch-trajectory-rail"
          aria-label="Interactive milestone ascent path"
        >
          <svg
            className="launch-trajectory-svg"
            viewBox="0 0 1296 116"
            fill="none"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient
                id="launchTrailGrad"
                x1="0%"
                y1="100%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#ff8a3d" />
                <stop offset="45%" stopColor="#2f7bff" />
                <stop offset="100%" stopColor="#8b6eff" />
              </linearGradient>
              <filter
                id="launchTrailGlow"
                x="-5%"
                y="-40%"
                width="110%"
                height="180%"
              >
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Dotted reference curve */}
            <path
              d="M 40 98 C 360 98, 760 72, 1254 14"
              stroke="rgba(167, 179, 229, 0.28)"
              strokeWidth="1.8"
              strokeDasharray="6 8"
            />
            {/* Scrubbed active glow curve */}
            <path
              ref={svgActivePathRef}
              d="M 40 98 C 360 98, 760 72, 1254 14"
              stroke="url(#launchTrailGrad)"
              strokeWidth="2.8"
              strokeLinecap="round"
              filter="url(#launchTrailGlow)"
            />

            {/* Interactive SVG Station Nodes */}
            {LAUNCH_MILESTONES.map((item, idx) => {
              const coord = SVG_STATION_COORDS[idx] ?? SVG_STATION_COORDS[0];
              const isSelected = idx === activeIndex;
              return (
                <g
                  key={item.id}
                  className="launch-svg-station"
                  onClick={() => handleSelectMilestone(idx)}
                >
                  <circle
                    cx={coord.cx}
                    cy={coord.cy}
                    r={isSelected ? 15 : 10}
                    fill="#0b1030"
                    stroke={isSelected ? item.accent : "#5ca8ff"}
                    strokeWidth={isSelected ? 2 : 1.3}
                    strokeOpacity={isSelected ? 1 : 0.6}
                  />
                  <circle
                    cx={coord.cx}
                    cy={coord.cy}
                    r={isSelected ? 5 : 3.2}
                    fill={isSelected ? item.accent : "#d0daff"}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* 4 Interactive 3D-Tilted Milestone Cards */}
        <LayoutGroup id="launch-milestone-cards">
          <div className="milestone-rail launch-milestone-rail" id="timeline-list">
            {LAUNCH_MILESTONES.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <div key={item.id} className="launch-milestone-slot">
                  <TiltedHoloCard
                    asButton
                    active={isSelected}
                    accent={item.accent}
                    maxTilt={8}
                    ariaPressed={isSelected}
                    ariaLabel={`${item.indexLabel} ${item.milestone} — ${item.date}`}
                    onClick={() => handleSelectMilestone(idx)}
                    onMouseEnter={() => {
                      setActiveIndex(idx);
                      triggerWave(true);
                    }}
                    onMouseLeave={() => triggerWave(false)}
                    dataMagnetic
                    className="launch-milestone-card"
                  >
                    <div className="launch-card-top">
                      <p className="milestone-kicker">
                        {item.indexLabel} / MILESTONE
                      </p>
                      {isSelected ? (
                        <motion.span
                          layoutId="activeMilestoneBeacon"
                          className="launch-active-badge"
                          style={{
                            borderColor: `${item.accent}88`,
                            color: item.accent,
                          }}
                          transition={{
                            type: "spring",
                            stiffness: 360,
                            damping: 30,
                          }}
                        >
                          <span
                            className="launch-active-dot"
                            style={{ backgroundColor: item.accent }}
                            aria-hidden="true"
                          />
                          LOCKED
                        </motion.span>
                      ) : (
                        <span
                          className="launch-liquid-pill"
                          style={{ filter: `url(#${filterId})` }}
                        >
                          {item.statusTag}
                        </span>
                      )}
                    </div>

                    <p
                      className="milestone-date"
                      style={{ color: isSelected ? item.accent : undefined }}
                    >
                      {item.date}
                    </p>
                    <h3 className="milestone-title">{item.milestone}</h3>
                    <p className="milestone-detail">{item.detail}</p>

                    <div className="launch-card-foot">
                      <span>{item.deliverable}</span>
                    </div>
                  </TiltedHoloCard>
                </div>
              );
            })}
          </div>
        </LayoutGroup>

        {/* Honest IST Footnote & Velocity Telemetry Strip */}
        <div className="launch-footnote-row">
          <p className="timeline-footnote">
            Submission deadline has a confirmed date only. Exact times will use
            IST once announced.
          </p>
          <span className="launch-ist-badge">TIMEZONE // IST (UTC+05:30)</span>
        </div>

        <div
          className="launch-telemetry-marquee"
          aria-label="Timeline milestones summary"
        >
          <div ref={marqueeTrackRef} className="launch-telemetry-track">
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                className="launch-telemetry-group"
                aria-hidden={dupIdx === 1}
              >
                {LAUNCH_MARQUEE_ITEMS.map((token, idx) => (
                  <span
                    key={`${dupIdx}-${idx}`}
                    className="launch-marquee-token"
                  >
                    <span>{token}</span>
                    <span className="launch-marquee-sep" aria-hidden="true">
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
