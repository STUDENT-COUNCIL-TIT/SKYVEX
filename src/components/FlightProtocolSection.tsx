"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { RegistrationButton } from "@/components/RegistrationButton";
import { SpaceStarfield } from "@/components/SpaceStarfield";
import { DecryptedText } from "@/components/crew/DecryptedText";
import { useLiquidVisorFilter } from "@/components/crew/LiquidVisorFilter";
import { SplitDisplayLines } from "@/components/crew/SplitDisplayLines";
import { TiltedHoloCard } from "@/components/crew/TiltedHoloCard";
import { CREW_JUDGING_CRITERIA } from "@/data/crewManifest";

const PROTOCOL_HEADLINE_LINES = [
  { text: "Judging, rules" },
  { text: "& eligibility.", accentWord: "eligibility." },
] as const;

type RuleFilter = "all" | "code" | "submission" | "conduct";

const COMPETITION_RULES_DATA = [
  {
    num: "01",
    group: "code" as const,
    tag: "ORIGINAL CODE",
    text: "Write all product code during the 24-hour final. Open-source libraries, frameworks, public APIs, and UI kits are allowed. Old projects, purchased code, and copied code are grounds for disqualification.",
  },
  {
    num: "02",
    group: "code" as const,
    tag: "STARTER BOILERPLATE",
    text: "Declare any basic starter boilerplate, including authentication starters, at check-in.",
  },
  {
    num: "03",
    group: "code" as const,
    tag: "TEAM IP OWNERSHIP",
    text: "Teams own their projects. Sponsors or organizers acquire rights only through written agreement.",
  },
  {
    num: "04",
    group: "code" as const,
    tag: "AI ASSISTANTS",
    text: "AI coding assistants are allowed. Team members must be able to explain their product and implementation.",
  },
  {
    num: "05",
    group: "submission" as const,
    tag: "GITHUB CADENCE",
    text: "Use one public GitHub repository per team and commit at least once every three hours.",
  },
  {
    num: "06",
    group: "submission" as const,
    tag: "CHECKPOINTS",
    text: "Meet the public deployment checkpoint and final submission deadline. Late submissions are ineligible.",
  },
  {
    num: "07",
    group: "conduct" as const,
    tag: "GEAR & CONNECTIVITY",
    text: "Bring laptops, chargers, and extension boards. Campus Wi-Fi is provided. Teams should carry backup mobile data.",
  },
  {
    num: "08",
    group: "conduct" as const,
    tag: "CODE OF CONDUCT",
    text: "Respect fellow participants and event infrastructure. Harassment, plagiarism, cheating, and network tampering are grounds for disqualification.",
  },
] as const;

const ELIGIBILITY_ROWS = [
  [
    "Participants",
    "Full-time UG or PG students at recognized Indian institutions.",
  ],
  [
    "Team size",
    "3–4 members. Cross-college teams are welcome. Each participant may join one team.",
  ],
  [
    "Final attendance",
    "All members of shortlisted teams must attend the entire on-campus round.",
  ],
  [
    "Member changes",
    "Written organizer approval is required after shortlisting.",
  ],
  ["Identification", "Carry a college ID and government-issued photo ID."],
  ["Round 1", "Free."],
  [
    "Round 2",
    "₹350 per shortlisted participant, covering meals, participant kit, and campus arrangements.",
  ],
  ["Refunds", "Non-refundable unless organizers cancel the event."],
] as const;

const ENTRY_STEPS = [
  "Register on Unstop",
  "Submit your idea",
  "Check the shortlist",
  "Confirm your seat",
  "Build on campus",
] as const;

const PROTOCOL_MARQUEE_ITEMS = [
  "07 / FLIGHT PROTOCOL",
  "06 JUDGING CRITERIA",
  "TEAMS OWN THEIR PROJECTS",
  "COMMIT EVERY 3 HOURS ON GITHUB",
  "ROUND 1 FREE · ROUND 2 ₹350",
  "FULL RULEBOOK COMING SOON",
] as const;

export function FlightProtocolSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pathwayBarRef = useRef<HTMLDivElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);

  const [ruleFilter, setRuleFilter] = useState<RuleFilter>("all");
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const { filterId, FilterSvg, triggerWave } = useLiquidVisorFilter(
    "skyvex-protocol-ripple"
  );

  const visibleRules =
    ruleFilter === "all"
      ? COMPETITION_RULES_DATA
      : COMPETITION_RULES_DATA.filter((rule) => rule.group === ruleFilter);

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
      const headline = section.querySelector<HTMLElement>(".protocol-headline");
      if (headline) {
        gsap.from(headline.querySelectorAll(".crew-char"), {
          yPercent: 112,
          opacity: 0,
          duration: 0.62,
          stagger: 0.014,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: headline,
            start: "top 88%",
            once: true,
            refreshPriority: -6,
            invalidateOnRefresh: true,
            onEnter: () => {
              headline
                .querySelector(".crew-word-wrap--accent")
                ?.classList.add("is-lit");
            },
          },
        });
      }

      gsap.from(".protocol-criteria-slot", {
        y: 26,
        opacity: 0,
        duration: 0.62,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".protocol-criteria-grid",
          start: "top 86%",
          once: true,
          refreshPriority: -6,
          invalidateOnRefresh: true,
        },
      });

      gsap.from(".protocol-reveal-block", {
        y: 26,
        opacity: 0,
        duration: 0.68,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".protocol-rules-split",
          start: "top 86%",
          once: true,
          refreshPriority: -6,
          invalidateOnRefresh: true,
        },
      });

      if (pathwayBarRef.current) {
        gsap.fromTo(
          pathwayBarRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".protocol-pathway-wrap",
              start: "top 88%",
              end: "top 45%",
              scrub: 0.85,
              refreshPriority: -6,
              invalidateOnRefresh: true,
            },
          }
        );
      }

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
          refreshPriority: -6,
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
      id="guidelines"
      className="band-midnight protocol-section"
      aria-labelledby="protocol-title"
    >
      {FilterSvg}

      <SpaceStarfield className="protocol-starfield" />
      <div className="protocol-blueprint-grid" aria-hidden="true" />

      <div className="section-container protocol-section-container">
        <div className="protocol-topbar">
          <div className="mission-chapter">
            <span className="beacon-dot" aria-hidden="true" />
            <p>07 &nbsp; / &nbsp; FLIGHT PROTOCOL</p>
          </div>

          <div className="protocol-status-pill">
            <span className="protocol-status-pulse" aria-hidden="true" />
            <DecryptedText text="PROTOCOL // RULEBOOK COMING SOON" speedMs={24} />
          </div>
        </div>

        <div className="protocol-heading-stack">
          <p className="section-kicker">
            <DecryptedText text="06   /   RULES" speedMs={28} />
          </p>
          <h2
            id="protocol-title"
            className="display-h2 protocol-headline"
            aria-label="Judging, rules and eligibility."
          >
            <SplitDisplayLines lines={PROTOCOL_HEADLINE_LINES} />
          </h2>
        </div>

        {/* 6 Judging Criteria Holo Cards */}
        <div className="criteria-section-wrap">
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

        {/* Competition Rules with Framer Motion Filter + Sticky Vault Card */}
        <div className="protocol-rules-block">
          <LayoutGroup id="protocol-rule-filters">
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
                    onClick={() => {
                      setRuleFilter(id);
                      triggerWave(true);
                    }}
                    data-magnetic="true"
                  >
                    {selected ? (
                      <motion.span
                        layoutId="protocolRulePill"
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
              <AnimatePresence mode="popLayout">
                {visibleRules.map((rule) => (
                  <motion.li
                    key={rule.num}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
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

            <div className="protocol-reveal-block protocol-vault-wrap">
              <TiltedHoloCard
                accent="#ff8a3d"
                maxTilt={6}
                onMouseEnter={() => triggerWave(true)}
                onMouseLeave={() => triggerWave(false)}
                className="rulebook-card protocol-vault-card"
              >
                <span
                  className="protocol-vault-badge"
                  style={{ filter: `url(#${filterId})` }}
                >
                  OFFICIAL RULEBOOK
                </span>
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

        {/* Eligibility & Fees Holographic Matrix */}
        <div className="eligibility-wrap protocol-reveal-block">
          <h3 className="eligibility-heading">Eligibility &amp; fees</h3>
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

        {/* Interactive 5-Step Entry Pathway Flight Rail */}
        <div className="protocol-pathway-wrap">
          <div className="protocol-pathway-track" aria-hidden="true">
            <div ref={pathwayBarRef} className="protocol-pathway-fill" />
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

        {/* Velocity Telemetry Marquee */}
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
  );
}
