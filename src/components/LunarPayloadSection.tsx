"use client";

import { LayoutGroup, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { SpaceStarfield } from "@/components/SpaceStarfield";
import { DecryptedText } from "@/components/crew/DecryptedText";
import { useLiquidVisorFilter } from "@/components/crew/LiquidVisorFilter";
import { SplitDisplayLines } from "@/components/crew/SplitDisplayLines";
import { TiltedHoloCard } from "@/components/crew/TiltedHoloCard";
import { LunarPayloadCanvas } from "@/components/prizes/LunarPayloadCanvas";
import { SKYVEX_DATA } from "@/data/event";

interface PodiumSpec {
  readonly id: string;
  readonly placeLabel: string;
  readonly title: string;
  readonly amount: string;
  readonly sharePct: number;
  readonly variantClass: string;
  readonly litDots: number;
  readonly accent: string;
  readonly previewSrc: string;
  readonly note: string;
}

const PODIUM_SPECS: readonly PodiumSpec[] = [
  {
    id: "place-02",
    placeLabel: "PLACE 02",
    title: "1st runner-up",
    amount: "₹25,000",
    sharePct: 25,
    variantClass: "podium-card--second",
    litDots: 2,
    accent: "#2f7bff",
    previewSrc: "/mission/planet-02.webp",
    note: "Awarded to the 1st runner-up team at the finale.",
  },
  {
    id: "place-01",
    placeLabel: "PLACE 01",
    title: "Winner",
    amount: "₹50,000",
    sharePct: 50,
    variantClass: "podium-card--first",
    litDots: 3,
    accent: "#ff8a3d",
    previewSrc: "/mission/planet-05.webp",
    note: "Top cash prize for the winning SKYVEX '26 build.",
  },
  {
    id: "place-03",
    placeLabel: "PLACE 03",
    title: "2nd runner-up",
    amount: "₹11,000",
    sharePct: 11,
    variantClass: "podium-card--third",
    litDots: 1,
    accent: "#8b6eff",
    previewSrc: "/mission/planet-04.webp",
    note: "Awarded to the 2nd runner-up team at the finale.",
  },
];

const PRIZES_HEADLINE_LINES = [
  { text: "prize pool.", accentWord: "pool." },
] as const;

export function LunarPayloadSection({
  prizePartnerName,
}: {
  prizePartnerName: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const amountRef = useRef<HTMLParagraphElement>(null);
  const backdropRef = useRef<HTMLImageElement>(null);

  const [activeTierIdx, setActiveTierIdx] = useState(1);
  const { filterId, FilterSvg, triggerWave } = useLiquidVisorFilter(
    "skyvex-lunar-ripple"
  );

  const activeTier = PODIUM_SPECS[activeTierIdx] ?? PODIUM_SPECS[1];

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
      if (backdropRef.current) {
        gsap.fromTo(
          backdropRef.current,
          { y: 72, scale: 1.08 },
          {
            y: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 95%",
              end: "center center",
              scrub: 1,
              refreshPriority: -7,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      const headline = section.querySelector<HTMLElement>(".prizes-sub-headline");
      if (headline) {
        gsap.from(headline.querySelectorAll(".crew-char"), {
          yPercent: 112,
          opacity: 0,
          duration: 0.62,
          stagger: 0.018,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: headline,
            start: "top 88%",
            once: true,
            refreshPriority: -7,
            invalidateOnRefresh: true,
            onEnter: () => {
              headline
                .querySelector(".crew-word-wrap--accent")
                ?.classList.add("is-lit");
            },
          },
        });
      }

      const amountEl = amountRef.current;
      if (amountEl) {
        const counter = { value: 0 };
        gsap.to(counter, {
          value: 100000,
          duration: 1.45,
          ease: "power3.out",
          scrollTrigger: {
            trigger: amountEl,
            start: "top 88%",
            once: true,
            refreshPriority: -7,
            invalidateOnRefresh: true,
          },
          onUpdate: () => {
            const val = Math.round(counter.value);
            amountEl.textContent = `₹${val.toLocaleString("en-IN")}`;
          },
          onComplete: () => {
            amountEl.textContent = SKYVEX_DATA.prizePool;
          },
        });
      }

      gsap.from(".prizes-podium-slot", {
        y: 36,
        opacity: 0,
        duration: 0.72,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "#award-list",
          start: "top 86%",
          once: true,
          refreshPriority: -7,
          invalidateOnRefresh: true,
        },
      });
    }, section);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="prizes"
      className="prizes-band prizes-lunar-section"
      aria-labelledby="rewards-title"
    >
      {FilterSvg}

      <SpaceStarfield className="prizes-starfield" />

      <img
        ref={backdropRef}
        className="lunar-backdrop"
        src="/figma/95755.svg"
        alt=""
        aria-hidden="true"
      />

      <div className="section-container prizes-inner">
        <div className="prizes-topbar">
          <div className="mission-chapter">
            <span className="beacon-dot" aria-hidden="true" />
            <p>08 &nbsp; / &nbsp; LUNAR PAYLOAD</p>
          </div>

          <div className="prizes-partner-pill">
            <span className="prizes-partner-dot" aria-hidden="true" />
            <DecryptedText
              text={`PRIZE PARTNER // ${prizePartnerName.toUpperCase()}`}
              speedMs={24}
            />
          </div>
        </div>

        {/* Hero Split: Prize Pool Headline + 3D Moon */}
        <div className="prizes-hero-grid">
          <div className="prize-pool-headline">
            <p className="section-kicker">
              <DecryptedText text="07   /   REWARDS" speedMs={28} />
            </p>
            <p
              ref={amountRef}
              id="rewards-title"
              className="prize-pool-amount"
            >
              {SKYVEX_DATA.prizePool}
            </p>
            <p
              className="prize-pool-sub prizes-sub-headline"
              aria-label="prize pool."
            >
              <SplitDisplayLines lines={PRIZES_HEADLINE_LINES} />
            </p>

            {/* Interactive Payload Allocation Bar */}
            <div className="prizes-allocation-deck">
              <div className="prizes-allocation-meta">
                <span>ACTIVE TIER // {activeTier.title.toUpperCase()}</span>
                <span style={{ color: activeTier.accent }}>
                  {activeTier.amount} ({activeTier.sharePct}% OF POOL)
                </span>
              </div>
              <div className="prizes-allocation-bar" aria-hidden="true">
                <span
                  className="prizes-alloc-seg prizes-alloc-seg--1"
                  style={{ opacity: activeTierIdx === 1 ? 1 : 0.45 }}
                />
                <span
                  className="prizes-alloc-seg prizes-alloc-seg--2"
                  style={{ opacity: activeTierIdx === 0 ? 1 : 0.45 }}
                />
                <span
                  className="prizes-alloc-seg prizes-alloc-seg--3"
                  style={{ opacity: activeTierIdx === 2 ? 1 : 0.45 }}
                />
                <span className="prizes-alloc-seg prizes-alloc-seg--unalloc" />
              </div>
              <p className="prizes-allocation-note">{activeTier.note}</p>
            </div>
          </div>

          <div className="prizes-moon-stage">
            <LunarPayloadCanvas
              activeTier={activeTierIdx}
              accentColor={activeTier.accent}
            />
            <div className="prizes-moon-hud" aria-hidden="true">
              <span>LUNAR ORBIT PAYLOAD</span>
              <span>{activeTier.placeLabel}</span>
            </div>
          </div>
        </div>

        {/* 3 Interactive 3D Podium Holo Cards */}
        <LayoutGroup id="prizes-podium-cards">
          <div id="award-list" className="prize-podium prizes-holo-podium">
            {PODIUM_SPECS.map((tier, idx) => {
              const isSelected = idx === activeTierIdx;
              return (
                <div
                  key={tier.id}
                  className={`prizes-podium-slot ${tier.variantClass}`}
                >
                  <TiltedHoloCard
                    asButton
                    active={isSelected}
                    accent={tier.accent}
                    maxTilt={8}
                    ariaPressed={isSelected}
                    ariaLabel={`${tier.placeLabel} ${tier.title}: ${tier.amount}`}
                    onClick={() => {
                      setActiveTierIdx(idx);
                      triggerWave(true);
                    }}
                    onMouseEnter={() => {
                      setActiveTierIdx(idx);
                      triggerWave(true);
                    }}
                    onMouseLeave={() => triggerWave(false)}
                    dataMagnetic
                    className={`podium-card podium-holo-card ${tier.variantClass}`}
                  >
                    <div className="podium-holo-top">
                      <div className="podium-dots" aria-hidden="true">
                        {[0, 1, 2].map((dotIdx) => (
                          <span
                            key={dotIdx}
                            className={
                              dotIdx < tier.litDots
                                ? "beacon-dot"
                                : "beacon-dot beacon-dot--muted"
                            }
                            style={
                              dotIdx < tier.litDots
                                ? { backgroundColor: tier.accent }
                                : undefined
                            }
                          />
                        ))}
                      </div>
                      {isSelected ? (
                        <motion.span
                          layoutId="activePodiumBeacon"
                          className="podium-locked-badge"
                          style={{
                            borderColor: `${tier.accent}88`,
                            color: tier.accent,
                          }}
                          transition={{
                            type: "spring",
                            stiffness: 360,
                            damping: 30,
                          }}
                        >
                          LOCKED
                        </motion.span>
                      ) : (
                        <span
                          className="podium-share-pill"
                          style={{ filter: `url(#${filterId})` }}
                        >
                          {tier.sharePct}%
                        </span>
                      )}
                    </div>

                    <p className="podium-place">{tier.placeLabel}</p>
                    <p className="podium-title">{tier.title}</p>
                    <p
                      className="podium-amount"
                      style={{
                        color: tier.id === "place-01" ? "#ff8a3d" : tier.accent,
                      }}
                    >
                      {tier.amount}
                    </p>
                  </TiltedHoloCard>
                </div>
              );
            })}
          </div>
        </LayoutGroup>

        <p className="pool-note">
          The published podium amounts total ₹86,000. The remaining ₹14,000 has
          no announced allocation.
        </p>
      </div>
    </section>
  );
}
