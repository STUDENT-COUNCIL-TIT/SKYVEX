"use client";

import { useEffect, useRef, useState } from "react";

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
  const [displayText, setDisplayText] = useState(text);
  const elRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number>(0);
  const hasPlayedInitialRef = useRef(false);

  function startScramble(targetText: string) {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayText(targetText);
      return;
    }

    window.cancelAnimationFrame(rafRef.current);
    let iteration = 0;
    let lastTick = performance.now();

    const step = (now: number) => {
      if (now - lastTick >= speedMs) {
        lastTick = now;
        const next = targetText
          .split("")
          .map((char, index) => {
            if (char === " " || char === "\u00a0" || char === "·") return char;
            if (index < iteration) return targetText[index];
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join("");

        setDisplayText(next);
        iteration += Math.max(0.45, targetText.length / 22);

        if (iteration >= targetText.length) {
          setDisplayText(targetText);
          return;
        }
      }
      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  }

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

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
  }, [text, triggerKey]);

  return (
    <span
      ref={elRef}
      className={className}
      onMouseEnter={revealOnHover ? () => startScramble(text) : undefined}
      aria-label={text}
    >
      <span aria-hidden="true">{displayText}</span>
    </span>
  );
}
