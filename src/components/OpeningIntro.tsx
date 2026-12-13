"use client";

import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { notifyIntroComplete } from "@/lib/viewportSignals";

const VIDEO_PRELOADER_SRC =
  "/video%20preloader/Rocket_launching_into_space_74190a98_t0-6.6_1080p%20(1).mp4";

interface RegionSnapshot {
  region: HTMLElement;
  inert: boolean;
  ariaHidden: string | null;
}

export function OpeningIntro() {
  const [removed, setRemoved] = useState(false);

  const introRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const skipButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const intro = introRef.current;
    const backdrop = backdropRef.current;
    const stage = stageRef.current;
    const video = videoRef.current;
    const skipButton = skipButtonRef.current;

    if (
      !root.classList.contains("opening-intro-pending") ||
      !intro ||
      !backdrop ||
      !stage ||
      !video ||
      !skipButton
    ) {
      if (!root.classList.contains("opening-intro-pending")) {
        setRemoved(true);
      }
      return;
    }

    const mainContent = document.getElementById("main");
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const protectedRegions = [
      ...document.querySelectorAll<HTMLElement>(
        ".skip-link, .site-header, #main, .site-footer"
      ),
    ];
    const originalRegionState: RegionSnapshot[] = protectedRegions.map(
      (region) => ({
        region,
        inert: region.inert,
        ariaHidden: region.getAttribute("aria-hidden"),
      })
    );

    let closing = false;
    let cleanedUp = false;
    let hasProgressed = false;
    let guardTimer = 0;
    let maxDurationTimer = 0;

    const ctx = gsap.context(() => {}, document.body);

    function restoreRegionsAndBody() {
      document.body.classList.remove("opening-intro-playing");
      originalRegionState.forEach(({ region, inert, ariaHidden }) => {
        region.inert = inert;
        if (ariaHidden === null) region.removeAttribute("aria-hidden");
        else region.setAttribute("aria-hidden", ariaHidden);
      });
    }

    function clearTimers() {
      window.clearTimeout(guardTimer);
      window.clearTimeout(maxDurationTimer);
    }

    function detachListeners() {
      document.removeEventListener("keydown", handleKeydown);
      motionPreference.removeEventListener("change", handleMotionPreference);
      window.removeEventListener("pagehide", handlePageHide);
      skipButton?.removeEventListener("click", handleSkipClick);
      video?.removeEventListener("timeupdate", handleTimeUpdate);
      video?.removeEventListener("ended", handleVideoEnded);
      video?.removeEventListener("error", handleVideoError);
    }

    function releaseVideoBuffers() {
      if (!video) return;
      try {
        video.pause();
        video.removeAttribute("src");
        video.load();
      } catch {
        // Ignore teardown issues during navigation
      }
    }

    function finishSequence(focusMain = false) {
      clearTimers();
      detachListeners();
      releaseVideoBuffers();
      intro?.setAttribute("aria-hidden", "true");
      restoreRegionsAndBody();
      root.classList.remove("opening-intro-pending");
      notifyIntroComplete();
      if (!cleanedUp) {
        setRemoved(true);
        if (focusMain) mainContent?.focus({ preventScroll: true });
      }
    }

    function runFadeToBlackAndReveal(isSkip = false) {
      if (closing || cleanedUp) return;
      closing = true;
      clearTimers();

      const k = isSkip ? 0.58 : 1;

      const heroEarth =
        document.querySelector<HTMLElement>(".hero-earth-layer");
      const heroAstronaut = document.querySelector<HTMLElement>(
        ".hero-astronaut-layer"
      );
      const heroSatellite = document.querySelector<HTMLElement>(
        ".hero-satellite-layer"
      );
      const trailPath = document.querySelector<SVGGeometryElement>(
        ".hero-orbital-trail-path"
      );
      const trailGlow = document.querySelector<HTMLElement>(
        ".hero-orbital-trail"
      );
      const heroEyebrow = document.querySelector<HTMLElement>(
        ".hero-eyebrow-wrap"
      );
      const heroChars = [
        ...document.querySelectorAll<HTMLElement>(".hero-char"),
      ];
      const heroSubCopy = [
        ...document.querySelectorAll<HTMLElement>(
          ".hero-subtitle, .hero-mission-note"
        ),
      ];
      const heroCtaGlow = document.querySelector<HTMLElement>(
        ".hero-cta-wrap"
      );
      const heroHudCorners = [
        ...document.querySelectorAll<HTMLElement>(
          ".site-header, .hero-scroll-cue, .hero-hud-badge, .figures-bar"
        ),
      ];

      const allHeroTargets = [
        heroEarth,
        heroAstronaut,
        heroSatellite,
        trailGlow,
        heroEyebrow,
        ...heroChars,
        ...heroSubCopy,
        heroCtaGlow,
        ...heroHudCorners,
      ].filter((el): el is HTMLElement => Boolean(el));

      ctx.add(() => {
        // Keep hero elements primed hidden behind solid #000000 backdrop.
        if (heroEarth) {
          gsap.set(heroEarth, { opacity: 0, scale: 1.12, x: 36 });
        }
        if (heroAstronaut) {
          gsap.set(heroAstronaut, { opacity: 0, scale: 0.72, y: 40 });
        }
        if (heroSatellite) {
          gsap.set(heroSatellite, { opacity: 0, x: 30, y: -18 });
        }
        if (trailGlow) {
          gsap.set(trailGlow, { opacity: 0 });
        }
        let trailLen = 1600;
        if (trailPath && typeof trailPath.getTotalLength === "function") {
          trailLen = trailPath.getTotalLength();
          gsap.set(trailPath, {
            strokeDasharray: trailLen,
            strokeDashoffset: trailLen,
          });
        }
        if (heroEyebrow) {
          gsap.set(heroEyebrow, { opacity: 0, y: 16 });
        }
        if (heroChars.length > 0) {
          gsap.set(heroChars, { opacity: 0, yPercent: 110, rotateX: -28 });
        }
        if (heroSubCopy.length > 0) {
          gsap.set(heroSubCopy, { opacity: 0, y: 18 });
        }
        if (heroCtaGlow) {
          gsap.set(heroCtaGlow, { opacity: 0, scale: 0.9, y: 16 });
        }
        if (heroHudCorners.length > 0) {
          gsap.set(heroHudCorners, { opacity: 0, y: 14 });
        }

        // Keep intro visible with explicit display while removing CSS pre-paint class.
        intro!.style.display = "block";
        root.classList.remove("opening-intro-pending");

        const tl = gsap.timeline({
          onComplete: () => {
            video?.pause();
            if (trailPath) {
              gsap.set(trailPath, {
                clearProps: "strokeDasharray,strokeDashoffset",
              });
            }
            gsap.set(allHeroTargets, { clearProps: "all" });
            finishSequence(isSkip);
          },
        });

        // 1. Fade video and Skip control cleanly into pure #000000 black (opacity-only keeps HW video overlay).
        tl.to(
          skipButton,
          {
            opacity: 0,
            duration: 0.2 * k,
            ease: "power2.out",
          },
          0
        )
          .to(
            stage,
            {
              opacity: 0,
              duration: 0.48 * k,
              ease: "power2.inOut",
            },
            0
          )
          .call(
            () => {
              video?.pause();
            },
            [],
            0.5 * k
          );

        // 2. Brief pure-black hold, then fade black out as landing Hero animates in.
        const revealStart = 0.64 * k;

        tl.to(
          backdrop,
          {
            opacity: 0,
            duration: 0.72 * k,
            ease: "power2.inOut",
          },
          revealStart
        );

        if (heroEarth) {
          tl.to(
            heroEarth,
            {
              opacity: 1,
              scale: 1,
              x: 0,
              duration: 1.0 * k,
              ease: "power2.out",
            },
            revealStart + 0.08 * k
          );
        }

        if (trailGlow && trailPath) {
          tl.to(
            trailGlow,
            { opacity: 1, duration: 0.22 * k },
            revealStart + 0.22 * k
          );
          tl.to(
            trailPath,
            {
              strokeDashoffset: 0,
              duration: 0.88 * k,
              ease: "power2.inOut",
            },
            revealStart + 0.22 * k
          );
        }

        if (heroAstronaut) {
          tl.to(
            heroAstronaut,
            {
              opacity: 1,
              scale: 1,
              y: 0,
              duration: 1.0 * k,
              ease: "power3.out",
            },
            revealStart + 0.26 * k
          );
        }

        if (heroSatellite) {
          tl.to(
            heroSatellite,
            {
              opacity: 1,
              x: 0,
              y: 0,
              duration: 0.8 * k,
              ease: "power3.out",
            },
            revealStart + 0.36 * k
          );
        }

        if (heroEyebrow) {
          tl.to(
            heroEyebrow,
            {
              opacity: 1,
              y: 0,
              duration: 0.48 * k,
              ease: "power3.out",
            },
            revealStart + 0.42 * k
          );
        }

        if (heroChars.length > 0) {
          tl.to(
            heroChars,
            {
              opacity: 1,
              yPercent: 0,
              rotateX: 0,
              stagger: 0.02 * k,
              duration: 0.52 * k,
              ease: "power3.out",
            },
            revealStart + 0.48 * k
          );
        }

        if (heroSubCopy.length > 0) {
          tl.to(
            heroSubCopy,
            {
              opacity: 1,
              y: 0,
              stagger: 0.08 * k,
              duration: 0.52 * k,
              ease: "power3.out",
            },
            revealStart + 0.68 * k
          );
        }

        if (heroCtaGlow) {
          tl.to(
            heroCtaGlow,
            {
              opacity: 1,
              scale: 1,
              y: 0,
              duration: 0.54 * k,
              ease: "back.out(1.35)",
            },
            revealStart + 0.74 * k
          );
        }

        if (heroHudCorners.length > 0) {
          tl.to(
            heroHudCorners,
            {
              opacity: 1,
              y: 0,
              stagger: 0.05 * k,
              duration: 0.48 * k,
              ease: "power2.out",
            },
            revealStart + 0.78 * k
          );
        }
      });
    }

    function handleTimeUpdate() {
      if (!video || closing || cleanedUp) return;
      if (video.currentTime > 0.05) {
        hasProgressed = true;
      }
      if (
        Number.isFinite(video.duration) &&
        video.duration > 1 &&
        video.duration - video.currentTime <= 0.45
      ) {
        runFadeToBlackAndReveal(false);
      }
    }

    function handleVideoEnded() {
      runFadeToBlackAndReveal(false);
    }

    function handleVideoError() {
      runFadeToBlackAndReveal(true);
    }

    function handleSkipClick() {
      runFadeToBlackAndReveal(true);
    }

    function handleKeydown(event: KeyboardEvent) {
      if (event.key === "Escape" && !closing) runFadeToBlackAndReveal(true);
    }

    function handleMotionPreference(event: MediaQueryListEvent) {
      if (event.matches) finishSequence(false);
    }

    function handlePageHide() {
      clearTimers();
      ctx.revert();
      if (!closing) finishSequence(false);
    }

    if (motionPreference.matches) {
      finishSequence(false);
      return;
    }

    protectedRegions.forEach((region) => {
      region.inert = true;
      region.setAttribute("aria-hidden", "true");
    });

    intro.setAttribute("aria-hidden", "false");
    document.body.classList.add("opening-intro-playing");

    if (!closing && !cleanedUp) {
      if (!video.getAttribute("src")) {
        video.setAttribute("src", VIDEO_PRELOADER_SRC);
      }
      if (video.currentTime > 0.1) {
        video.currentTime = 0;
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((error: unknown) => {
          const errName =
            error instanceof DOMException ? error.name : undefined;
          if (errName === "AbortError") return;
          if (!cleanedUp && !closing) {
            runFadeToBlackAndReveal(true);
          }
        });
      }
    }

    guardTimer = window.setTimeout(() => {
      if (!hasProgressed && video.paused && !closing) {
        runFadeToBlackAndReveal(true);
      }
    }, 5000);

    maxDurationTimer = window.setTimeout(() => {
      if (!closing) {
        runFadeToBlackAndReveal(false);
      }
    }, 12000);

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("ended", handleVideoEnded);
    video.addEventListener("error", handleVideoError);
    skipButton.addEventListener("click", handleSkipClick);
    document.addEventListener("keydown", handleKeydown);
    motionPreference.addEventListener("change", handleMotionPreference);
    window.addEventListener("pagehide", handlePageHide, { once: true });

    return () => {
      cleanedUp = true;
      clearTimers();
      detachListeners();
      video.pause();
      ctx.revert();
      intro.setAttribute("aria-hidden", "true");
      restoreRegionsAndBody();
    };
  }, []);

  if (removed) return null;

  return (
    <div
      ref={introRef}
      className="opening-intro"
      id="opening-intro"
      role="dialog"
      aria-modal="true"
      aria-labelledby="opening-title"
      aria-hidden="true"
    >
      <span className="sr-only" id="opening-title">
        SKYVEX &rsquo;26 Launch Sequence
      </span>

      <div
        ref={backdropRef}
        className="opening-intro-backdrop"
        aria-hidden="true"
      />

      <div ref={stageRef} className="opening-video-stage">
        <video
          ref={videoRef}
          className="opening-video"
          src={VIDEO_PRELOADER_SRC}
          autoPlay
          muted
          playsInline
          preload="auto"
        />

        <button
          ref={skipButtonRef}
          className="opening-skip opening-skip--corner"
          id="opening-skip"
          type="button"
          data-magnetic
        >
          Skip intro <span aria-hidden="true">&#8594;</span>
        </button>
      </div>
    </div>
  );
}
