"use client";

import gsap from "gsap";
import { useEffect, type RefObject } from "react";
import {
  prefersReducedMotion,
  subscribeScrollVelocity,
} from "@/lib/viewportSignals";

export function useScrollMarquee(
  sectionRef: RefObject<HTMLElement | null>,
  trackRef: RefObject<HTMLDivElement | null>,
  duration = 28
): void {
  useEffect(() => {
    const section = sectionRef.current;
    const trackEl = trackRef.current;
    if (!section || !trackEl || prefersReducedMotion()) return;

    const tween = gsap.to(trackEl, {
      xPercent: -50,
      duration,
      ease: "none",
      repeat: -1,
      paused: true,
    });

    let isVisible = false;
    let targetScale = 1;
    let currentScale = 1;
    let decayRaf = 0;

    function tickDecay() {
      decayRaf = 0;
      if (!isVisible) return;
      targetScale += (1 - targetScale) * 0.12;
      currentScale += (targetScale - currentScale) * 0.22;
      tween.timeScale(currentScale);
      if (Math.abs(currentScale - 1) > 0.02 || Math.abs(targetScale - 1) > 0.02) {
        decayRaf = window.requestAnimationFrame(tickDecay);
      } else {
        tween.timeScale(1);
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible && !document.hidden) {
          tween.resume();
        } else {
          tween.pause();
          if (decayRaf) {
            window.cancelAnimationFrame(decayRaf);
            decayRaf = 0;
          }
        }
      },
      { rootMargin: "120px 0px" }
    );
    observer.observe(section);

    const unsubscribeScroll = subscribeScrollVelocity((velocity) => {
      if (!isVisible) return;
      const boost = Math.min(3.2, 1 + Math.abs(velocity) * 0.085);
      if (boost > targetScale) {
        targetScale = boost;
        if (!decayRaf) {
          decayRaf = window.requestAnimationFrame(tickDecay);
        }
      }
    });

    function onVisibility() {
      if (document.hidden || !isVisible) tween.pause();
      else tween.resume();
    }
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (decayRaf) window.cancelAnimationFrame(decayRaf);
      observer.disconnect();
      unsubscribeScroll();
      document.removeEventListener("visibilitychange", onVisibility);
      tween.kill();
    };
  }, [sectionRef, trackRef, duration]);
}
