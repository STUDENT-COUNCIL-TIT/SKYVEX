"use client";

import { useEffect, useRef } from "react";
import {
  onIntroReady,
  prefersReducedMotion,
  subscribeNormalizedPointer,
  subscribeScrollVelocity,
} from "@/lib/viewportSignals";

interface Star {
  x: number;
  y: number;
  depth: number;
  size: number;
  alpha: number;
  phase: number;
  color: string;
}

const STAR_COLORS = [
  "#f4f6ff",
  "#d0daff",
  "#d0daff",
  "#9ec0ff",
  "#ff8a3d",
] as const;

export function SpaceStarfield({
  className = "hero-starfield",
  bright = false,
  interactive = false,
}: {
  className?: string;
  bright?: boolean;
  interactive?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!interactive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = prefersReducedMotion();

    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = false;
    let introUnlocked = false;
    let disposed = false;

    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let scrollVelocity = 0;
    let lastDrawTime = 0;

    let stars: Star[] = [];

    function createStars(count: number) {
      stars = Array.from({ length: count }, (_, idx) => {
        const layerRoll = idx % 10;
        const depth = layerRoll < 5 ? 0.35 : layerRoll < 8 ? 0.78 : 1.4;
        const size = bright
          ? Math.random() * 1.4 + 0.9
          : depth < 0.5
            ? Math.random() * 0.9 + 0.75
            : depth < 1
              ? Math.random() * 1.15 + 0.85
              : Math.random() * 1.45 + 1.0;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          depth,
          size,
          alpha: bright ? 0.88 : depth < 0.5 ? 0.42 : depth < 1 ? 0.68 : 0.92,
          phase: Math.random() * Math.PI * 2,
          color: STAR_COLORS[idx % STAR_COLORS.length],
        };
      });
    }

    function syncSize() {
      if (!canvas || !ctx || disposed) return;
      const parent = canvas.parentElement;
      const rawWidth = parent ? parent.clientWidth : window.innerWidth;
      const rawHeight = parent ? parent.clientHeight : window.innerHeight;
      if (rawWidth < 4 || rawHeight < 4) return;

      // Cap internal starfield resolution at ~760px width so fill + clear stay < 0.4ms
      const scale = Math.min(1, 760 / rawWidth);
      width = Math.max(1, Math.round(rawWidth * scale));
      height = Math.max(1, Math.round(rawHeight * scale));
      canvas.width = width;
      canvas.height = height;
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      createStars(rawWidth < 768 ? 42 : 76);
    }

    function renderFrame(now: number) {
      rafId = 0;
      if (!ctx || !isVisible || !introUnlocked || document.hidden || width <= 0) {
        return;
      }

      if (!reducedMotion && now - lastDrawTime < 33) {
        rafId = window.requestAnimationFrame(renderFrame);
        return;
      }
      lastDrawTime = now;

      smoothMouseX += (targetMouseX - smoothMouseX) * 0.08;
      smoothMouseY += (targetMouseY - smoothMouseY) * 0.08;
      scrollVelocity *= 0.86;

      ctx.clearRect(0, 0, width, height);

      const absVel = Math.abs(scrollVelocity);
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        const pxOffsetX = -smoothMouseX * 14 * star.depth;
        const pxOffsetY = -smoothMouseY * 10 * star.depth;

        let drawX = (star.x + pxOffsetX) % width;
        let drawY = (star.y + pxOffsetY) % height;
        if (drawX < 0) drawX += width;
        if (drawY < 0) drawY += height;

        const twinkle = reducedMotion
          ? 1
          : 0.72 + Math.sin(now * 0.0018 + star.phase) * 0.28;

        ctx.globalAlpha = star.alpha * twinkle;
        ctx.fillStyle = star.color;

        const streak = absVel * 0.26 * star.depth;
        ctx.fillRect(
          drawX - star.size * 0.5,
          drawY - (streak > 0.8 ? streak * 0.5 : star.size * 0.5),
          star.size,
          streak > 0.8 && !reducedMotion ? star.size + streak : star.size
        );
      }

      ctx.globalAlpha = 1;
      if (!reducedMotion && isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    }

    function stopLoop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function startOrDraw() {
      if (!introUnlocked || !isVisible || document.hidden || disposed) return;
      if (width <= 0) syncSize();
      if (reducedMotion) {
        renderFrame(0);
      } else if (!rafId) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) startOrDraw();
        else stopLoop();
      },
      { rootMargin: "120px" }
    );
    observer.observe(canvas);

    const cancelIntro = onIntroReady(() => {
      introUnlocked = true;
      startOrDraw();
    });

    const unsubPointer = subscribeNormalizedPointer((nx, ny) => {
      if (!reducedMotion && isVisible && introUnlocked) {
        targetMouseX = nx;
        targetMouseY = ny;
      }
    });

    const unsubScroll = subscribeScrollVelocity((vel) => {
      if (!reducedMotion && isVisible && introUnlocked) {
        scrollVelocity = vel;
      }
    });

    function handleResize() {
      syncSize();
      if (reducedMotion && isVisible && introUnlocked) renderFrame(0);
    }

    function handleVisibility() {
      if (document.hidden || !isVisible) stopLoop();
      else startOrDraw();
    }

    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      disposed = true;
      stopLoop();
      cancelIntro();
      unsubPointer();
      unsubScroll();
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [bright, interactive]);

  if (!interactive) {
    return (
      <div
        className={`space-starfield-css${bright ? " space-starfield-css--bright" : ""} ${className}`.trim()}
        aria-hidden="true"
      />
    );
  }

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
