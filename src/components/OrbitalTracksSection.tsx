"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useRef, useState } from "react";
import { OrbitalPlanet } from "@/components/OrbitalPlanet";
import { RegistrationButton } from "@/components/RegistrationButton";
import { SpaceStarfield } from "@/components/SpaceStarfield";
import { DecryptedText } from "@/components/crew/DecryptedText";
import { useLiquidVisorFilter } from "@/components/crew/LiquidVisorFilter";
import { SplitDisplayLines } from "@/components/crew/SplitDisplayLines";
import { TiltedHoloCard } from "@/components/crew/TiltedHoloCard";
import { OrbitalTracksCanvas } from "@/components/tracks/OrbitalTracksCanvas";
import { SKYVEX_DATA } from "@/data/event";
import {
  ORBITAL_TRACKS,
  RECOGNITION_DESCRIPTIONS,
  TRACKS_MARQUEE_ITEMS,
  type OrbitalTrackSpec,
} from "@/data/orbitalTracks";

const TRACKS_HEADLINE_LINES = [
  { text: "Choose your" },
  { text: "track.", accentWord: "track." },
] as const;

interface TrackBentoCardProps {
  track: OrbitalTrackSpec;
  isSelected: boolean;
  maxTilt: number;
  filterId: string;
  onSelect: () => void;
  onHoverEnter: () => void;
  onHoverLeave: () => void;
}

function TrackBentoCard({
  track,
  isSelected,
  maxTilt,
  filterId,
  onSelect,
  onHoverEnter,
  onHoverLeave,
}: TrackBentoCardProps) {
  return (
    <div className="track-bento-slot">
      <TiltedHoloCard
        asButton
        active={isSelected}
        accent={track.accent}
        maxTilt={maxTilt}
        ariaPressed={isSelected}
        ariaLabel={`Track ${track.indexLabel}: ${track.title}`}
        onClick={onSelect}
        onMouseEnter={onHoverEnter}
        onMouseLeave={onHoverLeave}
        dataMagnetic
        className={`track-card-holo${
          track.featured ? " track-card--featured" : ""
        }`}
      >
        <div className="track-card-top-bar">
          <div
            className="track-planet-liquid-wrap"
            style={{ filter: `url(#${filterId})` }}
          >
            <OrbitalPlanet
              variant="track"
              sphereSrc={track.sphereSrc}
              bandsSrc={track.bandsSrc}
              ringSrc={track.ringSrc}
              moonSrc="/figma/8db19.svg"
            />
          </div>

          <div className="track-card-badges">
            {isSelected ? (
              <motion.span
                layoutId="activeTrackBeacon"
                className="track-locked-badge"
                style={{
                  borderColor: `${track.accent}88`,
                  color: track.accent,
                }}
                transition={{
                  type: "spring",
                  stiffness: 360,
                  damping: 30,
                }}
              >
                <span
                  className="track-locked-dot"
                  style={{ backgroundColor: track.accent }}
                  aria-hidden="true"
                />
                ACTIVE ORBIT
              </motion.span>
            ) : null}
            <div className="track-marker">
              <img
                className="track-icon"
                src={track.iconSrc}
                alt=""
                aria-hidden="true"
              />
              <span className="track-index">{track.indexLabel}</span>
            </div>
          </div>
        </div>

        <h3>{track.title}</h3>
        <p>{track.description}</p>

        <div className="track-card-pillars">
          {track.focusPillars.map((pillar) => (
            <span key={pillar}>{pillar}</span>
          ))}
        </div>
      </TiltedHoloCard>
    </div>
  );
}

export function OrbitalTracksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const { filterId, FilterSvg, triggerWave } = useLiquidVisorFilter(
    "skyvex-track-ripple"
  );

  const activeTrack = ORBITAL_TRACKS[activeIndex] ?? ORBITAL_TRACKS[0];

  const handleSelectTrack = useCallback(
    (index: number) => {
      const normalized =
        (index + ORBITAL_TRACKS.length) % ORBITAL_TRACKS.length;
      setActiveIndex(normalized);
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
      const headline = section.querySelector<HTMLElement>(".tracks-headline");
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
            refreshPriority: -2,
            invalidateOnRefresh: true,
            onEnter: () => {
              headline
                .querySelector(".crew-word-wrap--accent")
                ?.classList.add("is-lit");
            },
          },
        });
      }

      gsap.from(".tracks-reveal-item", {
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
          refreshPriority: -2,
          invalidateOnRefresh: true,
        },
      });

      gsap.from(".track-bento-slot", {
        y: 30,
        opacity: 0,
        scale: 0.96,
        duration: 0.66,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "#theme-grid",
          start: "top 86%",
          once: true,
          refreshPriority: -2,
          invalidateOnRefresh: true,
        },
      });

      gsap.from(".tracks-recognitions-shell", {
        y: 26,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".tracks-recognitions-shell",
          start: "top 88%",
          once: true,
          refreshPriority: -2,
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
          refreshPriority: -2,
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
      id="themes"
      className="band-midnight orbital-tracks-section"
      aria-labelledby="orbital-tracks-title"
    >
      {FilterSvg}

      <SpaceStarfield className="tracks-starfield" />
      <div className="tracks-blueprint-grid" aria-hidden="true" />

      <div className="section-container tracks-section-container">
        <div className="tracks-topbar">
          <div className="mission-chapter">
            <span className="beacon-dot" aria-hidden="true" />
            <p>03 &nbsp; / &nbsp; ORBITAL TRACKS</p>
          </div>

          <div className="tracks-status-pill">
            <span className="tracks-status-pulse" aria-hidden="true" />
            <DecryptedText
              text="05 SECTORS // CATALOGUE COMING SOON"
              speedMs={24}
            />
          </div>
        </div>

        <div className="tracks-heading-stack">
          <p className="section-kicker tracks-reveal-item">
            <DecryptedText text="02   /   INNOVATION TRACKS" speedMs={28} />
          </p>
          <h2
            id="orbital-tracks-title"
            className="display-h2 tracks-headline"
            aria-label="Choose your track."
          >
            <SplitDisplayLines lines={TRACKS_HEADLINE_LINES} />
          </h2>
          <p className="section-intro-copy tracks-intro-copy tracks-reveal-item">
            Pick a track, find a problem worth solving, and shape a solution
            around real users. The full problem statement catalogue will be
            announced soon.
          </p>
        </div>

        <div className="tracks-observatory tracks-reveal-item">
          <div className="tracks-planet-stage">
            <div className="tracks-planet-hud-top" aria-hidden="true">
              <span>PLANETARY SECTOR SCANNER</span>
              <DecryptedText
                text={activeTrack.coordinates}
                triggerKey={activeTrack.id}
                speedMs={18}
              />
            </div>

            <OrbitalTracksCanvas
              activeIndex={activeIndex}
              primaryColor={activeTrack.accent}
              secondaryColor={activeTrack.secondary}
            />

            <div className="tracks-planet-hud-bottom">
              <div
                className="tracks-orbit-pips"
                role="group"
                aria-label="Select track orbit"
              >
                {ORBITAL_TRACKS.map((track, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      className={`tracks-orbit-pip${isActive ? " is-active" : ""}`}
                      style={
                        isActive
                          ? ({
                              borderColor: track.accent,
                              color: track.accent,
                            } as React.CSSProperties)
                          : undefined
                      }
                      onClick={() => handleSelectTrack(idx)}
                      aria-label={`Orbit ${track.indexLabel}: ${track.title}`}
                      aria-pressed={isActive}
                      data-magnetic="true"
                    >
                      {track.indexLabel}
                    </button>
                  );
                })}
              </div>
              <span className="tracks-orbit-hud-hint" aria-hidden="true">
                LIVE GLSL EXOPLANET
              </span>
            </div>
          </div>

          <div className="tracks-inspector">
            <LayoutGroup id="tracks-inspector-rail">
              <div
                className="tracks-selector-rail"
                role="tablist"
                aria-label="Select innovation track"
              >
                {ORBITAL_TRACKS.map((track, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`track-inspector-panel-${track.id}`}
                      className={`tracks-rail-btn${selected ? " is-selected" : ""}`}
                      onClick={() => handleSelectTrack(idx)}
                      data-magnetic="true"
                    >
                      {selected ? (
                        <motion.span
                          layoutId="trackRailPill"
                          className="tracks-rail-pill"
                          style={{ background: track.accent }}
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                        />
                      ) : null}
                      <span className="tracks-rail-btn-inner">
                        <small>{track.indexLabel}</small>
                        <span>{track.shortName}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTrack.id}
                id={`track-inspector-panel-${activeTrack.id}`}
                role="tabpanel"
                className="tracks-inspector-panel"
                initial={{ opacity: 0, y: 10, clipPath: "inset(0 8% 0 0)" }}
                animate={{ opacity: 1, y: 0, clipPath: "inset(0 0% 0 0)" }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="tracks-inspector-head">
                  <div className="tracks-inspector-badge-group">
                    <img
                      className="tracks-inspector-icon"
                      src={activeTrack.iconSrc}
                      alt=""
                      aria-hidden="true"
                    />
                    <span
                      className="tracks-inspector-sector"
                      style={{ color: activeTrack.accent }}
                    >
                      <DecryptedText
                        text={activeTrack.sectorCode}
                        triggerKey={activeTrack.id}
                        speedMs={18}
                      />
                    </span>
                  </div>
                  <span className="tracks-catalogue-badge">
                    PROBLEM STATEMENTS · SOON
                  </span>
                </div>

                <h3>{activeTrack.title}</h3>
                <p className="tracks-inspector-desc">
                  {activeTrack.description}
                </p>

                <div
                  className="tracks-pillars-row"
                  aria-label="Track focus pillars"
                >
                  {activeTrack.focusPillars.map((pillar) => (
                    <span
                      key={pillar}
                      className="tracks-pillar-chip"
                      style={{ borderColor: `${activeTrack.accent}44` }}
                    >
                      <span
                        className="tracks-pillar-dot"
                        style={{ backgroundColor: activeTrack.accent }}
                        aria-hidden="true"
                      />
                      {pillar}
                    </span>
                  ))}
                </div>

                <div className="tracks-inspector-footer">
                  <div className="tracks-inspector-cta">
                    <RegistrationButton label={"REGISTER ON UNSTOP \u2197"} />
                    <a
                      className="btn-secondary"
                      href="#rounds"
                      data-magnetic="true"
                    >
                      See flight stages <span aria-hidden="true">&#8595;</span>
                    </a>
                  </div>

                  <div className="tracks-step-controls">
                    <button
                      type="button"
                      className="about-dock-step-btn"
                      aria-label="Previous innovation track"
                      data-magnetic="true"
                      onClick={() => handleSelectTrack(activeIndex - 1)}
                    >
                      &#8592;
                    </button>
                    <button
                      type="button"
                      className="about-dock-step-btn"
                      aria-label="Next innovation track"
                      data-magnetic="true"
                      onClick={() => handleSelectTrack(activeIndex + 1)}
                    >
                      &#8594;
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <LayoutGroup id="tracks-bento-cards">
          <div id="theme-grid" className="tracks-bento">
            <div className="tracks-row-top">
              {ORBITAL_TRACKS.slice(0, 2).map((track, idx) => (
                <TrackBentoCard
                  key={track.id}
                  track={track}
                  isSelected={idx === activeIndex}
                  maxTilt={7}
                  filterId={filterId}
                  onSelect={() => handleSelectTrack(idx)}
                  onHoverEnter={() => {
                    setActiveIndex(idx);
                    triggerWave(true);
                  }}
                  onHoverLeave={() => triggerWave(false)}
                />
              ))}
            </div>

            <div className="tracks-row-bottom">
              {ORBITAL_TRACKS.slice(2).map((track, sliceIdx) => {
                const idx = sliceIdx + 2;
                return (
                  <TrackBentoCard
                    key={track.id}
                    track={track}
                    isSelected={idx === activeIndex}
                    maxTilt={8}
                    filterId={filterId}
                    onSelect={() => handleSelectTrack(idx)}
                    onHoverEnter={() => {
                      setActiveIndex(idx);
                      triggerWave(true);
                    }}
                    onHoverLeave={() => triggerWave(false)}
                  />
                );
              })}
            </div>
          </div>
        </LayoutGroup>

        <div className="tracks-recognitions-shell">
          <div className="recognitions-panel recognitions-panel--holo">
            <div className="recognitions-header">
              <div>
                <p className="section-kicker">MISSION DISTINCTIONS</p>
                <h3>Special recognitions</h3>
              </div>
              <span className="recognitions-meta-tag">
                VALUES &amp; CHALLENGES TO BE CONFIRMED
              </span>
            </div>

            <div id="recognition-list" className="recognitions-cards-grid">
              {SKYVEX_DATA.specialRecognitions.map((item, idx) => {
                const accent =
                  idx === 0 ? "#ff8a3d" : idx === 1 ? "#2f7bff" : "#8b6eff";
                return (
                  <TiltedHoloCard
                    key={item}
                    accent={accent}
                    maxTilt={6}
                    className="recognition-holo-card"
                  >
                    <span
                      className="recognition-code"
                      style={{ color: accent }}
                    >
                      {`AWARD // 0${idx + 1}`}
                    </span>
                    <strong>{item}</strong>
                    <p>{RECOGNITION_DESCRIPTIONS[item] ?? ""}</p>
                  </TiltedHoloCard>
                );
              })}
            </div>

            <div className="recognitions-footer-notes">
              <p className="recognitions-note">
                Bring your own idea within one of these five tracks. The
                complete problem statement catalogue is coming soon.
              </p>
              <p className="recognitions-micro">
                Cash values and sponsor challenge tracks to be confirmed.
              </p>
            </div>
          </div>
        </div>

        <div
          className="tracks-telemetry-marquee"
          aria-label="Innovation track sectors"
        >
          <div ref={marqueeTrackRef} className="tracks-telemetry-track">
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                className="tracks-telemetry-group"
                aria-hidden={dupIdx === 1}
              >
                {TRACKS_MARQUEE_ITEMS.map((item, idx) => (
                  <span
                    key={`${dupIdx}-${idx}`}
                    className="tracks-marquee-token"
                  >
                    <span>{item}</span>
                    <span className="tracks-marquee-sep" aria-hidden="true">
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
