"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import gsap from "gsap";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { RegistrationButton } from "@/components/RegistrationButton";
import { SpaceStarfield } from "@/components/SpaceStarfield";
import { DecryptedText } from "@/components/crew/DecryptedText";
import { SplitDisplayLines } from "@/components/crew/SplitDisplayLines";
import { TiltedHoloCard } from "@/components/crew/TiltedHoloCard";
import { CREW_JUDGING_CRITERIA } from "@/data/crewManifest";
import { SKYVEX_DATA } from "@/data/event";
import {
  COMPETITION_RULES_DATA,
  ELIGIBILITY_ROWS,
  ENTRY_STEPS,
  PROTOCOL_MARQUEE_ITEMS,
  type RuleFilter,
} from "@/data/guidelines";
import { RECOGNITION_DESCRIPTIONS } from "@/data/orbitalTracks";
import { useScrollMarquee } from "@/lib/useScrollMarquee";
import { prefersReducedMotion } from "@/lib/viewportSignals";

const GUIDELINES_HEADLINE = [
  { text: "Mission Rules," },
  { text: "Eligibility & Awards.", accentWord: "Awards." },
] as const;

export function GuidelinesExperience() {
  const mainRef = useRef<HTMLElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);

  const [ruleFilter, setRuleFilter] = useState<RuleFilter>("all");
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  useScrollMarquee(mainRef, marqueeTrackRef, 30);

  const visibleRules =
    ruleFilter === "all"
      ? COMPETITION_RULES_DATA
      : COMPETITION_RULES_DATA.filter((rule) => rule.group === ruleFilter);

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;
    if (prefersReducedMotion()) {
      root.querySelector(".crew-word-wrap--accent")?.classList.add("is-lit");
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from(".guidelines-hero .crew-char", {
        yPercent: 112,
        opacity: 0,
        duration: 0.56,
        stagger: 0.04,
        ease: "power3.out",
        clearProps: "transform,opacity",
        onComplete: () => {
          root
            .querySelector(".guidelines-hero .crew-word-wrap--accent")
            ?.classList.add("is-lit");
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <main ref={mainRef} id="main" className="guidelines-page-main" tabIndex={-1}>
      <section
        className="band-midnight protocol-section guidelines-hero"
        aria-labelledby="guidelines-page-title"
      >
        <SpaceStarfield className="protocol-starfield" />
        <div className="protocol-blueprint-grid" aria-hidden="true" />

        <div className="section-container protocol-section-container">
          <div className="protocol-topbar">
            <div className="mission-chapter">
              <span className="beacon-dot" aria-hidden="true" />
              <p>07 &nbsp; / &nbsp; MISSION GUIDELINES</p>
            </div>

            <div className="protocol-status-pill">
              <span className="protocol-status-pulse" aria-hidden="true" />
              <DecryptedText
                text="HANDBOOK // RULES, ELIGIBILITY & DISTINCTIONS"
                speedMs={24}
              />
            </div>
          </div>

          <div className="protocol-heading-stack">
            <p className="section-kicker">
              <DecryptedText text="SKYVEX ’26 · FLIGHT HANDBOOK" speedMs={24} />
            </p>
            <h1
              id="guidelines-page-title"
              className="display-h2 protocol-headline"
              aria-label="Mission Rules, Eligibility and Awards."
            >
              <SplitDisplayLines lines={GUIDELINES_HEADLINE} />
            </h1>
            <p className="section-intro-copy guidelines-lead">
              Everything teams need before takeoff: official competition rules,
              eligibility &amp; fee requirements, on-campus entry pathway,
              judging weights, and special mission distinctions.
            </p>
          </div>

          <div className="guidelines-quick-pills" aria-label="Jump to section">
            <a href="#rules">01 Competition Rules</a>
            <a href="#eligibility">02 Eligibility &amp; Fees</a>
            <a href="#entry-pathway">03 Entry Pathway</a>
            <a href="#recognitions">04 Special Recognitions</a>
            <a href="#criteria">05 Judging Criteria</a>
          </div>

          {/* 01 Competition Rules */}
          <div id="rules" className="protocol-rules-block guidelines-anchor-block">
            <h2 className="guidelines-section-subhead">Competition Rules</h2>
            <LayoutGroup id="guidelines-rule-filters">
              <div
                className="crew-mode-tablist"
                role="tablist"
                aria-label="Filter competition rules"
              >
                {(
                  [
                    ["all", "All Rules (08)"],
                    ["code", "Code & AI"],
                    ["submission", "GitHub & Deploy"],
                    ["conduct", "Logistics & Conduct"],
                  ] as const
                ).map(([id, label]) => {
                  const selected = ruleFilter === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      className={`crew-mode-tab${selected ? " is-selected" : ""}`}
                      onClick={() => setRuleFilter(id)}
                      data-magnetic="true"
                    >
                      {selected ? (
                        <motion.span
                          layoutId="guidelinesRulePill"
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

            <div className="rules-split protocol-rules-split">
              <ol className="rule-list protocol-rule-list">
                <AnimatePresence mode="wait">
                  {visibleRules.map((rule) => (
                    <motion.li
                      key={rule.num}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="protocol-rule-row"
                    >
                      <span className="rule-num">{rule.num}</span>
                      <div className="protocol-rule-body">
                        <span className="protocol-rule-tag">{rule.tag}</span>
                        <span className="rule-text">{rule.text}</span>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ol>

              <div className="protocol-vault-wrap">
                <TiltedHoloCard
                  accent="#ff8a3d"
                  maxTilt={6}
                  className="rulebook-card protocol-vault-card"
                >
                  <span className="protocol-vault-badge">OFFICIAL RULEBOOK</span>
                  <strong>Full rulebook coming soon</strong>
                  <p>
                    Detailed scoring weights and submission guidelines will be
                    shared with shortlisted teams ahead of Round 2.
                  </p>
                  <div className="protocol-vault-cta">
                    <RegistrationButton label={"REGISTER TEAM \u2197"} />
                  </div>
                </TiltedHoloCard>
              </div>
            </div>
          </div>

          {/* 02 Eligibility & Fees */}
          <div id="eligibility" className="eligibility-wrap guidelines-anchor-block">
            <h2 className="eligibility-heading">Eligibility &amp; fees</h2>
            <div className="eligibility-table protocol-eligibility-table">
              {ELIGIBILITY_ROWS.map(([label, detail], idx) => (
                <div key={label} className="eligibility-row protocol-elig-row">
                  <div className="eligibility-key">
                    <span className="protocol-elig-idx">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    {label}
                  </div>
                  <div className="eligibility-val">{detail}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 03 Entry Pathway */}
          <div id="entry-pathway" className="protocol-pathway-wrap guidelines-anchor-block">
            <h2 className="guidelines-section-subhead">5-Step Entry Pathway</h2>
            <div className="protocol-pathway-track" aria-hidden="true">
              <div
                className="protocol-pathway-fill"
                style={{
                  transform: `scaleX(${(activeStepIdx + 1) / ENTRY_STEPS.length})`,
                }}
              />
            </div>

            <div className="entry-pathway protocol-entry-pathway">
              {ENTRY_STEPS.map((step, index) => {
                const isActive = index === activeStepIdx;
                return (
                  <button
                    key={step}
                    type="button"
                    className={`protocol-step-node${isActive ? " is-active" : ""}`}
                    onClick={() => setActiveStepIdx(index)}
                    data-magnetic="true"
                  >
                    <span className="protocol-step-num">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="protocol-step-label">{step}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 04 Mission Distinctions / Special Recognitions */}
          <div
            id="recognitions"
            className="tracks-recognitions-shell guidelines-anchor-block"
          >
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

          {/* 05 Judging Criteria */}
          <div id="criteria" className="criteria-section-wrap guidelines-anchor-block">
            <h2 className="guidelines-section-subhead">Evaluation Criteria</h2>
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
              Organizers share scoring weights with shortlisted teams before
              Round 2. Judges&rsquo; decisions are final.
            </p>
          </div>

          <div className="guidelines-footer-actions">
            <Link className="btn-primary" href="/faq" data-magnetic="true">
              Read Frequently Asked Questions &#8599;
            </Link>
            <Link className="btn-secondary" href="/" data-magnetic="true">
              &#8592; Return to Main Page
            </Link>
          </div>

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
    </main>
  );
}
