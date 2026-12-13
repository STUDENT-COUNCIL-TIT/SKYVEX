"use client";

type PointerListener = (nx: number, ny: number) => void;
type ScrollVelocityListener = (velocity: number, scrollY: number) => void;
type IntroReadyListener = () => void;

const pointerListeners = new Set<PointerListener>();
const scrollListeners = new Set<ScrollVelocityListener>();
const introReadyListeners = new Map<IntroReadyListener, number>();

let pointerAttached = false;
let pointerX = 0;
let pointerY = 0;

let scrollAttached = false;
let lastScrollY = 0;

let introObserver: MutationObserver | null = null;
let cachedReducedMotion: boolean | null = null;
let reducedMotionMq: MediaQueryList | null = null;
const reducedMotionListeners = new Set<(reduced: boolean) => void>();

let aboutMissionProgressValue = 0;

export function getAboutMissionProgress(): number {
  return aboutMissionProgressValue;
}

export function setAboutMissionProgress(progress: number): void {
  aboutMissionProgressValue = progress;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  if (cachedReducedMotion === null) {
    reducedMotionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    cachedReducedMotion = reducedMotionMq.matches;
    reducedMotionMq.addEventListener("change", (event) => {
      cachedReducedMotion = event.matches;
      reducedMotionListeners.forEach((cb) => cb(event.matches));
    });
  }
  return cachedReducedMotion;
}

export function subscribeReducedMotion(
  listener: (reduced: boolean) => void
): () => void {
  prefersReducedMotion();
  reducedMotionListeners.add(listener);
  return () => {
    reducedMotionListeners.delete(listener);
  };
}

export function isIntroBlocking(): boolean {
  if (typeof document === "undefined") return false;
  return (
    document.documentElement.classList.contains("opening-intro-pending") ||
    document.body.classList.contains("opening-intro-playing")
  );
}

function flushIntroReadyIfUnlocked() {
  if (isIntroBlocking()) return;
  introObserver?.disconnect();
  introObserver = null;
  // Higher priority callbacks (e.g., SmoothScrollManager Hero/About pins) run BEFORE downstream ScrollTriggers
  const entries = Array.from(introReadyListeners.entries()).sort(
    (a, b) => b[1] - a[1]
  );
  introReadyListeners.clear();
  entries.forEach(([cb]) => cb());
}

export function notifyIntroComplete(): void {
  flushIntroReadyIfUnlocked();
}

export function onIntroReady(
  listener: IntroReadyListener,
  priority = 0
): () => void {
  if (!isIntroBlocking()) {
    listener();
    return () => {};
  }

  introReadyListeners.set(listener, priority);

  if (!introObserver && typeof MutationObserver !== "undefined") {
    introObserver = new MutationObserver(flushIntroReadyIfUnlocked);
    introObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    introObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });
  }

  return () => {
    introReadyListeners.delete(listener);
  };
}

function onWindowPointerMove(event: PointerEvent) {
  if (event.pointerType === "touch") return;
  const w = window.innerWidth || 1;
  const h = window.innerHeight || 1;
  pointerX = Math.max(-1, Math.min(1, (event.clientX / w - 0.5) * 2));
  pointerY = Math.max(-1, Math.min(1, (event.clientY / h - 0.5) * 2));
  pointerListeners.forEach((cb) => cb(pointerX, pointerY));
}

export function subscribeNormalizedPointer(
  listener: PointerListener
): () => void {
  if (typeof window === "undefined") return () => {};
  pointerListeners.add(listener);
  if (!pointerAttached) {
    pointerAttached = true;
    window.addEventListener("pointermove", onWindowPointerMove, {
      passive: true,
    });
  }
  return () => {
    pointerListeners.delete(listener);
    if (pointerListeners.size === 0 && pointerAttached) {
      pointerAttached = false;
      window.removeEventListener("pointermove", onWindowPointerMove);
    }
  };
}

function onWindowScroll() {
  const nextY = window.scrollY;
  const velocity = Math.max(-28, Math.min(28, (nextY - lastScrollY) * 0.45));
  lastScrollY = nextY;
  scrollListeners.forEach((cb) => cb(velocity, nextY));
}

export function subscribeScrollVelocity(
  listener: ScrollVelocityListener
): () => void {
  if (typeof window === "undefined") return () => {};
  if (!scrollAttached) {
    lastScrollY = window.scrollY;
    scrollAttached = true;
    window.addEventListener("scroll", onWindowScroll, { passive: true });
  }
  scrollListeners.add(listener);
  return () => {
    scrollListeners.delete(listener);
    if (scrollListeners.size === 0 && scrollAttached) {
      scrollAttached = false;
      window.removeEventListener("scroll", onWindowScroll);
    }
  };
}
