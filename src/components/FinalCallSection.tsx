"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import { SpaceStarfield } from "@/components/SpaceStarfield";
import { DecryptedText } from "@/components/crew/DecryptedText";
import { SplitDisplayLines } from "@/components/crew/SplitDisplayLines";
import { SKYVEX_DATA } from "@/data/event";
import { useScrollMarquee } from "@/lib/useScrollMarquee";
import { onIntroReady, prefersReducedMotion } from "@/lib/viewportSignals";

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

const IGNITION_SPARKS = [
  { cx: 618, cy: 196, dx: -38, dy: 44, r: 2.6 },
  { cx: 632, cy: 204, dx: -22, dy: 58, r: 2.0 },
  { cx: 648, cy: 208, dx: 0, dy: 64, r: 3.1 },
  { cx: 664, cy: 204, dx: 24, dy: 56, r: 2.2 },
  { cx: 678, cy: 196, dx: 40, dy: 46, r: 2.5 },
  { cx: 640, cy: 214, dx: -14, dy: 70, r: 1.8 },
  { cx: 656, cy: 214, dx: 14, dy: 68, r: 1.8 },
] as const;

export function FinalCallSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const launchpadRef = useRef<HTMLDivElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const redirectTimerRef = useRef<number>(0);
  const launchTlRef = useRef<gsap.core.Timeline | null>(null);
  const idleTlRef = useRef<gsap.core.Timeline | null>(null);

  const [isLaunching, setIsLaunching] = useState(false);

  useScrollMarquee(sectionRef, marqueeTrackRef, 30);

  function resetLaunchpadState() {
    window.clearTimeout(redirectTimerRef.current);
    redirectTimerRef.current = 0;
    launchTlRef.current?.kill();
    launchTlRef.current = null;
    setIsLaunching(false);

    const pad = launchpadRef.current;
    if (!pad) return;
    gsap.set(pad.querySelector(".final-rocket-group"), {
      x: 0,
      y: 0,
      scale: 1,
      opacity: 1,
    });
    gsap.set(pad.querySelector(".final-rocket-exhaust"), {
      scaleX: 1,
      scaleY: 1,
      opacity: 0.9,
      transformOrigin: "50% 0%",
    });
    gsap.set(pad.querySelector(".final-ignition-halo"), {
      scale: 0.7,
      opacity: 0,
      transformOrigin: "50% 50%",
    });
    gsap.set(pad.querySelectorAll(".final-ignition-spark"), {
      x: 0,
      y: 0,
      opacity: 0,
      scale: 1,
    });
  }

  function handleInitiateLaunch(event: MouseEvent<HTMLAnchorElement>) {
    if (
      !SKYVEX_DATA.unstopEventUrl ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();
    if (isLaunching) return;

    const targetUrl = SKYVEX_DATA.unstopEventUrl;
    if (prefersReducedMotion()) {
      window.location.assign(targetUrl);
      return;
    }

    setIsLaunching(true);
    const pad = launchpadRef.current;

    if (pad) {
      const rocketGroup = pad.querySelector<SVGGElement>(".final-rocket-group");
      const exhaust = pad.querySelector<SVGPathElement>(".final-rocket-exhaust");
      const halo = pad.querySelector<SVGCircleElement>(".final-ignition-halo");
      const sparks = pad.querySelectorAll<SVGCircleElement>(
        ".final-ignition-spark"
      );

      idleTlRef.current?.scrollTrigger?.kill();
      idleTlRef.current?.kill();
      launchTlRef.current?.kill();
      const tl = gsap.timeline();
      launchTlRef.current = tl;

      if (halo) {
        tl.fromTo(
          halo,
          { scale: 0.65, opacity: 0 },
          {
            scale: 1.55,
            opacity: 0.95,
            duration: 0.24,
            ease: "power2.out",
          },
          0
        ).to(
          halo,
          {
            scale: 2.1,
            opacity: 0,
            duration: 0.5,
            ease: "power2.in",
          },
          0.26
        );
      }

      if (exhaust) {
        tl.to(
          exhaust,
          {
            scaleX: 1.48,
            scaleY: 2.45,
            opacity: 1,
            transformOrigin: "50% 0%",
            duration: 0.22,
            ease: "power2.out",
          },
          0
        );
      }

      sparks.forEach((spark, idx) => {
        const spec = IGNITION_SPARKS[idx];
        if (!spec) return;
        tl.fromTo(
          spark,
          { x: 0, y: 0, opacity: 1, scale: 1 },
          {
            x: spec.dx,
            y: spec.dy,
            opacity: 0,
            scale: 0.25,
            duration: 0.56,
            ease: "power2.out",
          },
          0.04 + idx * 0.015
        );
      });

      if (rocketGroup) {
        tl.to(
          rocketGroup,
          { x: -3, y: 2.5, duration: 0.055, ease: "none" },
          0
        )
          .to(
            rocketGroup,
            { x: 3, y: 0.5, duration: 0.055, ease: "none" },
            0.055
          )
          .to(
            rocketGroup,
            { x: 0, y: -2, duration: 0.055, ease: "none" },
            0.11
          )
          .to(
            rocketGroup,
            {
              y: -360,
              scale: 0.86,
              opacity: 0,
              duration: 0.58,
              ease: "power3.in",
            },
            0.165
          );
      }
    }

    redirectTimerRef.current = window.setTimeout(() => {
      window.location.assign(targetUrl);
    }, 780);
  }

  useEffect(() => {
    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) {
        resetLaunchpadState();
      }
    }
    window.addEventListener("pageshow", handlePageShow);

    const section = sectionRef.current;
    if (!section) {
      return () => {
        window.removeEventListener("pageshow", handlePageShow);
        window.clearTimeout(redirectTimerRef.current);
      };
    }

    if (prefersReducedMotion()) {
      section
        .querySelector(".crew-word-wrap--accent")
        ?.classList.add("is-lit");
      return () => {
        window.removeEventListener("pageshow", handlePageShow);
        window.clearTimeout(redirectTimerRef.current);
      };
    }

    gsap.registerPlugin(ScrollTrigger);

    let ctx: gsap.Context | null = null;
    const cancelIntro = onIntroReady(() => {
      ctx = gsap.context(() => {
        const launchpad = launchpadRef.current;
        if (launchpad) {
          const idleTl = gsap.timeline({
            scrollTrigger: {
              trigger: launchpad,
              start: "top 88%",
              end: "center 35%",
              scrub: 0.9,
              refreshPriority: -11,
            },
          });
          idleTlRef.current = idleTl;
          idleTl
            .fromTo(
              ".final-rocket-group",
              { y: 38 },
              { y: 0, ease: "none" },
              0
            )
            .fromTo(
              ".final-rocket-exhaust",
              { scaleY: 0.65, transformOrigin: "50% 0%" },
              { scaleY: 1.15, ease: "none" },
              0
            );
        }

        const headline = section.querySelector<HTMLElement>(".final-headline");
        if (headline) {
          gsap.from(headline.querySelectorAll(".crew-char"), {
            yPercent: 112,
            opacity: 0,
            duration: 0.56,
            stagger: 0.048,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: headline,
              start: "top 88%",
              once: true,
              refreshPriority: -11,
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
          },
        });
      }, section);
    });

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      window.clearTimeout(redirectTimerRef.current);
      launchTlRef.current?.kill();
      cancelIntro();
      ctx?.revert();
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
        <div
          ref={launchpadRef}
          className={`final-launchpad-unified${isLaunching ? " is-launching" : ""}`}
        >
          <div className="final-window-hud">
            <span>LAUNCHPAD // IGNITION SEQUENCE</span>
            <span>
              {isLaunching ? (
                "IGNITION ACTIVE // REDIRECTING TO UNSTOP"
              ) : (
                <DecryptedText text="ORBIT 12 // READY FOR LIFTOFF" speedMs={24} />
              )}
            </span>
          </div>

          <div className="final-rocket-bay" aria-hidden="true">
            <svg
              viewBox="0 0 1296 270"
              fill="none"
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                <radialGradient id="nebula-glow" cx="50%" cy="62%" r="55%">
                  <stop offset="0%" stopColor="#5b3cff" stopOpacity="0.48" />
                  <stop offset="55%" stopColor="#2f7bff" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#05060f" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="ignition-halo-grad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ff8a3d" stopOpacity="0.95" />
                  <stop offset="50%" stopColor="#2f7bff" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#05060f" stopOpacity="0" />
                </radialGradient>
                <linearGradient
                  id="rocket-exhaust"
                  x1="0%"
                  y1="0%"
                  x2="0%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#ff8a3d" stopOpacity="0.98" />
                  <stop offset="55%" stopColor="#2f7bff" stopOpacity="0.52" />
                  <stop offset="100%" stopColor="#ff8a3d" stopOpacity="0" />
                </linearGradient>
              </defs>
              <rect width="1296" height="270" fill="url(#nebula-glow)" />
              <path
                d="M129.6 254 C360 128 936 128 1166.4 254"
                stroke="#313d74"
                strokeOpacity="0.6"
                strokeWidth="1.5"
              />
              {DEEP_SPACE_STARS.map(([cx, cy], index) => (
                <circle
                  key={index}
                  cx={cx}
                  cy={Math.min(cy, 255)}
                  r={index % 9 === 0 ? 1.8 : 0.9}
                  fill="#d0daff"
                  fillOpacity={index % 9 === 0 ? 0.85 : 0.45}
                />
              ))}
              <circle
                className="final-ignition-halo"
                cx="648"
                cy="194"
                r="62"
                fill="url(#ignition-halo-grad)"
                opacity="0"
              />
              {IGNITION_SPARKS.map((spark, idx) => (
                <circle
                  key={idx}
                  className="final-ignition-spark"
                  cx={spark.cx}
                  cy={spark.cy}
                  r={spark.r}
                  fill={idx % 2 === 0 ? "#ff8a3d" : "#7cb4ff"}
                  opacity="0"
                />
              ))}
              <g transform="translate(500.5, 12.5)">
                <g className="final-rocket-group">
                  <path
                    className="final-rocket-exhaust"
                    d="M147.5 182 L132 252 Q147.5 236 163 252 Z"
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
              </g>
            </svg>
          </div>

          <div className="final-call-cta final-call-cta--merged">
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
              {SKYVEX_DATA.unstopEventUrl ? (
                <a
                  className="btn-primary btn-hero-glow final-launch-trigger"
                  href={SKYVEX_DATA.unstopEventUrl}
                  onClick={handleInitiateLaunch}
                  data-magnetic
                >
                  {isLaunching ? "LAUNCHING\u2026 \u2197" : "INITIATE LAUNCH \u2197"}
                </a>
              ) : (
                <span
                  className="btn-primary btn-hero-glow registration-pending"
                  aria-disabled="true"
                >
                  Registration Opening Soon
                </span>
              )}
              <a className="btn-secondary" href="#top" data-magnetic="true">
                Back to top <span aria-hidden="true">&#8593;</span>
              </a>
            </div>
            <span
              id="registration-status"
              className="final-call-status final-reveal-item"
            >
              {isLaunching
                ? "Liftoff initiated — redirecting to Unstop..."
                : SKYVEX_DATA.unstopEventUrl
                  ? "Team registration is open on Unstop."
                  : "Registrations opening soon on Unstop"}
            </span>
          </div>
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
