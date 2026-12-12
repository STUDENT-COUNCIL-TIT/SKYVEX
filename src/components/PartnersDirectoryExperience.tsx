"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import gsap from "gsap";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SpaceStarfield } from "@/components/SpaceStarfield";
import { DecryptedText } from "@/components/crew/DecryptedText";
import { useLiquidVisorFilter } from "@/components/crew/LiquidVisorFilter";
import { SplitDisplayLines } from "@/components/crew/SplitDisplayLines";
import { TiltedHoloCard } from "@/components/crew/TiltedHoloCard";
import { SKYVEX_DATA } from "@/data/event";
import {
  SKYVEX_PARTNERS,
  SKYVEX_PARTNER_CATEGORIES,
} from "@/data/partners";

const PARTNERS_DIR_HEADLINE = [
  { text: "Meet our" },
  { text: "Partners.", accentWord: "Partners." },
] as const;

export function PartnersDirectoryExperience() {
  const mainRef = useRef<HTMLElement>(null);
  const [filterMode, setFilterMode] = useState<"active" | "all">("all");
  const { filterId, FilterSvg, triggerWave } = useLiquidVisorFilter(
    "skyvex-partners-dir-ripple"
  );

  const categoriesToRender =
    filterMode === "active"
      ? SKYVEX_PARTNER_CATEGORIES.filter((cat) =>
          SKYVEX_PARTNERS.some((p) => p.category === cat)
        )
      : SKYVEX_PARTNER_CATEGORIES;

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.querySelector(".crew-word-wrap--accent")?.classList.add("is-lit");
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from(".partners-page-hero .crew-char", {
        yPercent: 112,
        opacity: 0,
        duration: 0.65,
        stagger: 0.018,
        ease: "power3.out",
        clearProps: "transform,opacity",
        onComplete: () => {
          root
            .querySelector(".partners-page-hero .crew-word-wrap--accent")
            ?.classList.add("is-lit");
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <main ref={mainRef} id="main" className="partners-directory" tabIndex={-1}>
      {FilterSvg}

      <section
        className="partners-page-hero"
        aria-labelledby="partners-page-title"
      >
        <SpaceStarfield className="partners-starfield" />

        <div className="partners-page-hero-inner">
          <div className="mission-chapter">
            <span className="beacon-dot" aria-hidden="true" />
            <p>09 &nbsp; / &nbsp; GROUND CONTROL</p>
          </div>

          <p className="section-kicker">
            <DecryptedText
              text="SKYVEX ’26 · IN GOOD COMPANY"
              speedMs={24}
            />
          </p>

          <h1 id="partners-page-title" className="partners-dir-title" aria-label="Meet our Partners.">
            <SplitDisplayLines lines={PARTNERS_DIR_HEADLINE} />
          </h1>

          <p className="partners-dir-intro">
            Discover the organizations powering innovation, platform tooling,
            and student startup prizes at SKYVEX &rsquo;26.
          </p>

          <div className="partners-dir-controls">
            <LayoutGroup id="partners-dir-filter">
              <div
                className="crew-mode-tablist"
                role="tablist"
                aria-label="Filter partner categories"
              >
                {(
                  [
                    ["all", `All Categories (${SKYVEX_PARTNER_CATEGORIES.length})`],
                    ["active", `Confirmed Partners (${SKYVEX_PARTNERS.length})`],
                  ] as const
                ).map(([id, label]) => {
                  const selected = filterMode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      className={`crew-mode-tab${selected ? " is-selected" : ""}`}
                      onClick={() => {
                        setFilterMode(id);
                        triggerWave(true);
                      }}
                      data-magnetic="true"
                    >
                      {selected ? (
                        <motion.span
                          layoutId="partnerFilterPill"
                          className="crew-mode-pill"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                        />
                      ) : null}
                      <span className="crew-mode-tab-label">{label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            <Link
              className="btn-secondary"
              href="/#partners-showcase"
              data-magnetic="true"
            >
              &#8592; Back to mission overview
            </Link>
          </div>
        </div>

        <span className="partners-hero-mark" aria-hidden="true">
          S<span>/</span>26
        </span>
      </section>

      <div
        id="partner-categories"
        className="partner-categories"
        aria-live="polite"
      >
        <AnimatePresence mode="popLayout">
          {categoriesToRender.map((categoryName) => {
            const categoryPartners = SKYVEX_PARTNERS.filter(
              (partner) => partner.category === categoryName
            ).sort((a, b) => a.order - b.order);

            return (
              <motion.section
                key={categoryName}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28 }}
                className="partner-category-section"
              >
                <div className="partner-category-heading">
                  <h2>{categoryName}</h2>
                  <span>
                    {String(categoryPartners.length).padStart(2, "0")}
                  </span>
                </div>

                {categoryPartners.length ? (
                  <div className="partner-directory-grid">
                    {categoryPartners.map((partner) => (
                      <TiltedHoloCard
                        key={partner.id}
                        accent={
                          partner.id === "coding-thinker"
                            ? "#ff8a3d"
                            : "#2f7bff"
                        }
                        maxTilt={7}
                        onMouseEnter={() => triggerWave(true)}
                        onMouseLeave={() => triggerWave(false)}
                        dataMagnetic
                        className="partner-directory-card"
                      >
                        <div
                          className="partner-directory-logo"
                          style={{ filter: `url(#${filterId})` }}
                        >
                          {partner.logo ? (
                            <img
                              src={partner.logo}
                              alt={`${partner.name} logo`}
                              loading="lazy"
                            />
                          ) : (
                            <span
                              className="partner-directory-text-mark"
                              aria-label={`${partner.name}; logo not provided`}
                            >
                              {partner.name}
                            </span>
                          )}
                        </div>
                        <p className="partner-directory-category">
                          {partner.category}
                        </p>
                        <h3>{partner.name}</h3>
                        <p className="partner-directory-description">
                          {partner.description}
                        </p>
                        {partner.website ? (
                          <a
                            className="partner-website"
                            href={partner.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Visit ${partner.name} website`}
                          >
                            Visit website &#8599;
                          </a>
                        ) : null}
                      </TiltedHoloCard>
                    ))}
                  </div>
                ) : (
                  <p className="partner-category-pending">
                    Organizations in this category will be listed once
                    confirmed.
                  </p>
                )}
              </motion.section>
            );
          })}
        </AnimatePresence>
      </div>

      <section className="partners-contact">
        <p className="section-kicker">GROW WITH US</p>
        <h2>Interested in partnering?</h2>
        <a
          className="btn-primary"
          href={`mailto:${SKYVEX_DATA.contactEmail}?subject=SKYVEX%20'26%20Partnership`}
          data-magnetic="true"
        >
          Contact the Student Council <span aria-hidden="true">→</span>
        </a>
      </section>
    </main>
  );
}
