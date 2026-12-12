"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

interface LocomotiveScrollLike {
  start: () => void;
  stop: () => void;
  resize: () => void;
  destroy: () => void;
  scrollTo: (
    target: number | string | HTMLElement,
    options?: {
      offset?: number;
      duration?: number;
      easing?: (t: number) => number;
      immediate?: boolean;
    }
  ) => void;
}

const LIQUID_EASE = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

export function SmoothScrollManager() {
  const pathname = usePathname();

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    gsap.ticker.lagSmoothing(0);

    let locomotive: LocomotiveScrollLike | null = null;
    let isDisposed = false;
    let journeyInitialized = false;
    let resizeDebounce = 0;
    let aboutPinTrigger: ScrollTrigger | null = null;

    const tickerMap = new Map<() => void, () => void>();
    const mainElement = document.getElementById("main");
    const gsapCtx = gsap.context(() => {}, mainElement ?? undefined);
    let scrollMm: gsap.MatchMedia | null = null;

    let bodyObserver: MutationObserver | null = null;
    let htmlObserver: MutationObserver | null = null;
    let contentResizeObserver: ResizeObserver | null = null;

    function isIntroActive() {
      return (
        document.body.classList.contains("opening-intro-playing") ||
        document.documentElement.classList.contains("opening-intro-pending")
      );
    }

    function syncScrollLock() {
      if (!locomotive) return;
      const locked =
        isIntroActive() ||
        document.body.classList.contains("menu-open") ||
        Boolean(document.querySelector("dialog[open]"));

      if (locked) {
        locomotive.stop();
      } else {
        locomotive.start();
        if (!journeyInitialized) {
          setupScrollJourney();
        }
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      }
    }

    function handleAnchorClick(event: MouseEvent) {
      if (!locomotive) return;
      const targetEl = event.target as HTMLElement | null;
      const anchor = targetEl?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref) return;

      let hash = "";
      if (rawHref.startsWith("#")) {
        hash = rawHref;
      } else if (rawHref.startsWith("/#") && window.location.pathname === "/") {
        hash = rawHref.slice(1);
      } else {
        return;
      }

      if (hash.length <= 1) return;

      if (hash === "#top") {
        event.preventDefault();
        locomotive.scrollTo(0, {
          duration: 1.35,
          easing: LIQUID_EASE,
        });
        return;
      }

      const section = document.querySelector<HTMLElement>(hash);
      if (!section) return;

      event.preventDefault();
      if (hash === "#about" && aboutPinTrigger) {
        locomotive.scrollTo(aboutPinTrigger.start + 4, {
          duration: 1.25,
          easing: LIQUID_EASE,
        });
        return;
      }

      locomotive.scrollTo(section, {
        offset: -80,
        duration: 1.35,
        easing: LIQUID_EASE,
      });
    }

    function handleMissionJump(event: Event) {
      if (!locomotive) return;
      const customEvent = event as CustomEvent<{ stageIndex: number }>;
      const stageIdx = customEvent.detail?.stageIndex ?? 0;

      if (aboutPinTrigger && aboutPinTrigger.end > aboutPinTrigger.start) {
        const stops = [0.05, 0.26, 0.48, 0.68, 0.85];
        const targetProgress = stops[stageIdx] ?? 0.05;
        const targetY =
          aboutPinTrigger.start +
          targetProgress * (aboutPinTrigger.end - aboutPinTrigger.start);

        locomotive.scrollTo(
          Math.max(
            aboutPinTrigger.start + 4,
            Math.min(aboutPinTrigger.end - 8, targetY)
          ),
          {
            duration: 1.05,
            easing: LIQUID_EASE,
          }
        );
        return;
      }

      const targetCard = document.querySelector<HTMLElement>(
        `.mission-station-node[data-station-index="${stageIdx}"]`
      );
      if (targetCard) {
        locomotive.scrollTo(targetCard, {
          offset: -108,
          duration: 1.05,
          easing: LIQUID_EASE,
        });
      }
    }

    function setupScrollJourney() {
      if (journeyInitialized || isDisposed) return;
      journeyInitialized = true;
      if (pathname !== "/") return;

      // MatchMedia isolates pinned desktop departure cleanly from narrow mobile viewports.
      scrollMm = gsap.matchMedia();

      scrollMm.add("(min-width: 901px)", () => {
        const heroSection = document.querySelector<HTMLElement>(
          ".hero-cosmic-stage"
        );
        if (heroSection) {
          const heroDeparture = gsap.timeline({
            scrollTrigger: {
              trigger: heroSection,
              start: "top top",
              end: "+=68%",
              pin: true,
              scrub: 1.05,
              anticipatePin: 1,
            },
          });

          heroDeparture
            .to(
              ".hero-hud-container",
              { y: -72, opacity: 0.12, ease: "none" },
              0
            )
            .to(
              ".hero-earth-layer",
              { scale: 1.18, xPercent: 4, yPercent: 8, ease: "none" },
              0
            )
            .to(
              ".hero-astronaut-layer",
              {
                scale: 1.26,
                yPercent: -10,
                xPercent: -3,
                rotate: 2.5,
                ease: "none",
              },
              0
            )
            .to(
              ".hero-satellite-layer",
              { xPercent: 18, yPercent: -14, scale: 0.88, ease: "none" },
              0
            )
            .to(
              ".hero-orbital-trail",
              { scale: 1.08, opacity: 0.3, ease: "none" },
              0
            );
        }

        // Pinned 5-Stage Space Exploration Sequence in 01 / About
        const aboutSection = document.querySelector<HTMLElement>(
          ".about-mission-section"
        );
        const aboutPin = document.querySelector<HTMLElement>(
          ".about-mission-pin"
        );
        if (aboutSection && aboutPin) {
          const orbitActive = aboutSection.querySelector<SVGPathElement>(
            ".about-orbit-track-active"
          );
          let orbitLength = 1200;
          if (orbitActive && typeof orbitActive.getTotalLength === "function") {
            orbitLength = Math.max(100, orbitActive.getTotalLength());
            gsap.set(orbitActive, {
              strokeDasharray: orbitLength,
              strokeDashoffset: orbitLength * 0.86,
            });
          }

          // Earth entry scale 0.7 -> 1.0 prior to pinning under header
          gsap.fromTo(
            ".about-earth-scale-wrap",
            { scale: 0.7 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: aboutSection,
                start: "top 95%",
                end: "top 80px",
                scrub: 0.85,
              },
            }
          );

          let lastEmittedKey = "";
          const missionTl = gsap.timeline({
            scrollTrigger: {
              trigger: aboutPin,
              start: "top 80px",
              end: "+=235%",
              pin: true,
              scrub: 0.9,
              anticipatePin: 1,
              snap: {
                snapTo: [0, 0.2, 0.4, 0.6, 0.8, 0.96],
                duration: { min: 0.2, max: 0.45 },
                delay: 0.08,
                ease: "power2.out",
              },
              onUpdate: (self) => {
                const p = self.progress;
                aboutSection.dataset.missionProgress = p.toFixed(4);

                const stageIdx =
                  p < 0.19
                    ? 0
                    : p < 0.39
                      ? 1
                      : p < 0.59
                        ? 2
                        : p < 0.79
                          ? 3
                          : 4;
                const overview = p >= 0.9;
                const key = `${stageIdx}:${overview}`;
                if (key !== lastEmittedKey) {
                  lastEmittedKey = key;
                  aboutSection.dispatchEvent(
                    new CustomEvent("skyvex:mission-stage", {
                      detail: { stageIndex: stageIdx, overview },
                    })
                  );
                }
              },
            },
          });

          aboutPinTrigger = missionTl.scrollTrigger ?? null;

          if (orbitActive) {
            missionTl.to(
              orbitActive,
              { strokeDashoffset: 0, ease: "none", duration: 0.84 },
              0
            );
          }

          missionTl
            .to(
              ".about-astronaut-wrap",
              { y: -16, x: 10, ease: "none", duration: 0.85 },
              0
            )
            .fromTo(
              ".mission-station-node--launch .mission-station-art",
              { y: 0 },
              { y: -12, ease: "power2.out", duration: 0.16 },
              0.72
            )
            .fromTo(
              ".mission-launch-ignition",
              { opacity: 0.22, scale: 0.72 },
              { opacity: 1, scale: 1.34, ease: "power2.out", duration: 0.16 },
              0.72
            )
            .to(
              ".about-earth-stage",
              { scale: 0.86, y: -6, ease: "power2.out", duration: 0.12 },
              0.88
            );
        }
      });

      scrollMm.add("(max-width: 900px)", () => {
        aboutPinTrigger = null;
        const heroSection = document.querySelector<HTMLElement>(
          ".hero-cosmic-stage"
        );
        if (heroSection) {
          gsap.to(".hero-earth-layer", {
            scale: 1.12,
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: heroSection,
              start: "top top",
              end: "bottom top",
              scrub: 0.85,
            },
          });
          gsap.to(".hero-astronaut-layer", {
            scale: 1.14,
            yPercent: -6,
            ease: "none",
            scrollTrigger: {
              trigger: heroSection,
              start: "top top",
              end: "bottom top",
              scrub: 0.85,
            },
          });
        }

        const aboutSection = document.querySelector<HTMLElement>(
          ".about-mission-section"
        );
        if (aboutSection) {
          gsap.fromTo(
            ".about-earth-scale-wrap",
            { scale: 0.76 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: ".about-earth-stage",
                start: "top 92%",
                end: "center center",
                scrub: 0.85,
              },
            }
          );

          const mobileStations = gsap.utils.toArray<HTMLElement>(
            ".about-mission-section .mission-station-node"
          );
          mobileStations.forEach((node, idx) => {
            ScrollTrigger.create({
              trigger: node,
              start: "top 72%",
              end: "bottom 32%",
              onEnter: () => {
                aboutSection.dispatchEvent(
                  new CustomEvent("skyvex:mission-stage", {
                    detail: { stageIndex: idx, overview: false },
                  })
                );
              },
              onEnterBack: () => {
                aboutSection.dispatchEvent(
                  new CustomEvent("skyvex:mission-stage", {
                    detail: { stageIndex: idx, overview: false },
                  })
                );
              },
            });
          });
        }
      });

      gsapCtx.add(() => {
        // Masked headline character reveal + ambient station float inside 01 / About
        const aboutHeadline = document.querySelector<HTMLElement>(
          ".about-mission-headline"
        );
        if (aboutHeadline) {
          gsap.from(".about-mission-headline .about-char", {
            yPercent: 112,
            opacity: 0,
            duration: 0.62,
            stagger: 0.016,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: aboutHeadline,
              start: "top 88%",
              once: true,
              onEnter: () => {
                aboutHeadline
                  .querySelector(".about-word-wrap--accent")
                  ?.classList.add("is-lit");
              },
            },
          });

          gsap.from(
            ".about-briefing-copy .about-telemetry-bar, .about-briefing-copy .about-lead-copy, .about-briefing-copy .about-sub-copy",
            {
              y: 20,
              opacity: 0,
              duration: 0.68,
              stagger: 0.09,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: aboutHeadline,
                start: "top 86%",
                once: true,
              },
            }
          );
        }

        // Continuous space float on astronaut & orbital planets, paused when off-screen
        const aboutFloatTweens: gsap.core.Tween[] = [];
        const astronautImg = document.querySelector<HTMLElement>(
          ".about-astronaut-img"
        );
        if (astronautImg) {
          aboutFloatTweens.push(
            gsap.to(astronautImg, {
              y: -11,
              rotation: 1.8,
              duration: 4.2,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
              paused: true,
            })
          );
        }

        const stationOrbs = gsap.utils.toArray<HTMLElement>(
          ".about-mission-section .mission-station-orb-wrap"
        );
        stationOrbs.forEach((orb, idx) => {
          aboutFloatTweens.push(
            gsap.to(orb, {
              y: idx % 2 === 0 ? -7 : -9,
              duration: 3.1 + idx * 0.35,
              delay: idx * 0.25,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
              paused: true,
            })
          );
        });

        const aboutTriggerEl = document.querySelector<HTMLElement>(
          ".about-mission-section"
        );
        if (aboutTriggerEl && aboutFloatTweens.length > 0) {
          ScrollTrigger.create({
            trigger: aboutTriggerEl,
            start: "top bottom",
            end: "bottom top",
            onToggle: (self) => {
              aboutFloatTweens.forEach((t) =>
                self.isActive ? t.resume() : t.pause()
              );
            },
          });
        }
      });
    }

    async function initLocomotive() {
      const { default: LocomotiveScroll } = await import("locomotive-scroll");
      if (isDisposed) return;

      locomotive = new LocomotiveScroll({
        lenisOptions: {
          lerp: 0.068,
          smoothWheel: true,
          wheelMultiplier: 0.92,
          touchMultiplier: 1.15,
        },
        scrollCallback: () => {
          ScrollTrigger.update();
        },
        initCustomTicker: (render: () => void) => {
          const tickerFn = () => render();
          tickerMap.set(render, tickerFn);
          gsap.ticker.add(tickerFn);
        },
        destroyCustomTicker: (render: () => void) => {
          const tickerFn = tickerMap.get(render);
          if (tickerFn) {
            gsap.ticker.remove(tickerFn);
            tickerMap.delete(render);
          }
        },
      }) as LocomotiveScrollLike;

      syncScrollLock();

      bodyObserver = new MutationObserver(syncScrollLock);
      bodyObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ["class"],
      });

      htmlObserver = new MutationObserver(syncScrollLock);
      htmlObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });

      contentResizeObserver = new ResizeObserver(() => {
        window.clearTimeout(resizeDebounce);
        resizeDebounce = window.setTimeout(() => {
          locomotive?.resize();
          ScrollTrigger.refresh();
        }, 120);
      });
      contentResizeObserver.observe(document.body);

      if (window.location.hash && window.location.hash !== "#top") {
        const hashTarget = document.querySelector<HTMLElement>(
          window.location.hash
        );
        if (hashTarget) {
          window.setTimeout(() => {
            locomotive?.scrollTo(hashTarget, {
              offset: -80,
              duration: 1.25,
              easing: LIQUID_EASE,
            });
          }, 120);
        }
      }
    }

    document.addEventListener("click", handleAnchorClick);
    window.addEventListener("skyvex:mission-jump", handleMissionJump);
    void initLocomotive();

    return () => {
      isDisposed = true;
      window.clearTimeout(resizeDebounce);
      document.removeEventListener("click", handleAnchorClick);
      window.removeEventListener("skyvex:mission-jump", handleMissionJump);
      bodyObserver?.disconnect();
      htmlObserver?.disconnect();
      contentResizeObserver?.disconnect();
      scrollMm?.revert();
      gsapCtx.revert();
      locomotive?.destroy();
      locomotive = null;
      tickerMap.forEach((fn) => gsap.ticker.remove(fn));
      tickerMap.clear();
    };
  }, [pathname]);

  return null;
}
