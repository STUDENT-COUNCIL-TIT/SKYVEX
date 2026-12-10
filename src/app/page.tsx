import Link from "next/link";
import { AboutMissionSequence } from "@/components/AboutMissionSequence";
import { CrewManifestSection } from "@/components/CrewManifestSection";
import { FaqAccordion } from "@/components/FaqAccordion";
import { HeroStage } from "@/components/HeroStage";
import { OpeningIntro } from "@/components/OpeningIntro";
import { OrbitalPlanet } from "@/components/OrbitalPlanet";
import { PartnerShowcase } from "@/components/PartnerShowcase";
import { RegistrationButton } from "@/components/RegistrationButton";
import { ScheduleTabs } from "@/components/ScheduleTabs";
import { SessionsAccordion } from "@/components/SessionsAccordion";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { VenueCarousel } from "@/components/VenueCarousel";
import { SKYVEX_DATA } from "@/data/event";
import { SKYVEX_PARTNERS } from "@/data/partners";
import "@/styles/people.css";

const TRACK_VISUALS = [
  {
    sphereSrc: "/figma/89bf5.svg",
    bandsSrc: "/figma/ac0b2.svg",
    ringSrc: "/figma/61470.svg",
    iconSrc: "/figma/38513.svg",
    featured: true,
  },
  {
    sphereSrc: "/figma/2d734.svg",
    bandsSrc: "/figma/95140.svg",
    ringSrc: "/figma/4b055.svg",
    iconSrc: "/figma/f4218.svg",
    featured: false,
  },
  {
    sphereSrc: "/figma/f3d9a.svg",
    bandsSrc: "/figma/18225.svg",
    ringSrc: "/figma/61470.svg",
    iconSrc: "/figma/d594c.svg",
    featured: false,
  },
  {
    sphereSrc: "/figma/c9f7b.svg",
    bandsSrc: "/figma/4af08.svg",
    ringSrc: "/figma/4b055.svg",
    iconSrc: "/figma/16c79.svg",
    featured: false,
  },
  {
    sphereSrc: "/figma/e2a75.svg",
    bandsSrc: "/figma/350f6.svg",
    ringSrc: "/figma/61470.svg",
    iconSrc: "/figma/99473.svg",
    featured: false,
  },
] as const;

const JUDGING_CRITERIA = [
  "Working product",
  "Problem\u2013solution fit",
  "Business model and first-user strategy",
  "Technical quality",
  "Pitch and live demo",
  "Innovation",
] as const;

const COMPETITION_RULES = [
  "Write all product code during the 24-hour final. Open-source libraries, frameworks, public APIs, and UI kits are allowed. Old projects, purchased code, and copied code are grounds for disqualification.",
  "Declare any basic starter boilerplate, including authentication starters, at check-in.",
  "Teams own their projects. Sponsors or organizers acquire rights only through written agreement.",
  "AI coding assistants are allowed. Team members must be able to explain their product and implementation.",
  "Use one public GitHub repository per team and commit at least once every three hours.",
  "Meet the public deployment checkpoint and final submission deadline. Late submissions are ineligible.",
  "Bring laptops, chargers, and extension boards. Campus Wi-Fi is provided. Teams should carry backup mobile data.",
  "Respect fellow participants and event infrastructure. Harassment, plagiarism, cheating, and network tampering are grounds for disqualification.",
] as const;

const ELIGIBILITY_ROWS = [
  [
    "Participants",
    "Full-time UG or PG students at recognized Indian institutions.",
  ],
  [
    "Team size",
    "3\u20134 members. Cross-college teams are welcome. Each participant may join one team.",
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
    "\u20b9350 per shortlisted participant, covering meals, participant kit, and campus arrangements.",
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

const DEEP_SPACE_STARS = [
  [8, 7],
  [181, 58],
  [354, 109],
  [527, 160],
  [701, 211],
  [874, 262],
  [1047, 313],
  [1221, 45],
  [98, 96],
  [272, 147],
  [445, 198],
  [618, 249],
  [791, 300],
  [965, 31],
  [1138, 82],
  [15, 134],
  [189, 185],
  [362, 236],
  [536, 287],
  [709, 18],
  [882, 69],
  [1055, 120],
  [1228, 171],
  [106, 222],
  [279, 273],
  [452, 5],
  [626, 56],
  [799, 107],
  [972, 158],
  [1146, 209],
  [23, 260],
  [196, 311],
  [370, 42],
  [543, 93],
  [716, 145],
  [889, 196],
  [1063, 247],
  [1236, 298],
  [113, 29],
  [287, 80],
  [460, 131],
  [633, 182],
  [807, 233],
  [980, 284],
  [1153, 16],
  [31, 67],
  [204, 118],
  [377, 169],
  [551, 220],
  [724, 271],
  [897, 2],
  [1070, 53],
  [1244, 104],
  [121, 155],
  [295, 207],
  [468, 258],
  [641, 309],
  [814, 40],
  [988, 91],
  [1161, 142],
  [38, 193],
  [212, 245],
  [385, 296],
  [558, 27],
] as const;

export default function HomePage() {
  const prizePartner = SKYVEX_PARTNERS.find(
    (partner) => partner.id === "coding-thinker"
  );
  const prizePartnerName =
    prizePartner?.name ?? SKYVEX_DATA.officialPrizePartner;

  const tracks = SKYVEX_DATA.themes.map(([title, description], index) => ({
    indexLabel: String(index + 1).padStart(2, "0"),
    title,
    description,
    ...TRACK_VISUALS[index],
  }));

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <OpeningIntro />
      <SiteHeader />

      <main id="main" tabIndex={-1}>
        {/* Hero */}
        <HeroStage prizePartnerName={prizePartnerName} />

        {/* Event at a glance */}
        <section
          id="figures-bar"
          className="figures-bar"
          aria-label="Event figures"
        >
          <div className="figures-inner">
            <div className="figure-item">
              <strong>24 hours</strong>
              <span>Offline hackathon</span>
            </div>
            <div className="figure-item">
              <strong>3–4</strong>
              <span>Members per team</span>
            </div>
            <div className="figure-item">
              <strong>5</strong>
              <span>Innovation tracks</span>
            </div>
            <div className="figure-item">
              <strong>Free</strong>
              <span>Online elimination</span>
            </div>
            <div className="figure-item figure-item--amber">
              <strong>₹1 lakh</strong>
              <span>Total prize pool</span>
            </div>
          </div>
        </section>

        {/* 01 / About */}
        <AboutMissionSequence />

        {/* 02 / Crew Manifest — Judges & Mentors */}
        <CrewManifestSection />

        {/* 03 / Orbital Tracks */}
        <section id="themes" className="band-midnight">
          <div className="section-container">
            <div className="mission-chapter">
              <span className="beacon-dot" aria-hidden="true" />
              <p>03 &nbsp; / &nbsp; ORBITAL TRACKS</p>
            </div>

            <div className="section-heading-stack">
              <p className="section-kicker">
                02 &nbsp; / &nbsp; INNOVATION TRACKS
              </p>
              <h2 className="display-h2">Choose your track.</h2>
              <p className="section-intro-copy">
                Pick a track, find a problem worth solving, and shape a solution
                around real users. The full problem statement catalogue will be
                announced soon.
              </p>
            </div>

            <div id="theme-grid" className="tracks-bento">
              <div className="tracks-row-top">
                {tracks.slice(0, 2).map((track) => (
                  <article
                    key={track.title}
                    className={
                      track.featured
                        ? "track-card track-card--featured"
                        : "track-card"
                    }
                  >
                    <OrbitalPlanet
                      variant="track"
                      sphereSrc={track.sphereSrc}
                      bandsSrc={track.bandsSrc}
                      ringSrc={track.ringSrc}
                      moonSrc="/figma/8db19.svg"
                    />
                    <div className="track-marker">
                      <img
                        className="track-icon"
                        src={track.iconSrc}
                        alt=""
                        aria-hidden="true"
                      />
                      <span className="track-index">{track.indexLabel}</span>
                    </div>
                    <h3>{track.title}</h3>
                    <p>{track.description}</p>
                  </article>
                ))}
              </div>

              <div className="tracks-row-bottom">
                {tracks.slice(2).map((track) => (
                  <article key={track.title} className="track-card">
                    <OrbitalPlanet
                      variant="track"
                      sphereSrc={track.sphereSrc}
                      bandsSrc={track.bandsSrc}
                      ringSrc={track.ringSrc}
                      moonSrc="/figma/8db19.svg"
                    />
                    <div className="track-marker">
                      <img
                        className="track-icon"
                        src={track.iconSrc}
                        alt=""
                        aria-hidden="true"
                      />
                      <span className="track-index">{track.indexLabel}</span>
                    </div>
                    <h3>{track.title}</h3>
                    <p>{track.description}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="recognitions-panel">
              <h3>Special recognitions</h3>
              <div id="recognition-list" className="recognitions-chips">
                {SKYVEX_DATA.specialRecognitions.map((item) => (
                  <span key={item} className="mission-chip">
                    {item}
                  </span>
                ))}
              </div>
              <p className="recognitions-note">
                Bring your own idea within one of these five tracks. The
                complete problem statement catalogue is coming soon.
              </p>
              <p className="recognitions-micro">
                Cash values and sponsor challenge tracks to be confirmed.
              </p>
            </div>
          </div>
        </section>

        {/* 04 / Launch Window — Timeline */}
        <section id="timeline" className="band-surface">
          <div className="section-container">
            <div className="mission-chapter">
              <span className="beacon-dot" aria-hidden="true" />
              <p>04 &nbsp; / &nbsp; LAUNCH WINDOW</p>
            </div>

            <div className="section-heading-stack">
              <p className="section-kicker">03 &nbsp; / &nbsp; TIMELINE</p>
              <h2 className="display-h2">Dates to know.</h2>
            </div>

            <div
              className="trajectory-wrap"
              data-scroll
              data-scroll-speed="0.04"
              aria-hidden="true"
            >
              <img className="trajectory-img" src="/figma/445df.svg" alt="" />
            </div>

            <div className="milestone-rail" id="timeline-list">
              {SKYVEX_DATA.timeline.map((row, index) => (
                <article key={row.milestone} className="milestone-item">
                  <div className="milestone-divider" aria-hidden="true" />
                  <p className="milestone-kicker">
                    {String(index + 1).padStart(2, "0")} / MILESTONE
                  </p>
                  <p className="milestone-date">{row.date}</p>
                  <p className="milestone-title">{row.milestone}</p>
                  <p className="milestone-detail">{row.detail}</p>
                </article>
              ))}
            </div>

            <p className="timeline-footnote">
              Submission deadline has a confirmed date only. Exact times will
              use IST once announced.
            </p>
          </div>
        </section>

        {/* 05 / Flight Stages — Rounds */}
        <section id="rounds" className="band-midnight">
          <div className="section-container">
            <div className="mission-chapter">
              <span className="beacon-dot" aria-hidden="true" />
              <p>05 &nbsp; / &nbsp; FLIGHT STAGES</p>
            </div>

            <div className="section-heading-stack">
              <p className="section-kicker">
                04 &nbsp; / &nbsp; COMPETITION ROUNDS
              </p>
              <h2 className="display-h2">Two rounds. One launch.</h2>
            </div>

            <div className="round-grid">
              <article className="round-capsule">
                <div className="capsule-dots" aria-hidden="true">
                  <span className="beacon-dot" />
                  <span className="beacon-dot beacon-dot--muted" />
                  <span className="beacon-dot beacon-dot--muted" />
                </div>
                <p className="round-meta">
                  01 &nbsp; / &nbsp; ONLINE ELIMINATION &nbsp;·&nbsp; FREE ENTRY
                </p>
                <h3>Online Elimination</h3>
                <p className="round-date">
                  Submission deadline · 28 December 2026
                </p>
                <p className="round-body">
                  Teams submit one PPTX or PDF pitch deck that explains the
                  problem, target users, proposed solution, and why it matters.
                </p>
                <p className="round-body">
                  Judges shortlist teams based on problem clarity, user
                  understanding, solution potential, and the team&rsquo;s
                  ability to build.
                </p>
                <div className="round-divider" aria-hidden="true" />
                <p className="round-footer-note">UP TO 100 TEAMS ADVANCE</p>
              </article>

              <article className="round-capsule round-capsule--panel">
                <div className="capsule-dots" aria-hidden="true">
                  <span className="beacon-dot" />
                  <span className="beacon-dot beacon-dot--muted" />
                  <span className="beacon-dot beacon-dot--muted" />
                </div>
                <p className="round-meta">
                  02 &nbsp; / &nbsp; 24-HOUR OFFLINE HACKATHON &nbsp;·&nbsp; TIT
                  BHOPAL
                </p>
                <h3>Build &amp; Demo</h3>
                <p className="round-date">On-campus date · To be announced</p>
                <p className="round-body">
                  Shortlisted teams get a problem statement and 24 hours to
                  build and demo a working solution at TIT Bhopal.
                </p>
                <p className="round-sublabel">BUILD, SHIP, AND PITCH</p>
                <ul className="round-checklist">
                  <li>&bull;&nbsp;&nbsp;Develop a working MVP for the given problem</li>
                  <li>
                    &bull;&nbsp;&nbsp;Deploy a public product or provide an
                    accessible app build
                  </li>
                  <li>&bull;&nbsp;&nbsp;Demonstrate the core user workflow</li>
                  <li>
                    &bull;&nbsp;&nbsp;Explain the business model and first-user
                    strategy
                  </li>
                </ul>
                <div className="round-divider" aria-hidden="true" />
                <p className="round-footer-note">
                  ₹350 PER SHORTLISTED PARTICIPANT
                </p>
              </article>
            </div>

            <div className="submission-box">
              <h3>Round 2 final submission</h3>
              <div className="submission-grid">
                <article className="submission-item">
                  <div className="milestone-divider" aria-hidden="true" />
                  <small>Source code</small>
                  <b>Public GitHub repository with README</b>
                </article>
                <article className="submission-item">
                  <div className="milestone-divider" aria-hidden="true" />
                  <small>Working product</small>
                  <b>Live public MVP or accessible app build</b>
                </article>
                <article className="submission-item">
                  <div className="milestone-divider" aria-hidden="true" />
                  <small>Pitch deck</small>
                  <b>Up to 8 slides</b>
                </article>
                <article className="submission-item">
                  <div className="milestone-divider" aria-hidden="true" />
                  <small>Demo video</small>
                  <b>Up to 2 minutes</b>
                </article>
              </div>
              <p>
                Judges visit every team during the expo. The top 10 teams give a
                5-minute pitch with a live demo, followed by 3 minutes of
                Q&amp;A.
              </p>
            </div>
          </div>
        </section>

        {/* 06 / Mission Control — Schedule & Sessions */}
        <section id="schedule" className="band-surface">
          <div className="section-container">
            <div className="mission-chapter">
              <span className="beacon-dot" aria-hidden="true" />
              <p>06 &nbsp; / &nbsp; MISSION CONTROL</p>
            </div>

            <div className="schedule-split">
              <div className="schedule-heading-col">
                <p className="section-kicker">
                  05 &nbsp; / &nbsp; EVENT PROGRAMME
                </p>
                <h2 className="display-h2">
                  On-campus
                  <br />
                  schedule.
                </h2>
                <p className="section-intro-copy">
                  Round 2 dates and detailed timings will be announced.
                </p>
              </div>

              <ScheduleTabs />
            </div>

            <SessionsAccordion />

            <p className="timeline-footnote">
              Speaker, mentor, and judge names will be announced after
              confirmation.
            </p>
          </div>
        </section>

        {/* 07 / Flight Protocol — Judging, Rules & Eligibility */}
        <section id="guidelines" className="band-midnight">
          <div className="section-container">
            <div className="mission-chapter">
              <span className="beacon-dot" aria-hidden="true" />
              <p>07 &nbsp; / &nbsp; FLIGHT PROTOCOL</p>
            </div>

            <div className="section-heading-stack">
              <p className="section-kicker">06 &nbsp; / &nbsp; RULES</p>
              <h2 className="display-h2">
                Judging, rules
                <br />
                &amp; eligibility.
              </h2>
            </div>

            <div className="criteria-section-wrap">
              <div className="criteria-grid">
                {JUDGING_CRITERIA.map((criterion, index) => (
                  <div key={criterion} className="criteria-card">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <strong>{criterion}</strong>
                  </div>
                ))}
              </div>
              <p className="timeline-footnote">
                Organizers share scoring weights with shortlisted teams before
                Round 2. Judges&rsquo; decisions are final.
              </p>
            </div>

            <div className="rules-split">
              <ol className="rule-list">
                {COMPETITION_RULES.map((rule, index) => (
                  <li key={rule}>
                    <span className="rule-num">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="rule-text">{rule}</span>
                  </li>
                ))}
              </ol>

              <aside className="rulebook-card">
                <small>Official rulebook</small>
                <strong>Full rulebook coming soon</strong>
              </aside>
            </div>

            <div className="eligibility-wrap">
              <h3 className="eligibility-heading">Eligibility &amp; fees</h3>
              <div className="eligibility-table">
                {ELIGIBILITY_ROWS.map(([label, detail]) => (
                  <div key={label} className="eligibility-row">
                    <div className="eligibility-key">{label}</div>
                    <div className="eligibility-val">{detail}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="entry-pathway">
              {ENTRY_STEPS.map((step, index) => (
                <span key={step}>
                  <span className="entry-pathway-mobile-num">
                    {String(index + 1).padStart(2, "0")} &middot;{" "}
                  </span>
                  {step}
                  {index < ENTRY_STEPS.length - 1 ? (
                    <span className="entry-pathway-arrow"> &nbsp;&rarr;</span>
                  ) : null}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 08 / Lunar Payload — Prizes */}
        <section
          id="prizes"
          className="prizes-band"
          aria-labelledby="rewards-title"
        >
          <img
            className="lunar-backdrop"
            src="/figma/95755.svg"
            alt=""
            data-scroll
            data-scroll-speed="-0.1"
            aria-hidden="true"
          />
          <div className="section-container prizes-inner">
            <div className="mission-chapter">
              <span className="beacon-dot" aria-hidden="true" />
              <p>08 &nbsp; / &nbsp; LUNAR PAYLOAD</p>
            </div>

            <div className="prize-pool-headline">
              <p className="section-kicker">07 &nbsp; / &nbsp; REWARDS</p>
              <p id="rewards-title" className="prize-pool-amount">
                {SKYVEX_DATA.prizePool}
              </p>
              <p className="prize-pool-sub">prize pool.</p>
            </div>

            <div id="award-list" className="prize-podium">
              <article className="podium-card podium-card--second">
                <div className="podium-dots" aria-hidden="true">
                  <span className="beacon-dot" />
                  <span className="beacon-dot" />
                  <span className="beacon-dot beacon-dot--muted" />
                </div>
                <p className="podium-place">PLACE 02</p>
                <p className="podium-title">1st runner-up</p>
                <p className="podium-amount">₹25,000</p>
              </article>

              <article className="podium-card podium-card--first">
                <div className="podium-dots" aria-hidden="true">
                  <span className="beacon-dot" />
                  <span className="beacon-dot" />
                  <span className="beacon-dot" />
                </div>
                <p className="podium-place">PLACE 01</p>
                <p className="podium-title">Winner</p>
                <p className="podium-amount">₹50,000</p>
              </article>

              <article className="podium-card podium-card--third">
                <div className="podium-dots" aria-hidden="true">
                  <span className="beacon-dot" />
                  <span className="beacon-dot beacon-dot--muted" />
                  <span className="beacon-dot beacon-dot--muted" />
                </div>
                <p className="podium-place">PLACE 03</p>
                <p className="podium-title">2nd runner-up</p>
                <p className="podium-amount">₹11,000</p>
              </article>
            </div>

            <p className="pool-note">
              The published podium amounts total ₹86,000. The remaining ₹14,000
              has no announced allocation.
            </p>
          </div>
        </section>

        {/* 09 / Ground Control — Partners */}
        <PartnerShowcase />

        {/* 10 / Landing Site — Venue (Light Section) */}
        <section id="venue" className="band-paper">
          <div className="section-container">
            <div className="mission-chapter mission-chapter--light">
              <span className="beacon-dot" aria-hidden="true" />
              <p>10 &nbsp; / &nbsp; LANDING SITE</p>
            </div>

            <div className="section-heading-stack">
              <p className="section-kicker venue-kicker">
                08 &nbsp; / &nbsp; VENUE
              </p>
              <h2 className="display-h2 display-h2--dark">
                Meet at TIT.
                <br />
                Bhopal.
              </h2>
            </div>

            <div className="venue-split">
              <VenueCarousel />

              <div className="venue-right">
                <h3>{SKYVEX_DATA.venue}</h3>
                <p className="venue-organizer">
                  Organizing body: <b>{SKYVEX_DATA.organizer}</b>
                </p>

                <div className="facility-grid">
                  <article className="facility-card">
                    <h4>At the venue</h4>
                    <p>
                      Wi-Fi and power at team tables, meals, tea and coffee,
                      midnight snacks, participant kits, and badges.
                    </p>
                  </article>
                  <article className="facility-card">
                    <h4>Rest &amp; safety</h4>
                    <p>
                      Designated rest areas, separate supervised rest area for
                      women, female coordinators, security staff, CCTV,
                      first-aid desk, and a doctor on call. On-site helpline
                      and confidential complaint handling.
                    </p>
                  </article>
                  <article className="facility-card">
                    <h4>Outstation stay</h4>
                    <p>
                      Accommodation details will be shared with shortlisted
                      teams.
                    </p>
                  </article>
                  <article className="facility-card">
                    <h4>What to bring</h4>
                    <p>
                      Laptop and charger, extension board, college ID,
                      government photo ID, warm clothes and blanket, toiletries,
                      water bottle, and personal medicines.
                    </p>
                  </article>
                </div>
              </div>
            </div>

            <div className="coordinators-bar">
              <p>CORE TEAM</p>
              <strong>Alok Raj</strong>
              <span>B.Tech CSE, V Semester</span>
              <a href="mailto:Studentcouncil@technocratsgroup.edu.in">
                Studentcouncil@technocratsgroup.edu.in
              </a>
            </div>
          </div>
        </section>

        {/* 11 / Open Channel — FAQ (White Section) */}
        <section id="faq" className="band-white">
          <div className="section-container">
            <div className="mission-chapter mission-chapter--light">
              <span className="beacon-dot" aria-hidden="true" />
              <p>11 &nbsp; / &nbsp; OPEN CHANNEL</p>
            </div>

            <div className="faq-split">
              <div className="faq-heading-col">
                <p className="section-kicker venue-kicker">
                  09 &nbsp; / &nbsp; FAQ
                </p>
                <h2 className="display-h2 display-h2--dark">
                  Questions,
                  <br />
                  answered.
                </h2>
              </div>

              <div className="faq-list-col">
                <FaqAccordion />
                <a className="faq-more" href="#guidelines">
                  See full eligibility &amp; rules{" "}
                  <span aria-hidden="true">&#8599;</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Final Call */}
        <section className="band-midnight">
          <div className="section-container">
            <div className="deep-space-window" aria-hidden="true">
              <svg
                data-scroll
                data-scroll-speed="-0.06"
                viewBox="0 0 1296 320"
                fill="none"
                preserveAspectRatio="xMidYMid slice"
              >
                <defs>
                  <radialGradient
                    id="nebula-glow"
                    cx="50%"
                    cy="55%"
                    r="50%"
                  >
                    <stop offset="0%" stopColor="#5b3cff" stopOpacity="0.45" />
                    <stop offset="55%" stopColor="#2f7bff" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#05060f" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient
                    id="rocket-exhaust"
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#ff8a3d" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#ff8a3d" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <rect width="1296" height="320" fill="url(#nebula-glow)" />
                <path
                  d="M129.6 291 C360 140 936 140 1166.4 291"
                  stroke="#313d74"
                  strokeOpacity="0.55"
                  strokeWidth="1.5"
                />
                {DEEP_SPACE_STARS.map(([cx, cy], index) => (
                  <circle
                    key={index}
                    cx={cx}
                    cy={cy}
                    r={index % 9 === 0 ? 1.8 : 0.9}
                    fill="#d0daff"
                    fillOpacity={index % 9 === 0 ? 0.85 : 0.45}
                  />
                ))}
                {/* Lift-off rocket */}
                <g className="final-rocket-group" transform="translate(500.5, 12.5)">
                  <path
                    className="final-rocket-exhaust"
                    d="M147.5 182 L132 268 Q147.5 250 163 268 Z"
                    fill="url(#rocket-exhaust)"
                  />
                  <path
                    d="M147.5 26 C164 62 174 106 174 156 L121 156 C121 106 131 62 147.5 26 Z"
                    fill="#f4f6ff"
                  />
                  <path
                    d="M121 130 L103 172 L125 162 Z"
                    fill="#2f7bff"
                  />
                  <path
                    d="M174 130 L192 172 L170 162 Z"
                    fill="#2f7bff"
                  />
                  <circle cx="147.5" cy="96" r="13" fill="#0b1030" />
                  <circle cx="147.5" cy="96" r="7.5" fill="#2f7bff" />
                  <rect
                    x="133"
                    y="156"
                    width="29"
                    height="12"
                    rx="4"
                    fill="#ff8a3d"
                  />
                </g>
              </svg>
            </div>

            <div className="final-call-cta">
              <p className="section-kicker">YOUR IDEA STARTS HERE</p>
              <h2>
                Bring a problem
                <br />
                worth solving.
              </h2>
              <div data-registration-slot>
                <RegistrationButton />
              </div>
              <span id="registration-status" className="final-call-status">
                {SKYVEX_DATA.unstopEventUrl
                  ? "Team registration is open on Unstop."
                  : "Registrations opening soon on Unstop"}
              </span>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter brandHref="#top" />
    </>
  );
}
