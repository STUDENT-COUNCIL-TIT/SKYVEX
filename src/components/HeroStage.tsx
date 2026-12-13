"use client";

import { useEffect, useRef } from "react";
import { RegistrationButton } from "@/components/RegistrationButton";
import { SpaceStarfield } from "@/components/SpaceStarfield";
import { SKYVEX_DATA } from "@/data/event";
import {
  prefersReducedMotion,
  subscribeNormalizedPointer,
} from "@/lib/viewportSignals";

function SplitCharacters({
  text,
  accentLastDot = false,
}: {
  text: string;
  accentLastDot?: boolean;
}) {
  return (
    <>
      {Array.from(text).map((char, index) => {
        const isFinalDot = accentLastDot && index === text.length - 1 && char === ".";
        if (char === " ") {
          return (
            <span key={index} className="hero-char-space" aria-hidden="true">
              {" "}
            </span>
          );
        }
        return (
          <span key={index} className="hero-char-mask" aria-hidden="true">
            <span
              className={
                isFinalDot ? "hero-char hero-char--amber" : "hero-char"
              }
            >
              {char}
            </span>
          </span>
        );
      })}
    </>
  );
}

function SatelliteSvg() {
  return (
    <svg viewBox="0 0 220 96" fill="none" className="hero-satellite-svg">
      <defs>
        <linearGradient id="solarPanelBlue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f1f4d" />
          <stop offset="50%" stopColor="#1e4ca3" />
          <stop offset="100%" stopColor="#090f24" />
        </linearGradient>
      </defs>
      {/* Left solar array */}
      <g transform="rotate(-14 48 50)">
        <rect
          x="10"
          y="22"
          width="64"
          height="24"
          rx="2"
          fill="url(#solarPanelBlue)"
          stroke="#9ec0ff"
          strokeWidth="0.9"
        />
        <rect
          x="10"
          y="54"
          width="64"
          height="24"
          rx="2"
          fill="url(#solarPanelBlue)"
          stroke="#9ec0ff"
          strokeWidth="0.9"
        />
        <line x1="26" y1="22" x2="26" y2="46" stroke="#9ec0ff" strokeOpacity="0.45" />
        <line x1="42" y1="22" x2="42" y2="46" stroke="#9ec0ff" strokeOpacity="0.45" />
        <line x1="58" y1="22" x2="58" y2="46" stroke="#9ec0ff" strokeOpacity="0.45" />
        <line x1="26" y1="54" x2="26" y2="78" stroke="#9ec0ff" strokeOpacity="0.45" />
        <line x1="42" y1="54" x2="42" y2="78" stroke="#9ec0ff" strokeOpacity="0.45" />
        <line x1="58" y1="54" x2="58" y2="78" stroke="#9ec0ff" strokeOpacity="0.45" />
      </g>
      {/* Center truss & pressurized modules */}
      <line x1="40" y1="48" x2="180" y2="48" stroke="#cbd4ef" strokeWidth="2.5" />
      <rect x="94" y="39" width="32" height="18" rx="4" fill="#d0daff" stroke="#385083" />
      <rect x="103" y="25" width="14" height="46" rx="4" fill="#eef2ff" stroke="#313d74" />
      <circle cx="110" cy="48" r="3" fill="#ff8a3d" />
      {/* Right solar array */}
      <g transform="rotate(-14 172 48)">
        <rect
          x="146"
          y="18"
          width="64"
          height="24"
          rx="2"
          fill="url(#solarPanelBlue)"
          stroke="#9ec0ff"
          strokeWidth="0.9"
        />
        <rect
          x="146"
          y="50"
          width="64"
          height="24"
          rx="2"
          fill="url(#solarPanelBlue)"
          stroke="#9ec0ff"
          strokeWidth="0.9"
        />
        <line x1="162" y1="18" x2="162" y2="42" stroke="#9ec0ff" strokeOpacity="0.45" />
        <line x1="178" y1="18" x2="178" y2="42" stroke="#9ec0ff" strokeOpacity="0.45" />
        <line x1="194" y1="18" x2="194" y2="42" stroke="#9ec0ff" strokeOpacity="0.45" />
        <line x1="162" y1="50" x2="162" y2="74" stroke="#9ec0ff" strokeOpacity="0.45" />
        <line x1="178" y1="50" x2="178" y2="74" stroke="#9ec0ff" strokeOpacity="0.45" />
        <line x1="194" y1="50" x2="194" y2="74" stroke="#9ec0ff" strokeOpacity="0.45" />
      </g>
    </svg>
  );
}

interface HeroStageProps {
  prizePartnerName: string;
}

export function HeroStage({ prizePartnerName }: HeroStageProps) {
  const heroRef = useRef<HTMLElement>(null);
  const earthParallaxRef = useRef<HTMLDivElement>(null);
  const astroParallaxRef = useRef<HTMLDivElement>(null);
  const satParallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroEl = heroRef.current;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = prefersReducedMotion();

    const earthEl = earthParallaxRef.current;
    const astroEl = astroParallaxRef.current;
    const satEl = satParallaxRef.current;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;
    let isHeroVisible = true;

    function scheduleTick() {
      if (!rafId && isHeroVisible && isFinePointer && !reducedMotion) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    }

    function updateParallax() {
      rafId = 0;
      if (!isHeroVisible || !earthEl || !astroEl || !satEl) return;

      curX += (targetX - curX) * 0.085;
      curY += (targetY - curY) * 0.085;

      earthEl.style.transform = `translate3d(${(-curX * 14).toFixed(2)}px, ${(
        -curY * 10
      ).toFixed(2)}px, 0) scale(1.04)`;

      satEl.style.transform = `translate3d(${(-curX * 26).toFixed(2)}px, ${(
        -curY * 18
      ).toFixed(2)}px, 0) rotateY(${(curX * 8).toFixed(2)}deg) rotateX(${(
        -curY * 6
      ).toFixed(2)}deg)`;

      astroEl.style.transform = `perspective(1200px) translate3d(${(
        curX * 32
      ).toFixed(2)}px, ${(curY * 22).toFixed(2)}px, 0) rotateY(${(
        curX * 6
      ).toFixed(2)}deg) rotateX(${(-curY * 5).toFixed(2)}deg)`;

      if (
        Math.abs(targetX - curX) > 0.0008 ||
        Math.abs(targetY - curY) > 0.0008
      ) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    }

    const observer = heroEl
      ? new IntersectionObserver(
          (entries) => {
            isHeroVisible = Boolean(entries[0]?.isIntersecting);
            heroEl.classList.toggle("hero-is-offscreen", !isHeroVisible);
            if (!isHeroVisible && rafId) {
              window.cancelAnimationFrame(rafId);
              rafId = 0;
            }
          },
          { rootMargin: "150px" }
        )
      : null;

    if (observer && heroEl) {
      observer.observe(heroEl);
    }

    const unsubscribePointer =
      isFinePointer && !reducedMotion && earthEl && astroEl && satEl
        ? subscribeNormalizedPointer((nx, ny) => {
            if (!isHeroVisible) return;
            targetX = nx;
            targetY = ny;
            scheduleTick();
          })
        : () => {};

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      unsubscribePointer();
    };
  }, []);

  return (
    <section
      ref={heroRef}
      id="top"
      className="hero-section hero-cosmic-stage"
    >
      <div className="hero-pinned-stage">
        {/* Multi-depth starfield background */}
        <SpaceStarfield className="hero-starfield" interactive />

        {/* Enormous Earth visual layer */}
        <div className="hero-earth-layer" aria-hidden="true">
          <div ref={earthParallaxRef} className="hero-earth-parallax">
            <img
              className="hero-earth-img"
              src="/hero/earth-space.webp"
              alt=""
              fetchPriority="high"
              decoding="async"
            />
          </div>
          <div className="hero-space-scrim" />
        </div>

        {/* Glowing Orange Orbital Trail connecting satellite/Earth toward Register CTA */}
        <svg
          className="hero-orbital-trail"
          viewBox="0 0 1440 820"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="orbitalTrailGrad"
              x1="1380"
              y1="140"
              x2="180"
              y2="760"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#ff8a3d" stopOpacity="0.15" />
              <stop offset="28%" stopColor="#ffaa6b" stopOpacity="0.95" />
              <stop offset="68%" stopColor="#ff8a3d" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#ff8a3d" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Secondary upper orbital shimmer behind Earth */}
          <path
            d="M780 185 C980 90 1220 110 1370 230"
            stroke="#ff8a3d"
            strokeOpacity="0.4"
            strokeWidth="1.25"
            strokeDasharray="6 6"
          />
          {/* Vector halo strokes replace costly fullscreen SVG feGaussianBlur */}
          <path
            d="M1420 265 C1060 395 660 520 248 648"
            stroke="url(#orbitalTrailGrad)"
            strokeOpacity="0.22"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M1420 265 C1060 395 660 520 248 648"
            stroke="url(#orbitalTrailGrad)"
            strokeOpacity="0.42"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Primary diagonal glowing laser orbital trail leading toward CTA button */}
          <path
            className="hero-orbital-trail-path"
            d="M1420 265 C1060 395 660 520 248 648"
            stroke="url(#orbitalTrailGrad)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Target anchor flare right near CTA button */}
          <circle cx="318" cy="624" r="8" fill="#ff8a3d" fillOpacity="0.28" />
          <circle cx="318" cy="624" r="3.5" fill="#ffaa6b" />
        </svg>

        {/* Orbiting ISS Satellite upper-right */}
        <div className="hero-satellite-layer" aria-hidden="true">
          <div ref={satParallaxRef} className="hero-satellite-parallax">
            <SatelliteSvg />
          </div>
        </div>

        {/* Main Hero Character: Floating Reaching Astronaut */}
        <div className="hero-astronaut-layer" aria-hidden="true">
          <div ref={astroParallaxRef} className="hero-astronaut-parallax">
            <div className="hero-astronaut-float">
              <img
                className="hero-astronaut-img"
                src="/hero/astronaut-cutout.webp"
                alt=""
                width={900}
                height={900}
                fetchPriority="high"
                decoding="async"
              />
            </div>
          </div>
        </div>

        {/* Left HUD Typography & Registration CTA */}
        <div className="hero-hud-container">
          <div className="hero-hud-copy">
            <div className="hero-eyebrow-wrap">
              <span className="hero-eyebrow-rule" aria-hidden="true" />
              <p className="launch-eyebrow">
                {`FLIGHT 26   /   EARTH DEPARTURE   /   BHOPAL, INDIA`}
              </p>
            </div>

            <h1 className="hero-display-title" aria-label="SKYVEX ’26 BUILD BEYOND.">
              <span className="hero-wordmark-cosmic">
                <SplitCharacters text="SKYVEX ’26" />
              </span>
              <span className="hero-title-beyond">
                <SplitCharacters text="BUILD BEYOND." accentLastDot />
              </span>
            </h1>

            <p className="hero-subtitle">A NATIONAL STARTUP HACKATHON</p>

            <p className="hero-mission-note">
              24-hour offline sprint · Teams of 3–4 at TIT Bhopal ·{" "}
              {SKYVEX_DATA.prizePool} prize pool · Prize partner:{" "}
              <span data-prize-partner-name>{prizePartnerName}</span>
            </p>

            <div className="hero-cta-wrap">
              <div className="hero-actions">
                <span data-registration-slot>
                  <RegistrationButton
                    label={"INITIATE LAUNCH \u2197"}
                    className="btn-primary btn-hero-glow"
                  />
                </span>
                <a className="btn-secondary" data-magnetic href="#themes">
                  Explore tracks <span aria-hidden="true">&#8599;</span>
                </a>
              </div>
            </div>

            <a className="hero-scroll-cue" href="#figures-bar">
              <span className="hero-scroll-icon" aria-hidden="true">
                &#8595;
              </span>
              <span>SCROLL TO EXPLORE</span>
            </a>
          </div>
        </div>

        {/* Bottom HUD Telemetry Frame */}
        <div className="hero-bottom-hud" aria-hidden="true">
          <div className="hero-hud-badge hero-hud-badge--left">
            <span>BHOPAL // INDIA</span>
            <span className="hero-hud-sep">&middot;</span>
            <span>DEADLINE: 28 DEC &rsquo;26</span>
          </div>
          <div className="hero-hud-badge hero-hud-badge--right">
            <span>{SKYVEX_DATA.prizePool} POOL</span>
            <span className="hero-hud-sep">&middot;</span>
            <span>ORBIT 01 ///</span>
          </div>
        </div>
      </div>
    </section>
  );
}
