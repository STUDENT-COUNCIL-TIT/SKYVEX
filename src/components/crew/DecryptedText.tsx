"use client";

import { useCallback, useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/viewportSignals";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-◈✦";

interface DecryptedTextProps {
  text: string;
  className?: string;
  triggerKey?: string | number;
  speedMs?: number;
  revealOnHover?: boolean;
}

export function DecryptedText({
  text,
  className,
  triggerKey,
  speedMs = 28,
  revealOnHover = false,
}: DecryptedTextProps) {
  const elRef = useRef<HTMLSpanElement>(null);
  const displayRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number>(0);
  const hasPlayedInitialRef = useRef(false);

  const startScramble = useCallback(
    (targetText: string) => {
      if (typeof window === "undefined") return;
      const targetNode = displayRef.current;
      if (!targetNode) return;

      if (prefersReducedMotion()) {
        targetNode.textContent = targetText;
        return;
      }

      window.cancelAnimationFrame(rafRef.current);
      let iteration = 0;
      let lastTick = performance.now();

      const step = (now: number) => {
        if (now - lastTick >= speedMs) {
          lastTick = now;
          let next = "";
          for (let i = 0; i < targetText.length; i++) {
            const char = targetText[i];
            if (char === " " || char === "\u00a0" || char === "·") {
              next += char;
            } else if (i < iteration) {
              next += char;
            } else {
              next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            }
          }

          targetNode.textContent = next;
          iteration += Math.max(0.55, targetText.length / 20);

          if (iteration >= targetText.length) {
            targetNode.textContent = targetText;
            return;
          }
        }
        rafRef.current = window.requestAnimationFrame(step);
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [speedMs]
  );

  useEffect(() => {
    const el = elRef.current;
    const targetNode = displayRef.current;
    if (!el || !targetNode) return;

    targetNode.textContent = text;

    if (hasPlayedInitialRef.current) {
      startScramble(text);
      return () => window.cancelAnimationFrame(rafRef.current);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          hasPlayedInitialRef.current = true;
          startScramble(text);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafRef.current);
    };
  }, [text, triggerKey, startScramble]);

  return (
    <span
      ref={elRef}
      className={className}
      onMouseEnter={revealOnHover ? () => startScramble(text) : undefined}
      aria-label={text}
    >
      <span ref={displayRef} aria-hidden="true">
        {text}
      </span>
    </span>
  );
}
