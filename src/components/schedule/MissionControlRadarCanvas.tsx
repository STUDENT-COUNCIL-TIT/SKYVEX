"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const RADAR_SWEEP_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RADAR_SWEEP_FRAGMENT = `
  uniform float uTime;
  uniform vec3 uAccent;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float angle = atan(p.y, p.x);
    float sweepAngle = mod(-uTime * 1.35, 6.2831853) - 3.1415926;
    float diff = mod(angle - sweepAngle + 6.2831853, 6.2831853);
    float beam = exp(-diff * 2.8) * smoothstep(0.08, 0.96, r);

    float rings = smoothstep(0.025, 0.0, abs(fract(r * 3.0) - 0.5));
    float cross = smoothstep(0.015, 0.0, min(abs(p.x), abs(p.y))) * 0.35;

    vec3 col = uAccent * (beam * 0.72 + rings * 0.28 + cross);
    float alpha = clamp(beam * 0.55 + rings * 0.25 + cross * 0.2, 0.0, 0.8);
    gl_FragColor = vec4(col, alpha);
  }
`;

interface MissionControlRadarCanvasProps {
  activePhase: "arrival" | "build" | "pitch";
  className?: string;
}

const PHASE_ACCENTS: Record<"arrival" | "build" | "pitch", string> = {
  arrival: "#59c9ff",
  build: "#ff8a3d",
  pitch: "#8b6eff",
};

export function MissionControlRadarCanvas({
  activePhase,
  className = "",
}: MissionControlRadarCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(activePhase);
  const [webglReady, setWebglReady] = useState(true);

  phaseRef.current = activePhase;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const activeRenderer = renderer;
    activeRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    activeRenderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 40);
    camera.position.set(0, 0.9, 3.6);
    camera.lookAt(0, 0, 0);

    const rig = new THREE.Group();
    rig.rotation.x = THREE.MathUtils.degToRad(-24);
    scene.add(rig);

    const targetColor = new THREE.Color(PHASE_ACCENTS[phaseRef.current]);

    const discGeom = new THREE.PlaneGeometry(2.5, 2.5);
    const discMat = new THREE.ShaderMaterial({
      vertexShader: RADAR_SWEEP_VERTEX,
      fragmentShader: RADAR_SWEEP_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uAccent: { value: targetColor.clone() },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const radarDisc = new THREE.Mesh(discGeom, discMat);
    radarDisc.rotation.x = -Math.PI * 0.5;
    rig.add(radarDisc);

    // 3 elevated phase tracking rings above the radar dish
    const phaseRings = [0.55, 0.88, 1.2].map((radius, idx) => {
      const rGeom = new THREE.TorusGeometry(radius, 0.006, 12, 96);
      const rMat = new THREE.MeshBasicMaterial({
        color: targetColor.clone(),
        transparent: true,
        opacity: 0.45,
      });
      const rMesh = new THREE.Mesh(rGeom, rMat);
      rMesh.rotation.x = Math.PI * 0.5;
      rMesh.position.y = 0.08 + idx * 0.14;
      rig.add(rMesh);

      const dotGeom = new THREE.SphereGeometry(0.038, 12, 12);
      const dotMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color("#f4f6ff"),
      });
      const dot = new THREE.Mesh(dotGeom, dotMat);
      rMesh.add(dot);

      return { rMesh, rMat, dot, radius, rGeom, dotGeom, dotMat };
    });

    function syncSize() {
      const rect = container?.getBoundingClientRect();
      if (!rect || rect.width < 10 || rect.height < 10) return;
      activeRenderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
    }

    syncSize();
    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(container);

    let rafId = 0;
    let isVisible = true;
    const startTime = performance.now();

    function stopLoop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function startLoop() {
      if (!rafId && isVisible) {
        rafId = window.requestAnimationFrame(render);
      }
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) startLoop();
        else stopLoop();
      },
      { rootMargin: "150px" }
    );
    intersectionObserver.observe(container);

    function render(now: number) {
      rafId = 0;
      if (!isVisible) return;

      const elapsed = reducedMotion ? 0 : (now - startTime) * 0.001;
      const pIdx =
        phaseRef.current === "arrival"
          ? 0
          : phaseRef.current === "build"
            ? 1
            : 2;
      targetColor.set(PHASE_ACCENTS[phaseRef.current]);
      discMat.uniforms.uTime.value = elapsed;
      discMat.uniforms.uAccent.value.lerp(targetColor, 0.08);

      phaseRings.forEach((ring, idx) => {
        const active = idx === pIdx;
        ring.rMat.color.lerp(targetColor, 0.08);
        ring.rMat.opacity += ((active ? 0.92 : 0.28) - ring.rMat.opacity) * 0.08;
        const angle = elapsed * (0.55 - idx * 0.12) + idx * 2.0;
        ring.dot.position.set(
          Math.cos(angle) * ring.radius,
          Math.sin(angle) * ring.radius,
          0
        );
      });

      activeRenderer.render(scene, camera);

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    }

    startLoop();

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      discGeom.dispose();
      discMat.dispose();
      phaseRings.forEach((r) => {
        r.rGeom.dispose();
        r.rMat.dispose();
        r.dotGeom.dispose();
        r.dotMat.dispose();
      });
      activeRenderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`schedule-radar-wrap ${className}`.trim()}
      data-webgl-ready={webglReady ? "true" : "false"}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="schedule-radar-canvas" />
      {!webglReady ? <div className="schedule-radar-fallback" /> : null}
    </div>
  );
}
