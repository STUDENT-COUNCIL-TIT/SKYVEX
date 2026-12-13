"use client";

import { useCallback } from "react";

/**
 * Lightweight no-op ripple hook retained for clean component interfaces after
 * removing heavy CPU/Skia SVG <feTurbulence> + <feDisplacementMap> filter passes.
 */
export function useLiquidVisorFilter(filterId: string) {
  const triggerWave = useCallback((_entering: boolean) => {}, []);

  return {
    filterId,
    FilterSvg: null,
    triggerWave,
  };
}
