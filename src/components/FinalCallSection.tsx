"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { RegistrationButton } from "@/components/RegistrationButton";
import { SpaceStarfield } from "@/components/SpaceStarfield";
import { DecryptedText } from "@/components/crew/DecryptedText";
import { SplitDisplayLines } from "@/components/crew/SplitDisplayLines";
import { SKYVEX_DATA } from "@/data/event";

const FINAL_HEADLINE_LINES = [
  { text: "Bring a problem" },
  { text: "worth solving.", accentWord: "solving." },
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

const FINAL_MARQUEE_ITEMS = [
  "SKYVEX '26",
  "BUILD BEYOND",
  "24-HOUR NATIONAL STARTUP HACKATHON",
  "TECHNOCRATS INSTITUTE OF TECHNOLOGY, BHOPAL",
  "₹1,00,000 PRIZE POOL",
  "DEADLINE · 28 DECEMBER 2026",
] as const;

export function FinalCallSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);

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
      const deepSpace = section.querySelector<HTMLElement>(".deep-space-window");
      if (deepSpace) {
        const launchTl = gsap.timeline({
          scrollTrigger: {
            trigger: deepSpace,
            start: "top 90%",
            end: "bottom 20%",
            scrub: 0.95,
            refreshPriority: -11,
            invalidateOnRefresh: true,
          },
        });
        launchTl
          .fromTo(
            ".final-rocket-group",
            { y: 54 },
            { y: -38, ease: "none" },
            0
          )
          .fromTo(
            ".final-rocket-exhaust",
            { scaleY: 0.45, transformOrigin: "50% 0%" },
            { scaleY: 1.4, ease: "none" },
            0
          );
      }

      const headline = section.querySelector<HTMLElement>(".final-headline");
      if (headline) {
        gsap.from(headline.querySelectorAll(".crew-char"), {
          yPercent: 112,
          opacity: 0,
          duration: 0.65,
          stagger: 0.015,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: headline,
            start: "top 88%",
            once: true,
            refreshPriority: -11,
            invalidateOnRefresh: true,
            onEnter: () => {
              headline
                .querySelector(".crew-word-wrap--accent")
                ?.classList.add("is-lit");
            },
          },
        });
      }

      gsap.from(".final-reveal-item", {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".final-call-cta",
          start: "top 88%",
          once: true,
          refreshPriority: -11,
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
          refreshPriority: -11,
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
      id="final-launch"
      className="band-midnight final-call-section"
      aria-labelledby="final-call-title"
    >
      <SpaceStarfield className="final-starfield" bright />

      <div className="section-container final-section-container">
        <div className="deep-space-window final-space-window" aria-hidden="true">
          <div className="final-window-hud">
            <span>LAUNCHPAD // IGNITION SEQUENCE</span>
            <DecryptedText text="ORBIT 12 // READY FOR LIFTOFF" speedMs={24} />
          </div>
          <svg
            viewBox="0 0 1296 320"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <radialGradient id="nebula-glow" cx="50%" cy="55%" r="50%">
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
              <path d="M121 130 L103 172 L125 162 Z" fill="#2f7bff" />
              <path d="M174 130 L192 172 L170 162 Z" fill="#2f7bff" />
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
          <p className="section-kicker final-reveal-item">
            <DecryptedText text="YOUR IDEA STARTS HERE" speedMs={28} />
          </p>
          <h2
            id="final-call-title"
            className="final-headline"
            aria-label="Bring a problem worth solving."
          >
            <SplitDisplayLines lines={FINAL_HEADLINE_LINES} />
          </h2>
          <div className="final-cta-actions final-reveal-item" data-registration-slot>
            <RegistrationButton
              label={"INITIATE LAUNCH \u2197"}
              className="btn-primary btn-hero-glow"
            />
            <a className="btn-secondary" href="#top" data-magnetic="true">
              Back to top <span aria-hidden="true">&#8593;</span>
            </a>
          </div>
          <span
            id="registration-status"
            className="final-call-status final-reveal-item"
          >
            {SKYVEX_DATA.unstopEventUrl
              ? "Team registration is open on Unstop."
              : "Registrations opening soon on Unstop"}
          </span>
        </div>

        <div
          className="final-telemetry-marquee"
          aria-label="SKYVEX '26 closing telemetry"
        >
          <div ref={marqueeTrackRef} className="final-telemetry-track">
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                className="final-telemetry-group"
                aria-hidden={dupIdx === 1}
              >
                {FINAL_MARQUEE_ITEMS.map((token, idx) => (
                  <span
                    key={`${dupIdx}-${idx}`}
                    className="final-marquee-token"
                  >
                    <span>{token}</span>
                    <span className="final-marquee-sep" aria-hidden="true">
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
