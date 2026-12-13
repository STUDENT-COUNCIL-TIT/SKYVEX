"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/viewportSignals";

interface TiltedHoloCardProps {
  children: ReactNode;
  className?: string;
  accent?: string;
  maxTilt?: number;
  active?: boolean;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  dataMagnetic?: boolean;
  asButton?: boolean;
  ariaPressed?: boolean;
  ariaLabel?: string;
}

export function TiltedHoloCard({
  children,
  className = "",
  accent = "#ff8a3d",
  maxTilt = 9,
  active = false,
  onClick,
  onMouseEnter,
  onMouseLeave,
  dataMagnetic = false,
  asButton = false,
  ariaPressed,
  ariaLabel,
}: TiltedHoloCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number>(0);
  const pendingCoordsRef = useRef({ nx: 0.5, ny: 0.5 });

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const applyTilt = useCallback(() => {
    rafRef.current = 0;
    const el = cardRef.current;
    if (!el) return;
    const { nx, ny } = pendingCoordsRef.current;
    const rx = ((0.5 - ny) * 2 * maxTilt).toFixed(2);
    const ry = ((nx - 0.5) * 2 * maxTilt).toFixed(2);
    el.style.setProperty("--holo-rx", `${rx}deg`);
    el.style.setProperty("--holo-ry", `${ry}deg`);
    el.style.setProperty("--spot-x", `${(nx * 100).toFixed(1)}%`);
    el.style.setProperty("--spot-y", `${(ny * 100).toFixed(1)}%`);
  }, [maxTilt]);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === "touch" || prefersReducedMotion()) return;
      const el = cardRef.current;
      if (!el) return;

      const rect = rectRef.current ?? el.getBoundingClientRect();
      rectRef.current = rect;
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      pendingCoordsRef.current = { nx, ny };

      if (!rafRef.current) {
        rafRef.current = window.requestAnimationFrame(applyTilt);
      }
    },
    [applyTilt]
  );

  const handleEnter = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      const el = cardRef.current;
      if (el && !prefersReducedMotion()) {
        rectRef.current = el.getBoundingClientRect();
        el.classList.add("is-tilting");
        el.style.setProperty("--holo-scale", "1.022");
      }
      void event;
      onMouseEnter?.();
    },
    [onMouseEnter]
  );

  const handleLeave = useCallback(() => {
    rectRef.current = null;
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    const el = cardRef.current;
    if (el) {
      el.classList.remove("is-tilting");
      el.style.setProperty("--holo-rx", "0deg");
      el.style.setProperty("--holo-ry", "0deg");
      el.style.setProperty("--holo-scale", "1");
    }
    onMouseLeave?.();
  }, [onMouseLeave]);

  const style = {
    "--holo-accent": accent,
  } as React.CSSProperties;

  return (
    <div
      ref={cardRef}
      role={asButton ? "button" : undefined}
      tabIndex={asButton ? 0 : undefined}
      aria-pressed={asButton ? ariaPressed : undefined}
      aria-label={ariaLabel}
      onClick={onClick}
      onKeyDown={
        asButton
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      onPointerMove={handlePointerMove}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      data-magnetic={dataMagnetic ? "true" : undefined}
      className={`tilted-holo-card${active ? " is-active" : ""} ${className}`.trim()}
      style={style}
    >
      <span className="tilted-holo-spotlight" aria-hidden="true" />
      <span className="tilted-holo-sheen" aria-hidden="true" />
      <span className="tilted-holo-corners" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <div className="tilted-holo-content">{children}</div>
    </div>
  );
}
