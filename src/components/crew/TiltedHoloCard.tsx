"use client";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

interface TiltedHoloCardProps {
  children: ReactNode;
  className?: string;
  accent?: string;
  maxTilt?: number;
  active?: boolean;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  dataPreviewSrc?: string;
  dataPreviewLabel?: string;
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
  dataPreviewSrc,
  dataPreviewLabel,
  dataMagnetic = false,
  asButton = false,
  ariaPressed,
  ariaLabel,
}: TiltedHoloCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateXRaw = useTransform(mouseY, [0, 1], [maxTilt, -maxTilt]);
  const rotateYRaw = useTransform(mouseX, [0, 1], [-maxTilt, maxTilt]);

  const rotateX = useSpring(rotateXRaw, { stiffness: 240, damping: 24, mass: 0.5 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 240, damping: 24, mass: 0.5 });
  const scale = useSpring(1, { stiffness: 280, damping: 26 });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || event.pointerType === "touch") return;
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));

      mouseX.set(nx);
      mouseY.set(ny);
      el.style.setProperty("--spot-x", `${(nx * 100).toFixed(1)}%`);
      el.style.setProperty("--spot-y", `${(ny * 100).toFixed(1)}%`);
    },
    [mouseX, mouseY, reducedMotion]
  );

  const handleEnter = useCallback(() => {
    if (!reducedMotion) {
      scale.set(1.022);
    }
    onMouseEnter?.();
  }, [onMouseEnter, reducedMotion, scale]);

  const handleLeave = useCallback(() => {
    mouseX.set(0.5);
    mouseY.set(0.5);
    scale.set(1);
    onMouseLeave?.();
  }, [mouseX, mouseY, onMouseLeave, scale]);

  const style = {
    "--holo-accent": accent,
    rotateX: reducedMotion ? 0 : rotateX,
    rotateY: reducedMotion ? 0 : rotateY,
    scale: reducedMotion ? 1 : scale,
    transformPerspective: 960,
    transformStyle: "preserve-3d" as const,
  } as React.CSSProperties;

  return (
    <motion.div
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
      data-preview-src={dataPreviewSrc}
      data-preview-label={dataPreviewLabel}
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
    </motion.div>
  );
}
