"use client";

import * as THREE from "three";
import { onIntroReady } from "@/lib/viewportSignals";

export function getOptimalWebGLPixelRatio(maxCap = 1.05): number {
  if (typeof window === "undefined") return 1;
  const rawDpr = window.devicePixelRatio || 1;
  const cores = navigator.hardwareConcurrency || 8;
  const effectiveCap = window.innerWidth < 768 || cores <= 4 ? 1 : maxCap;
  return Math.min(rawDpr, effectiveCap);
}

export function createManagedWebGLRenderer(
  canvas: HTMLCanvasElement,
  options: { maxDpr?: number } = {}
): THREE.WebGLRenderer {
  const dpr = getOptimalWebGLPixelRatio(options.maxDpr ?? 1.0);
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: "high-performance",
    stencil: false,
  });
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  return renderer;
}

export function disposeWebGLRenderer(renderer: THREE.WebGLRenderer | null): void {
  if (!renderer) return;
  try {
    renderer.renderLists.dispose();
    // Do NOT call WEBGL_lose_context.loseContext() — doing so triggers Chrome's
    // white broken-WebGL overlay when scrolling back to a canvas element.
    renderer.dispose();
  } catch {
    // Ignore teardown failures
  }
}

/**
 * Throttles Three.js ambient renders cleanly (~36fps) so 120Hz/144Hz displays
 * do not burn 3x GPU fragment shader power while keeping scrolling native-smooth.
 */
export function createFpsGate(targetFps = 36): (now: number) => boolean {
  const minDelta = 1000 / targetFps;
  let lastRender = 0;
  return (now: number) => {
    if (now - lastRender < minDelta) return false;
    lastRender = now;
    return true;
  };
}

export interface ViewportWebGLControllerOptions {
  container: HTMLElement;
  mount: () => {
    setActive: (active: boolean) => void;
    dispose: () => void;
  } | null;
  onWebGLFailed?: () => void;
}

export function setupViewportWebGL({
  container,
  mount,
  onWebGLFailed,
}: ViewportWebGLControllerOptions): () => void {
  let disposed = false;
  let introUnlocked = false;
  let nearViewport = false;
  let renderViewport = false;
  let dwellTimer = 0;

  let instance: {
    setActive: (active: boolean) => void;
    dispose: () => void;
  } | null = null;

  const canvasEl = container.querySelector<HTMLCanvasElement>("canvas");

  function handleContextLost(event: Event) {
    event.preventDefault();
    onWebGLFailed?.();
  }

  canvasEl?.addEventListener("webglcontextlost", handleContextLost);

  function ensureMounted() {
    if (disposed || instance || !introUnlocked) return;
    try {
      const mounted = mount();
      if (!mounted) {
        onWebGLFailed?.();
        return;
      }
      instance = mounted;
      // Render immediately even while approaching viewport so there is never a blank frame
      instance.setActive(!document.hidden);
      if (!renderViewport) {
        // After painting 1 initial frame, pause loop cleanly until strictly inside viewport
        window.requestAnimationFrame(() => {
          if (!disposed && instance && !renderViewport) {
            instance.setActive(false);
          }
        });
      }
    } catch {
      onWebGLFailed?.();
    }
  }

  function syncActivity() {
    if (disposed) return;

    if (renderViewport && introUnlocked) {
      window.clearTimeout(dwellTimer);
      dwellTimer = 0;
      ensureMounted();
      instance?.setActive(!document.hidden);
    } else if (nearViewport && introUnlocked) {
      if (!instance && !dwellTimer) {
        dwellTimer = window.setTimeout(() => {
          dwellTimer = 0;
          if (!disposed && nearViewport && introUnlocked) {
            ensureMounted();
          }
        }, 90);
      }
      instance?.setActive(false);
    } else {
      window.clearTimeout(dwellTimer);
      dwellTimer = 0;
      instance?.setActive(false);
    }
  }

  const nearObserver = new IntersectionObserver(
    (entries) => {
      nearViewport = Boolean(entries[0]?.isIntersecting);
      syncActivity();
    },
    { rootMargin: "550px 0px" }
  );

  const renderObserver = new IntersectionObserver(
    (entries) => {
      renderViewport = Boolean(entries[0]?.isIntersecting);
      syncActivity();
    },
    { rootMargin: "150px 0px" }
  );

  function handleVisibilityChange() {
    if (instance) {
      instance.setActive(renderViewport && !document.hidden);
    }
  }

  nearObserver.observe(container);
  renderObserver.observe(container);
  document.addEventListener("visibilitychange", handleVisibilityChange);

  const cancelIntroWait = onIntroReady(() => {
    if (disposed) return;
    introUnlocked = true;
    syncActivity();
  });

  return () => {
    disposed = true;
    cancelIntroWait();
    window.clearTimeout(dwellTimer);
    canvasEl?.removeEventListener("webglcontextlost", handleContextLost);
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    nearObserver.disconnect();
    renderObserver.disconnect();
    if (instance) {
      instance.setActive(false);
      instance.dispose();
      instance = null;
    }
  };
}
