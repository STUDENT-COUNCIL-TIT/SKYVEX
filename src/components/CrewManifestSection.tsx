"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { PeopleCarousel } from "@/components/PeopleCarousel";
import { SpaceStarfield } from "@/components/SpaceStarfield";
import { CrewConstellationCanvas } from "@/components/crew/CrewConstellationCanvas";
import { DecryptedText } from "@/components/crew/DecryptedText";
import { useLiquidVisorFilter } from "@/components/crew/LiquidVisorFilter";
import { SplitDisplayLines } from "@/components/crew/SplitDisplayLines";
import { TiltedHoloCard } from "@/components/crew/TiltedHoloCard";
import { VisorArtwork } from "@/components/crew/VisorArtwork";
import {
  CREW_MARQUEE_ITEMS,
  CREW_MODE_DECKS,
  VISOR_PODS,
  type CrewModeId,
} from "@/data/crewManifest";
import { SKYVEX_PEOPLE } from "@/data/people";

const MODE_ORDER: readonly CrewModeId[] = ["judges", "mentors", "checkpoints"];

const HOME_CREW_HEADLINE_LINES = [
  { text: "Meet our" },
  { text: "judges &" },
  { text: "mentors.", accentWord: "mentors." },
] as const;

export function CrewManifestSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);

  const [activeMode, setActiveMode] = useState<CrewModeId>("judges");
  const [focusedPodIdx, setFocusedPodIdx] = useState(0);

  const { filterId, FilterSvg, triggerWave } = useLiquidVisorFilter(
    "skyvex-crew-ripple"
  );

  const hasPeople = SKYVEX_PEOPLE.length > 0;
  const hasFeaturedPeople = SKYVEX_PEOPLE.some((profile) => profile.featured);
  const activeDeck = CREW_MODE_DECKS[activeMode];
  const activePod = VISOR_PODS[focusedPodIdx] ?? VISOR_PODS[0];

  const handleModeSelect = useCallback(
    (mode: CrewModeId) => {
      setActiveMode(mode);
      const podMatch = VISOR_PODS.findIndex((pod) => pod.mode === mode);
      if (podMatch >= 0) setFocusedPodIdx(podMatch);
      triggerWave(true);
    },
    [triggerWave]
  );

  const handlePodSelect = useCallback(
    (index: number) => {
      const normalized = (index + VISOR_PODS.length) % VISOR_PODS.length;
      setFocusedPodIdx(normalized);
      const pod = VISOR_PODS[normalized];
      if (pod) setActiveMode(pod.mode);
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
      const headline = section.querySelector<HTMLElement>(".crew-headline");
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
            refreshPriority: -1,
            invalidateOnRefresh: true,
            onEnter: () => {
              headline
                .querySelector(".crew-word-wrap--accent")
                ?.classList.add("is-lit");
            },
          },
        });
      }

      gsap.from(".crew-reveal-item", {
        y: 26,
        opacity: 0,
        duration: 0.68,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: section,
          start: "top 82%",
          once: true,
          refreshPriority: -1,
          invalidateOnRefresh: true,
        },
      });

      gsap.from(".crew-pod-slot", {
        y: 34,
        opacity: 0,
        scale: 0.94,
        duration: 0.72,
        stagger: 0.11,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".crew-holo-stage",
          start: "top 85%",
          once: true,
          refreshPriority: -1,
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
          refreshPriority: -1,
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
      id="judges-and-mentors"
      className="band-surface crew-manifest-section"
      aria-labelledby="people-preview-title"
    >
      {FilterSvg}

      <SpaceStarfield className="crew-starfield" />
      <div className="crew-blueprint-grid" aria-hidden="true" />

      <div className="section-container crew-manifest-container">
        <div className="crew-topbar">
          <div className="mission-chapter">
            <span className="beacon-dot" aria-hidden="true" />
            <p>02 &nbsp; / &nbsp; CREW MANIFEST</p>
          </div>

          <div className="crew-status-pill">
            <span className="crew-status-pulse" aria-hidden="true" />
            <DecryptedText
              text={
                hasPeople
                  ? `ROSTER // ${String(SKYVEX_PEOPLE.length).padStart(2, "0")} CONFIRMED`
                  : "ROSTER // TO BE ANNOUNCED"
              }
              speedMs={24}
            />
          </div>
        </div>

        <div className="crew-command-grid">
          <div className="crew-command-col">
            <p className="section-kicker crew-reveal-item">
              <DecryptedText text="JUDGES & MENTORS" speedMs={30} />
            </p>

            <h2
              id="people-preview-title"
              className="display-h2 crew-headline"
              aria-label="Meet our judges and mentors."
            >
              <SplitDisplayLines lines={HOME_CREW_HEADLINE_LINES} />
            </h2>

            <div className="crew-telemetry-bar crew-reveal-item">
              <span>// EVALUATE · MENTOR · ELEVATE //</span>
              <span className="crew-telemetry-sector">
                <DecryptedText
                  text={activeDeck.code}
                  triggerKey={activeMode}
                  speedMs={20}
                />
              </span>
            </div>

            <p className="section-intro-copy crew-lead-desc crew-reveal-item">
              Experienced builders, product thinkers, and founders who evaluate
              real MVPs and guide participating teams across Round 1 and the
              24-hour TIT Bhopal sprint.
            </p>

            <div className="crew-mode-switcher crew-reveal-item">
              <LayoutGroup id="crew-home-mode-tabs">
                <div
                  className="crew-mode-tablist"
                  role="tablist"
                  aria-label="Crew manifest roles"
                >
                  {MODE_ORDER.map((modeId) => {
                    const deck = CREW_MODE_DECKS[modeId];
                    const selected = activeMode === modeId;
                    return (
                      <button
                        key={modeId}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        aria-controls={`crew-panel-${modeId}`}
                        className={`crew-mode-tab${selected ? " is-selected" : ""}`}
                        onClick={() => handleModeSelect(modeId)}
                        data-magnetic="true"
                      >
                        {selected ? (
                          <motion.span
                            layoutId="crewModePill"
                            className="crew-mode-pill"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 32,
                            }}
                          />
                        ) : null}
                        <span className="crew-mode-tab-label">
                          {deck.tabLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDeck.id}
                  id={`crew-panel-${activeDeck.id}`}
                  role="tabpanel"
                  className="crew-dossier-card"
                  initial={{ opacity: 0, y: 10, clipPath: "inset(0 8% 0 0)" }}
                  animate={{ opacity: 1, y: 0, clipPath: "inset(0 0% 0 0)" }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="crew-dossier-head">
                    <span className="crew-dossier-badge">{activeDeck.status}</span>
                    <span className="crew-dossier-metric">
                      {activeDeck.metricValue}
                    </span>
                  </div>
                  <h3>{activeDeck.title}</h3>
                  <p>{activeDeck.summary}</p>
                  <ul className="crew-dossier-points">
                    {activeDeck.highlights.map((item) => (
                      <li key={item}>
                        <span className="crew-point-dot" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="crew-cta-row crew-reveal-item">
              <Link
                className="btn-primary btn-crew-glow"
                href="/judges-and-mentors"
                data-magnetic="true"
                data-preview-src="/hero/astronaut-preview.webp"
                data-preview-label="02 // CREW MANIFEST"
              >
                Explore crew manifest <span aria-hidden="true">&#8599;</span>
              </Link>
              <a
                className="btn-secondary"
                href="#guidelines"
                data-magnetic="true"
              >
                Judging protocol <span aria-hidden="true">&#8595;</span>
              </a>
            </div>
          </div>

          <div className="crew-holo-stage">
            <div className="crew-holo-canvas-frame">
              <CrewConstellationCanvas
                activeMode={activeMode}
                focusedIndex={focusedPodIdx}
              />

              <div className="crew-stage-hud-top" aria-hidden="true">
                <span>CREW TELEMETRY // LIVE CONSTELLATION</span>
                <span>{activePod.coordinates}</span>
              </div>

              <div className="crew-pods-constellation">
                {VISOR_PODS.map((pod, idx) => {
                  const isFocused = idx === focusedPodIdx;
                  return (
                    <div
                      key={pod.id}
                      className={`crew-pod-slot crew-pod-slot--${idx + 1}`}
                    >
                      <TiltedHoloCard
                        asButton
                        active={isFocused}
                        accent={pod.accent}
                        maxTilt={11}
                        ariaPressed={isFocused}
                        ariaLabel={`${pod.roleTitle} — ${pod.statusLabel}`}
                        onClick={() => handlePodSelect(idx)}
                        onMouseEnter={() => {
                          setFocusedPodIdx(idx);
                          triggerWave(true);
                        }}
                        onMouseLeave={() => triggerWave(false)}
                        dataMagnetic
                        dataPreviewSrc={pod.previewSrc}
                        dataPreviewLabel={pod.previewLabel}
                        className="crew-visor-pod"
                      >
                        <div className="crew-pod-header">
                          <span className="crew-pod-code">{pod.unitCode}</span>
                          <span
                            className="crew-pod-signal"
                            style={{ backgroundColor: pod.accent }}
                            aria-hidden="true"
                          />
                        </div>

                        <div className="crew-pod-visor-wrap">
                          <VisorArtwork
                            variant={pod.visorVariant}
                            accent={pod.accent}
                            liquidFilterId={filterId}
                          />
                          <span className="crew-pod-scanline" aria-hidden="true" />
                        </div>

                        <div className="crew-pod-meta">
                          <strong>{pod.roleTitle}</strong>
                          <span>{pod.statusLabel}</span>
                        </div>
                      </TiltedHoloCard>
                    </div>
                  );
                })}
              </div>

              <div
                className="crew-visor-dock"
                role="region"
                aria-live="polite"
                aria-label="Selected crew unit details"
              >
                <div className="crew-dock-index">
                  <span>{String(focusedPodIdx + 1).padStart(2, "0")}</span>
                  <small>/ 03</small>
                </div>

                <div className="crew-dock-body">
                  <div className="crew-dock-head">
                    <span
                      className="crew-dock-tag"
                      style={{
                        borderColor: `${activePod.accent}66`,
                        color: activePod.accent,
                      }}
                    >
                      {activePod.statusLabel}
                    </span>
                    <h4>{activePod.roleTitle}</h4>
                  </div>
                  <p>{activePod.focus}</p>
                </div>

                <div className="crew-dock-controls">
                  <button
                    type="button"
                    className="about-dock-step-btn"
                    aria-label="Previous crew unit"
                    data-magnetic="true"
                    onClick={() => handlePodSelect(focusedPodIdx - 1)}
                  >
                    &#8592;
                  </button>
                  <button
                    type="button"
                    className="about-dock-step-btn"
                    aria-label="Next crew unit"
                    data-magnetic="true"
                    onClick={() => handlePodSelect(focusedPodIdx + 1)}
                  >
                    &#8594;
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {hasFeaturedPeople ? (
          <div className="crew-featured-roster">
            <div className="crew-roster-divider" aria-hidden="true" />
            <PeopleCarousel />
          </div>
        ) : null}

        <div
          className="crew-telemetry-marquee"
          aria-label="Crew manifest highlights"
        >
          <div ref={marqueeTrackRef} className="crew-telemetry-track">
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                className="crew-telemetry-group"
                aria-hidden={dupIdx === 1}
              >
                {CREW_MARQUEE_ITEMS.map((item, idx) => (
                  <span key={`${dupIdx}-${idx}`} className="crew-marquee-token">
                    <span>{item}</span>
                    <span className="crew-marquee-sep" aria-hidden="true">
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
