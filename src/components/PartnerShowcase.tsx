"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { SpaceStarfield } from "@/components/SpaceStarfield";
import { DecryptedText } from "@/components/crew/DecryptedText";
import { useLiquidVisorFilter } from "@/components/crew/LiquidVisorFilter";
import { SplitDisplayLines } from "@/components/crew/SplitDisplayLines";
import { TiltedHoloCard } from "@/components/crew/TiltedHoloCard";
import { SKYVEX_DATA } from "@/data/event";
import { SKYVEX_PARTNERS, type Partner } from "@/data/partners";

const PARTNERS_HEADLINE_LINES = [
  { text: "The people" },
  { text: "behind SKYVEX.", accentWord: "SKYVEX." },
] as const;

const MARQUEE_WORDS = [
  "CODING THINKER",
  "UNSTOP",
  "ACCMAN GROUP OF INSTITUTIONS",
  "CODING THINKER",
  "UNSTOP",
  "GROUND CONTROL // PARTNERS",
] as const;

function getPartnerAccent(id: string): string {
  if (id === "coding-thinker") return "#ff8a3d";
  if (id === "unstop") return "#2f7bff";
  return "#8b6eff";
}

function getPartnerRole(partner: Partner): string {
  if (partner.id === "coding-thinker") return "OFFICIAL PRIZE PARTNER";
  if (partner.id === "unstop") return "OFFICIAL REGISTRATION PLATFORM";
  return partner.category.toUpperCase();
}

export function PartnerShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const { filterId, FilterSvg, triggerWave } = useLiquidVisorFilter(
    "skyvex-partners-ripple"
  );

  const featuredPartners = SKYVEX_PARTNERS.filter(
    (partner) => partner.featured
  ).sort((a, b) => a.order - b.order);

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
      const headline = section.querySelector<HTMLElement>(".partners-headline");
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
            refreshPriority: -8,
            invalidateOnRefresh: true,
            onEnter: () => {
              headline
                .querySelector(".crew-word-wrap--accent")
                ?.classList.add("is-lit");
            },
          },
        });
      }

      gsap.from(".partners-holo-slot", {
        y: 28,
        opacity: 0,
        duration: 0.68,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".partners-cards-grid",
          start: "top 86%",
          once: true,
          refreshPriority: -8,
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
          refreshPriority: -8,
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

  if (featuredPartners.length === 0) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      id="partners-showcase"
      className="band-midnight partners-ground-section"
      aria-labelledby="partners-showcase-title"
    >
      {FilterSvg}

      <SpaceStarfield className="partners-starfield" />
      <div className="partners-blueprint-grid" aria-hidden="true" />

      <div className="section-container partners-section-container">
        <div className="partners-topbar">
          <div className="mission-chapter">
            <span className="beacon-dot" aria-hidden="true" />
            <p>09 &nbsp; / &nbsp; GROUND CONTROL</p>
          </div>

          <div className="partners-status-pill">
            <span className="partners-status-pulse" aria-hidden="true" />
            <DecryptedText
              text={`ALLIED NETWORK // ${String(SKYVEX_PARTNERS.length).padStart(2, "0")} CONFIRMED`}
              speedMs={24}
            />
          </div>
        </div>

        <div className="partners-heading-stack">
          <p className="section-kicker">
            <DecryptedText text="PARTNERS & SPONSORS" speedMs={28} />
          </p>
          <h2
            id="partners-showcase-title"
            className="display-h2 partners-headline"
            aria-label="The people behind SKYVEX."
          >
            <SplitDisplayLines lines={PARTNERS_HEADLINE_LINES} />
          </h2>
          <p className="section-intro-copy">
            Meet the organizations powering innovation at SKYVEX &rsquo;26.
          </p>
        </div>

        <div className="partners-cards-grid partners-holo-grid">
          {featuredPartners.map((partner) => {
            const accent = getPartnerAccent(partner.id);
            const roleLabel = getPartnerRole(partner);
            const targetHref =
              partner.id === "unstop"
                ? SKYVEX_DATA.unstopEventUrl || "https://unstop.com"
                : partner.website || "/partners";
            const isExternal = targetHref.startsWith("http");

            const cardBody = (
              <TiltedHoloCard
                accent={accent}
                maxTilt={7}
                onMouseEnter={() => triggerWave(true)}
                onMouseLeave={() => triggerWave(false)}
                dataMagnetic
                className="partner-highlight-card partner-holo-card"
              >
                <div className="partner-holo-meta">
                  <span className="partner-role-label" style={{ color: accent }}>
                    {roleLabel}
                  </span>
                  <span aria-hidden="true" className="partner-holo-arrow">
                    &#8599;
                  </span>
                </div>

                <div className="partner-lockup">
                  {partner.logo ? (
                    <div
                      className="partner-lockup-logo-frame"
                      style={{ filter: `url(#${filterId})` }}
                    >
                      <img
                        className="partner-lockup-logo"
                        src={partner.logo}
                        alt={partner.name}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  ) : null}

                  <div className="partner-lockup-text">
                    <p
                      className={
                        partner.logo
                          ? "partner-lockup-name"
                          : "partner-unstop-name"
                      }
                    >
                      {partner.name}
                    </p>
                    <p className="partner-holo-desc">{partner.description}</p>
                  </div>
                </div>
              </TiltedHoloCard>
            );

            return (
              <div key={partner.id} className="partners-holo-slot">
                {isExternal ? (
                  <a
                    className="partner-card-link"
                    href={targetHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {cardBody}
                  </a>
                ) : (
                  <Link className="partner-card-link" href={targetHref}>
                    {cardBody}
                  </Link>
                )}
              </div>
            );
          })}
        </div>

        <div
          className="partner-marquee-strip"
          aria-label="Featured SKYVEX '26 partners"
        >
          <div
            ref={marqueeTrackRef}
            className="partner-marquee-track-gsap"
            aria-hidden="true"
          >
            {[0, 1].map((dupIndex) => (
              <div key={dupIndex} className="partner-marquee-group-mission">
                {MARQUEE_WORDS.map((word, index) => (
                  <span
                    key={`${dupIndex}-${index}`}
                    className="partner-marquee-token"
                  >
                    <span className="partner-marquee-word">{word}</span>
                    <span className="partner-marquee-star">&#10022;</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
          <p className="sr-only" data-featured-partner-names>
            {`Featured partners: ${featuredPartners.map((p) => p.name).join(", ")}.`}
          </p>
        </div>

        <div className="partners-explore-row">
          <Link
            className="btn-primary"
            href="/partners"
            data-magnetic="true"
          >
            Explore all partners <span aria-hidden="true">&#8599;</span>
          </Link>
          <a
            className="btn-secondary"
            href={`mailto:${SKYVEX_DATA.contactEmail}?subject=SKYVEX%20'26%20Partnership`}
            data-magnetic="true"
          >
            Partner with SKYVEX <span aria-hidden="true">&#8599;</span>
          </a>
        </div>
      </div>
    </section>
  );
}
