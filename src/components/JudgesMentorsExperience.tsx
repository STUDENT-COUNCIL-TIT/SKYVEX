"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PeopleCard } from "@/components/PeopleCard";
import { RegistrationButton } from "@/components/RegistrationButton";
import { SpaceStarfield } from "@/components/SpaceStarfield";
import { CrewConstellationCanvas } from "@/components/crew/CrewConstellationCanvas";
import { DecryptedText } from "@/components/crew/DecryptedText";
import { useLiquidVisorFilter } from "@/components/crew/LiquidVisorFilter";
import { SplitDisplayLines } from "@/components/crew/SplitDisplayLines";
import { TiltedHoloCard } from "@/components/crew/TiltedHoloCard";
import { VisorArtwork } from "@/components/crew/VisorArtwork";
import {
  CREW_JUDGING_CRITERIA,
  JUDGE_DOSSIER_SLOTS,
  MENTOR_DOSSIER_SLOTS,
  type ClassifiedSlotSpec,
} from "@/data/crewManifest";
import { SKYVEX_PEOPLE, type PersonProfile } from "@/data/people";

type DirectoryFilter = "all" | "judges" | "mentors";

const DIRECTORY_HEADLINE_LINES = [
  { text: "Judges &" },
  { text: "Mentors.", accentWord: "Mentors." },
] as const;

function ClassifiedVisorCard({
  slot,
  filterId,
  onWave,
}: {
  slot: ClassifiedSlotSpec;
  filterId: string;
  onWave: (entering: boolean) => void;
}) {
  const previewSrc =
    slot.visorVariant === "alpha"
      ? "/hero/astronaut-preview.webp"
      : slot.visorVariant === "beta"
        ? "/mission/planet-03.webp"
        : "/mission/planet-04.webp";

  return (
    <TiltedHoloCard
      accent={slot.accent}
      maxTilt={8}
      onMouseEnter={() => onWave(true)}
      onMouseLeave={() => onWave(false)}
      dataMagnetic
      dataPreviewSrc={previewSrc}
      dataPreviewLabel={`${slot.code} // TO BE ANNOUNCED`}
      className="crew-classified-card"
    >
      <div className="crew-classified-top">
        <span className="crew-classified-code">{slot.code}</span>
        <span
          className="crew-classified-stage"
          style={{ borderColor: `${slot.accent}55`, color: slot.accent }}
        >
          {slot.stageTag}
        </span>
      </div>

      <div className="crew-classified-visor">
        <VisorArtwork
          variant={slot.visorVariant}
          accent={slot.accent}
          liquidFilterId={filterId}
        />
        <span className="crew-pod-scanline" aria-hidden="true" />
      </div>

      <div className="crew-classified-body">
        <p className="crew-classified-status">
          <span
            className="crew-status-dot"
            style={{ backgroundColor: slot.accent }}
            aria-hidden="true"
          />
          <DecryptedText text="TO BE ANNOUNCED" speedMs={24} revealOnHover />
        </p>
        <h3>{slot.domain}</h3>
        <p className="crew-classified-brief">{slot.brief}</p>
      </div>
    </TiltedHoloCard>
  );
}

export function JudgesMentorsExperience() {
  const mainRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [filter, setFilter] = useState<DirectoryFilter>("all");
  const [selectedBio, setSelectedBio] = useState<PersonProfile | null>(null);

  const { filterId, FilterSvg, triggerWave } = useLiquidVisorFilter(
    "skyvex-directory-ripple"
  );

  const judges = SKYVEX_PEOPLE.filter(
    (profile) => profile.category.toLowerCase() === "judge"
  );
  const mentors = SKYVEX_PEOPLE.filter(
    (profile) => profile.category.toLowerCase() === "mentor"
  );

  const showJudges = filter === "all" || filter === "judges";
  const showMentors = filter === "all" || filter === "mentors";

  const constellationMode =
    filter === "judges" ? "judges" : filter === "mentors" ? "mentors" : "all";

  function openBioModal(profile: PersonProfile) {
    setSelectedBio(profile);
    dialogRef.current?.showModal();
  }

  function closeBioModal() {
    dialogRef.current?.close();
    setSelectedBio(null);
  }

  useEffect(() => {
    function syncHashFilter() {
      if (window.location.hash === "#judges-panel") {
        setFilter((prev) => (prev === "mentors" ? "all" : prev));
      } else if (window.location.hash === "#mentors-panel") {
        setFilter((prev) => (prev === "judges" ? "all" : prev));
      }
    }
    syncHashFilter();
    window.addEventListener("hashchange", syncHashFilter);
    return () => window.removeEventListener("hashchange", syncHashFilter);
  }, []);

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.querySelector(".crew-word-wrap--accent")?.classList.add("is-lit");
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.from(".crew-directory-hero .crew-char", {
        yPercent: 112,
        opacity: 0,
        duration: 0.65,
        stagger: 0.018,
        ease: "power3.out",
        clearProps: "transform,opacity",
        onComplete: () => {
          root
            .querySelector(".crew-directory-hero .crew-word-wrap--accent")
            ?.classList.add("is-lit");
        },
      });

      gsap.from(".crew-dir-stagger", {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.from(".crew-criteria-card-wrap", {
        y: 26,
        opacity: 0,
        duration: 0.62,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "#evaluation-matrix",
          start: "top 86%",
          once: true,
        },
      });
    }, root);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <main ref={mainRef} id="main" className="crew-directory-main" tabIndex={-1}>
      {FilterSvg}

      <section
        className="crew-directory-hero"
        aria-labelledby="directory-hero-title"
      >
        <SpaceStarfield className="crew-starfield" />
        <div className="crew-blueprint-grid" aria-hidden="true" />

        <div className="crew-directory-hero-inner">
          <div className="crew-directory-copy">
            <div className="mission-chapter crew-dir-stagger">
              <span className="beacon-dot" aria-hidden="true" />
              <p>02 &nbsp; / &nbsp; CREW MANIFEST</p>
            </div>

            <p className="section-kicker crew-dir-stagger">
              <DecryptedText
                text="SKYVEX ’26 · EVALUATION & MENTORSHIP"
                speedMs={24}
              />
            </p>

            <h1
              id="directory-hero-title"
              className="crew-directory-title"
              aria-label="Judges and Mentors."
            >
              <SplitDisplayLines lines={DIRECTORY_HEADLINE_LINES} />
            </h1>

            <p className="crew-directory-intro crew-dir-stagger">
              Meet the jury evaluating live prototypes and the builders
              guiding shortlisted teams from online bootcamps through the
              24-hour sprint at TIT Bhopal.
            </p>

            <div className="crew-dir-metrics crew-dir-stagger">
              <div className="crew-dir-metric">
                <strong>
                  {judges.length
                    ? String(judges.length).padStart(2, "0")
                    : "TBA"}
                </strong>
                <span>Evaluation Panel</span>
              </div>
              <div className="crew-dir-metric">
                <strong>
                  {mentors.length
                    ? String(mentors.length).padStart(2, "0")
                    : "TBA"}
                </strong>
                <span>Builders &amp; Guides</span>
              </div>
              <div className="crew-dir-metric">
                <strong>06</strong>
                <span>Scoring Pillars</span>
              </div>
              <div className="crew-dir-metric crew-dir-metric--amber">
                <strong>Top 10</strong>
                <span>5m Demo + 3m Q&amp;A</span>
              </div>
            </div>

            <div className="crew-dir-controls crew-dir-stagger">
              <LayoutGroup id="directory-filter-tabs">
                <div
                  className="crew-mode-tablist"
                  role="tablist"
                  aria-label="Filter crew manifest"
                >
                  {(
                    [
                      ["all", "All Crew"],
                      ["judges", "Judges Panel"],
                      ["mentors", "Mentors Guild"],
                    ] as const
                  ).map(([id, label]) => {
                    const selected = filter === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        className={`crew-mode-tab${selected ? " is-selected" : ""}`}
                        onClick={() => {
                          setFilter(id);
                          triggerWave(true);
                        }}
                        data-magnetic="true"
                      >
                        {selected ? (
                          <motion.span
                            layoutId="dirFilterPill"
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
                href="/#judges-and-mentors"
                data-magnetic="true"
              >
                &#8592; Back to mission overview
              </Link>
            </div>
          </div>

          <div className="crew-directory-orbital">
            <CrewConstellationCanvas
              activeMode={constellationMode}
              focusedIndex={
                filter === "mentors" ? 1 : filter === "judges" ? 0 : 2
              }
              className="crew-directory-canvas"
            />
            <div className="crew-directory-orbital-hud" aria-hidden="true">
              <span>ROSTER TELEMETRY</span>
              <DecryptedText
                text={
                  SKYVEX_PEOPLE.length > 0
                    ? `${SKYVEX_PEOPLE.length} PROFILES ACTIVE`
                    : "AWAITING ORGANIZER CONFIRMATION"
                }
                triggerKey={filter}
                speedMs={20}
              />
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence mode="popLayout">
        {showJudges ? (
          <motion.section
            key="judges-sector"
            id="judges-panel"
            className="people-roster-section people-judges-section"
            aria-labelledby="judges-title"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="people-roster-heading">
              <div className="mission-chapter">
                <span className="beacon-dot" aria-hidden="true" />
                <p>01 &nbsp; / &nbsp; EVALUATION PANEL</p>
              </div>
              <h2 id="judges-title">
                Our <em>Judges</em>
              </h2>
              <p className="people-roster-intro">
                Meet the experts who evaluate Round 1 submissions, inspect
                working builds at the campus expo, and select winners across
                SKYVEX &rsquo;26&rsquo;s finale.
              </p>
            </div>

            {judges.length ? (
              <div className="people-grid" id="judges-grid">
                {judges.map((profile) => (
                  <PeopleCard
                    key={`${profile.name}-${profile.category}`}
                    profile={profile}
                    includeBio={false}
                    onInspectBio={openBioModal}
                  />
                ))}
              </div>
            ) : (
              <div className="crew-classified-wrapper" id="judges-grid">
                <div className="crew-classified-grid">
                  {JUDGE_DOSSIER_SLOTS.map((slot) => (
                    <ClassifiedVisorCard
                      key={slot.id}
                      slot={slot}
                      filterId={filterId}
                      onWave={triggerWave}
                    />
                  ))}
                </div>
                <p className="crew-announcement-note">
                  Confirmed judge names and profiles will be published here
                  after organizer confirmation.
                </p>
              </div>
            )}
          </motion.section>
        ) : null}

        {showMentors ? (
          <motion.section
            key="mentors-sector"
            id="mentors-panel"
            className="people-roster-section people-mentors-section"
            aria-labelledby="mentors-title"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="people-roster-heading">
              <div className="mission-chapter">
                <span className="beacon-dot" aria-hidden="true" />
                <p>02 &nbsp; / &nbsp; BUILDERS &amp; GUIDES</p>
              </div>
              <h2 id="mentors-title">
                Our <em>Mentors</em>
              </h2>
              <p className="people-roster-intro">
                Builders and founders hosting online MVP bootcamps and
                guiding shortlisted teams through shipping clinics and two
                on-campus mentoring rounds.
              </p>
            </div>

            {mentors.length ? (
              <div className="people-grid" id="mentors-grid">
                {mentors.map((profile) => (
                  <PeopleCard
                    key={`${profile.name}-${profile.category}`}
                    profile={profile}
                    includeBio
                    onInspectBio={openBioModal}
                  />
                ))}
              </div>
            ) : (
              <div className="crew-classified-wrapper" id="mentors-grid">
                <div className="crew-classified-grid">
                  {MENTOR_DOSSIER_SLOTS.map((slot) => (
                    <ClassifiedVisorCard
                      key={slot.id}
                      slot={slot}
                      filterId={filterId}
                      onWave={triggerWave}
                    />
                  ))}
                </div>
                <p className="crew-announcement-note">
                  Speaker and mentor roster will be announced after confirmation.
                </p>
              </div>
            )}
          </motion.section>
        ) : null}
      </AnimatePresence>

      <section
        id="evaluation-matrix"
        className="crew-matrix-section"
        aria-labelledby="matrix-title"
      >
        <div className="crew-matrix-inner">
          <div className="people-roster-heading">
            <div className="mission-chapter">
              <span className="beacon-dot" aria-hidden="true" />
              <p>03 &nbsp; / &nbsp; EVALUATION &amp; MENTORING MATRIX</p>
            </div>
            <h2 id="matrix-title">
              How builds are <em>evaluated</em>
            </h2>
            <p className="people-roster-intro">
              Round 2 scoring weights are shared with shortlisted teams before
              on-campus arrival. Judges&rsquo; decisions are final.
            </p>
          </div>

          <div className="crew-criteria-grid">
            {CREW_JUDGING_CRITERIA.map((criterion, idx) => (
              <div key={criterion.code} className="crew-criteria-card-wrap">
                <TiltedHoloCard
                  accent={idx % 2 === 0 ? "#ff8a3d" : "#2f7bff"}
                  maxTilt={6}
                  className="crew-criteria-holo"
                >
                  <span className="crew-criteria-num">
                    {criterion.code} / CRITERION
                  </span>
                  <h3>{criterion.label}</h3>
                  <p>{criterion.detail}</p>
                </TiltedHoloCard>
              </div>
            ))}
          </div>

          <div className="crew-matrix-cta-band">
            <div>
              <p className="section-kicker">READY TO SHIP AT TIT BHOPAL?</p>
              <h3>Register your 3–4 member team on Unstop.</h3>
            </div>
            <div className="crew-matrix-cta-actions">
              <RegistrationButton label={"INITIATE LAUNCH \u2197"} />
              <Link
                className="btn-secondary"
                href="/#guidelines"
                data-magnetic="true"
              >
                Full rules &amp; eligibility &#8599;
              </Link>
            </div>
          </div>
        </div>
      </section>

      <dialog
        ref={dialogRef}
        className="crew-bio-dialog"
        data-lenis-prevent
        aria-labelledby="crew-dialog-name"
        onClose={() => setSelectedBio(null)}
      >
        <div className="crew-dialog-header">
          <p className="people-category">
            {selectedBio?.category ?? "Crew"}
          </p>
          <button
            type="button"
            className="crew-dialog-close"
            onClick={closeBioModal}
            aria-label="Close dossier"
          >
            Close <span aria-hidden="true">×</span>
          </button>
        </div>
        <h2 id="crew-dialog-name">{selectedBio?.name ?? ""}</h2>
        {selectedBio ? (
          <>
            <p className="crew-dialog-role">
              {selectedBio.designation} · {selectedBio.organization}
            </p>
            <p className="crew-dialog-bio">{selectedBio.bio}</p>
            {selectedBio.linkedin ? (
              <a
                className="btn-secondary"
                href={selectedBio.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn Profile &#8599;
              </a>
            ) : null}
          </>
        ) : null}
      </dialog>
    </main>
  );
}
