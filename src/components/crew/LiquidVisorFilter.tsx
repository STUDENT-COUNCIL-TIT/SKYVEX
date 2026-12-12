"use client";

import gsap from "gsap";
import { useCallback, useRef } from "react";

export function useLiquidVisorFilter(filterId: string) {
  const turbRef = useRef<SVGFETurbulenceElement | null>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement | null>(null);

  const triggerWave = useCallback((entering: boolean) => {
    const turb = turbRef.current;
    const disp = dispRef.current;
    if (!turb || !disp) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.killTweensOf(disp);
    gsap.killTweensOf(turb);

    if (entering) {
      gsap.fromTo(
        disp,
        { attr: { scale: 16 } },
        { attr: { scale: 0 }, duration: 0.85, ease: "power3.out" }
      );
      gsap.fromTo(
        turb,
        { attr: { baseFrequency: "0.025 0.04" } },
        {
          attr: { baseFrequency: "0.01 0.014" },
          duration: 0.85,
          ease: "power2.out",
        }
      );
    } else {
      gsap.to(disp, { attr: { scale: 0 }, duration: 0.35, ease: "power2.out" });
    }
  }, []);

  const FilterSvg = (
    <svg className="crew-svg-defs" width="0" height="0" aria-hidden="true">
      <defs>
        <filter id={filterId} x="-14%" y="-14%" width="128%" height="128%">
          <feTurbulence
            ref={turbRef}
            type="fractalNoise"
            baseFrequency="0.012 0.018"
            numOctaves={2}
            seed={11}
            result="noise"
          />
          <feDisplacementMap
            ref={dispRef}
            in="SourceGraphic"
            in2="noise"
            scale={0}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );

  return { filterId, FilterSvg, triggerWave };
}
