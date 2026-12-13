"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { CrewModeId } from "@/data/crewManifest";
import {
  prefersReducedMotion,
  subscribeNormalizedPointer,
} from "@/lib/viewportSignals";
import {
  createFpsGate,
  createManagedWebGLRenderer,
  disposeWebGLRenderer,
  setupViewportWebGL,
} from "@/lib/webglLifecycle";

const CORE_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CORE_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec3 uAccent;
  uniform vec3 uSecondary;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    float ndotv = max(0.0, dot(vNormal, vViewDir));
    float fresnel = pow(1.0 - ndotv, 2.4);

    float lat = abs(fract(vLocalPos.y * 5.0 - uTime * 0.14) - 0.5);
    float lon = abs(fract(atan(vLocalPos.z, vLocalPos.x) * 1.9098 + uTime * 0.08) - 0.5);
    float grid = smoothstep(0.46, 0.495, max(lat, lon));

    float sweep = smoothstep(0.08, 0.0, abs(vLocalPos.y - sin(uTime * 0.9) * 0.85));

    vec3 base = mix(vec3(0.03, 0.05, 0.16), uSecondary * 0.45, fresnel);
    vec3 color = base + uAccent * (fresnel * 0.95 + sweep * 0.65) + uSecondary * grid * 0.55;
    float alpha = clamp(0.18 + fresnel * 0.72 + grid * 0.32 + sweep * 0.38, 0.0, 0.92);

    gl_FragColor = vec4(color, alpha);
  }
`;

const MODE_COLORS: Record<CrewModeId | "all", [string, string]> = {
  judges: ["#ff8a3d", "#2f7bff"],
  mentors: ["#2f7bff", "#7db2ff"],
  checkpoints: ["#8b6eff", "#ff8a3d"],
  all: ["#ff8a3d", "#2f7bff"],
};

interface CrewConstellationCanvasProps {
  activeMode?: CrewModeId | "all";
  focusedIndex?: number;
  className?: string;
}

export function CrewConstellationCanvas({
  activeMode = "judges",
  focusedIndex = 0,
  className = "",
}: CrewConstellationCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef(activeMode);
  const focusIndexRef = useRef(focusedIndex);
  const [webglReady, setWebglReady] = useState(true);

  modeRef.current = activeMode;
  focusIndexRef.current = focusedIndex;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reducedMotion = prefersReducedMotion();

    return setupViewportWebGL({
      container,
      onWebGLFailed: () => setWebglReady(false),
      mount: () => {
        const renderer = createManagedWebGLRenderer(canvas);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
        camera.position.set(0, 0.08, 4.4);

        const rig = new THREE.Group();
        scene.add(rig);

        const targetAccent = new THREE.Color(MODE_COLORS[modeRef.current][0]);
        const targetSecondary = new THREE.Color(MODE_COLORS[modeRef.current][1]);

        const sphereGeom = new THREE.SphereGeometry(0.92, 30, 30);
        const sphereMat = new THREE.ShaderMaterial({
          vertexShader: CORE_VERTEX_SHADER,
          fragmentShader: CORE_FRAGMENT_SHADER,
          uniforms: {
            uTime: { value: 0 },
            uAccent: { value: targetAccent.clone() },
            uSecondary: { value: targetSecondary.clone() },
          },
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        rig.add(new THREE.Mesh(sphereGeom, sphereMat));

        const cageGeom = new THREE.IcosahedronGeometry(1.06, 1);
        const cageEdges = new THREE.EdgesGeometry(cageGeom);
        const cageMat = new THREE.LineBasicMaterial({
          color: new THREE.Color("#5ca8ff"),
          transparent: true,
          opacity: 0.24,
        });
        const cageLines = new THREE.LineSegments(cageEdges, cageMat);
        rig.add(cageLines);

        const ringConfigs = [
          { radius: 1.38, tube: 0.0055, tiltX: 1.12, tiltY: -0.32, color: "#ff8a3d", speed: 0.55 },
          { radius: 1.62, tube: 0.0045, tiltX: -0.82, tiltY: 0.65, color: "#2f7bff", speed: -0.42 },
          { radius: 1.84, tube: 0.004, tiltX: 0.45, tiltY: 1.05, color: "#8b6eff", speed: 0.34 },
        ];

        const disposableGeoms: THREE.BufferGeometry[] = [
          sphereGeom,
          cageGeom,
          cageEdges,
        ];
        const disposableMats: THREE.Material[] = [sphereMat, cageMat];

        const orbitEntries = ringConfigs.map((cfg, idx) => {
          const group = new THREE.Group();
          group.rotation.set(cfg.tiltX, cfg.tiltY, idx * 0.4);
          rig.add(group);

          const ringGeom = new THREE.TorusGeometry(cfg.radius, cfg.tube, 10, 88);
          const ringMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(cfg.color),
            transparent: true,
            opacity: 0.65,
          });
          group.add(new THREE.Mesh(ringGeom, ringMat));

          const glowGeom = new THREE.TorusGeometry(
            cfg.radius,
            cfg.tube * 3.1,
            8,
            80
          );
          const glowMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(cfg.color),
            transparent: true,
            opacity: 0.14,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          group.add(new THREE.Mesh(glowGeom, glowMat));

          const nodeGeom = new THREE.SphereGeometry(0.042, 12, 12);
          const nodeMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color("#f4f6ff"),
          });
          const nodeMesh = new THREE.Mesh(nodeGeom, nodeMat);
          group.add(nodeMesh);

          const haloGeom = new THREE.SphereGeometry(0.09, 10, 10);
          const haloMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(cfg.color),
            transparent: true,
            opacity: 0.38,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          nodeMesh.add(new THREE.Mesh(haloGeom, haloMat));

          disposableGeoms.push(ringGeom, glowGeom, nodeGeom, haloGeom);
          disposableMats.push(ringMat, glowMat, nodeMat, haloMat);

          return { group, ringMat, nodeMesh, radius: cfg.radius, speed: cfg.speed };
        });

        const particleCount = 120;
        const positions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i++) {
          const r = 1.2 + Math.random() * 1.45;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
          positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
          positions[i * 3 + 2] = r * Math.cos(phi);
        }

        const starGeom = new THREE.BufferGeometry();
        starGeom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const starMat = new THREE.PointsMaterial({
          color: new THREE.Color("#d0daff"),
          size: 0.024,
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const starPoints = new THREE.Points(starGeom, starMat);
        rig.add(starPoints);
        disposableGeoms.push(starGeom);
        disposableMats.push(starMat);

        function syncSize() {
          const rect = container?.getBoundingClientRect();
          if (!rect || rect.width < 10 || rect.height < 10) return;
          renderer.setSize(rect.width, rect.height, false);
          camera.aspect = rect.width / rect.height;
          camera.updateProjectionMatrix();
        }

        syncSize();
        const resizeObserver = new ResizeObserver(syncSize);
        resizeObserver.observe(container!);

        let rafId = 0;
        let isActive = false;
        const startTime = performance.now();
        const shouldDrawFrame = createFpsGate(36);
        let pointerX = 0;
        let pointerY = 0;
        let smoothX = 0;
        let smoothY = 0;
        let smoothFocusAngle = 0;

        const unsubscribePointer = subscribeNormalizedPointer((nx, ny) => {
          if (reducedMotion || !isActive) return;
          pointerX = nx;
          pointerY = ny;
        });

        function render(now: number) {
          rafId = 0;
          if (!isActive) return;
          if (!reducedMotion && !shouldDrawFrame(now)) {
            rafId = window.requestAnimationFrame(render);
            return;
          }

          const elapsed = reducedMotion ? 0 : (now - startTime) * 0.001;
          const [hexA, hexB] =
            MODE_COLORS[modeRef.current] ?? MODE_COLORS.judges;
          targetAccent.set(hexA);
          targetSecondary.set(hexB);

          sphereMat.uniforms.uTime.value = elapsed;
          sphereMat.uniforms.uAccent.value.lerp(targetAccent, 0.06);
          sphereMat.uniforms.uSecondary.value.lerp(targetSecondary, 0.06);

          smoothX += (pointerX - smoothX) * 0.06;
          smoothY += (pointerY - smoothY) * 0.06;
          const desiredFocusAngle = (focusIndexRef.current % 3) * 0.65;
          smoothFocusAngle += (desiredFocusAngle - smoothFocusAngle) * 0.05;

          rig.rotation.y = smoothX * 0.24 + smoothFocusAngle + elapsed * 0.08;
          rig.rotation.x = smoothY * 0.16;

          cageLines.rotation.y = -elapsed * 0.12;
          cageLines.rotation.z = elapsed * 0.07;
          starPoints.rotation.y = elapsed * 0.05;

          orbitEntries.forEach((entry, idx) => {
            const angle = elapsed * entry.speed + idx * 2.1;
            entry.nodeMesh.position.set(
              Math.cos(angle) * entry.radius,
              Math.sin(angle) * entry.radius,
              0
            );
            const isHighlightedRing = idx === focusIndexRef.current % 3;
            entry.ringMat.opacity +=
              ((isHighlightedRing ? 0.92 : 0.42) - entry.ringMat.opacity) * 0.08;
            entry.group.rotation.z += reducedMotion
              ? 0
              : 0.0018 * (idx % 2 === 0 ? 1 : -1);
          });

          renderer.render(scene, camera);

          if (!reducedMotion) {
            rafId = window.requestAnimationFrame(render);
          }
        }

        return {
          setActive(nextActive: boolean) {
            isActive = nextActive;
            if (isActive && !rafId) {
              rafId = window.requestAnimationFrame(render);
            } else if (!isActive && rafId) {
              window.cancelAnimationFrame(rafId);
              rafId = 0;
            }
          },
          dispose() {
            if (rafId) window.cancelAnimationFrame(rafId);
            unsubscribePointer();
            resizeObserver.disconnect();
            disposableGeoms.forEach((g) => g.dispose());
            disposableMats.forEach((m) => m.dispose());
            disposeWebGLRenderer(renderer);
          },
        };
      },
    });
  }, []);

  return (
    <div
      ref={containerRef}
      className={`crew-constellation-wrap ${className}`.trim()}
      data-webgl-ready={webglReady ? "true" : "false"}
      aria-hidden="true"
    >
      <div className="crew-constellation-glow" />
      <canvas ref={canvasRef} className="crew-constellation-canvas" />
      {!webglReady ? <div className="crew-constellation-fallback" /> : null}
    </div>
  );
}
