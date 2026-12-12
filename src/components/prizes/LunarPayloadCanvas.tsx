"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const MOON_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = normalize(position);
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const MOON_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec3 uAccent;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash(i + vec3(0, 0, 0)), hash(i + vec3(1, 0, 0)), f.x),
        mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x),
        f.y
      ),
      mix(
        mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
        mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x),
        f.y
      ),
      f.z
    );
  }

  void main() {
    vec3 lightDir = normalize(vec3(-0.7, 0.55, 0.52));
    float diff = smoothstep(-0.25, 0.95, dot(normalize(vNormal), lightDir));
    float ndotv = max(0.0, dot(normalize(vNormal), normalize(vViewDir)));
    float rim = pow(1.0 - ndotv, 2.7);

    float craters = noise(vLocalPos * 7.5) * 0.6 + noise(vLocalPos * 16.0) * 0.4;
    float maria = smoothstep(0.38, 0.72, noise(vLocalPos * 2.8));

    vec3 darkRegolith = vec3(0.08, 0.1, 0.24);
    vec3 brightRegolith = vec3(0.46, 0.54, 0.78);
    vec3 surface = mix(darkRegolith, brightRegolith, craters * (1.0 - maria * 0.45));

    vec3 color = surface * (0.2 + 0.95 * diff) + uAccent * rim * 0.85;
    gl_FragColor = vec4(color, 1.0);
  }
`;

interface LunarPayloadCanvasProps {
  activeTier: number;
  accentColor: string;
  className?: string;
}

export function LunarPayloadCanvas({
  activeTier,
  accentColor,
  className = "",
}: LunarPayloadCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef({ activeTier, accentColor });
  const [webglReady, setWebglReady] = useState(true);

  propsRef.current = { activeTier, accentColor };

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
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(0, 0.04, 3.85);

    const rig = new THREE.Group();
    scene.add(rig);

    const targetAccent = new THREE.Color(propsRef.current.accentColor);

    const moonGeom = new THREE.SphereGeometry(0.92, 48, 48);
    const moonMat = new THREE.ShaderMaterial({
      vertexShader: MOON_VERTEX_SHADER,
      fragmentShader: MOON_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uAccent: { value: targetAccent.clone() },
      },
    });
    const moonMesh = new THREE.Mesh(moonGeom, moonMat);
    rig.add(moonMesh);

    const ringGeom = new THREE.TorusGeometry(1.36, 0.006, 14, 140);
    const ringMat = new THREE.MeshBasicMaterial({
      color: targetAccent.clone(),
      transparent: true,
      opacity: 0.8,
    });
    const payloadRing = new THREE.Mesh(ringGeom, ringMat);
    payloadRing.rotation.set(1.18, -0.24, 0.15);
    rig.add(payloadRing);

    const beaconGeom = new THREE.SphereGeometry(0.055, 16, 16);
    const beaconMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffd8bc"),
    });
    const beaconMesh = new THREE.Mesh(beaconGeom, beaconMat);
    payloadRing.add(beaconMesh);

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
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;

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
      { rootMargin: "160px" }
    );
    intersectionObserver.observe(container);

    function handlePointerMove(event: PointerEvent) {
      if (reducedMotion || !isVisible || event.pointerType !== "mouse") return;
      pointerX = THREE.MathUtils.clamp(
        (event.clientX / window.innerWidth - 0.5) * 2,
        -1,
        1
      );
      pointerY = THREE.MathUtils.clamp(
        (event.clientY / window.innerHeight - 0.5) * 2,
        -1,
        1
      );
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    function render(now: number) {
      rafId = 0;
      if (!isVisible) return;

      const elapsed = reducedMotion ? 0 : (now - startTime) * 0.001;
      targetAccent.set(propsRef.current.accentColor);
      moonMat.uniforms.uTime.value = elapsed;
      moonMat.uniforms.uAccent.value.lerp(targetAccent, 0.07);
      ringMat.color.lerp(targetAccent, 0.07);

      if (!reducedMotion) {
        moonMesh.rotation.y = elapsed * 0.14 + propsRef.current.activeTier * 0.45;
        const bAngle = elapsed * 0.65;
        beaconMesh.position.set(
          Math.cos(bAngle) * 1.36,
          Math.sin(bAngle) * 1.36,
          0
        );
      } else {
        beaconMesh.position.set(1.36, 0, 0);
      }

      smoothX += (pointerX - smoothX) * 0.06;
      smoothY += (pointerY - smoothY) * 0.06;
      rig.rotation.y = smoothX * 0.18;
      rig.rotation.x = smoothY * 0.12;

      activeRenderer.render(scene, camera);

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    }

    startLoop();

    return () => {
      stopLoop();
      window.removeEventListener("pointermove", handlePointerMove);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      moonGeom.dispose();
      moonMat.dispose();
      ringGeom.dispose();
      ringMat.dispose();
      beaconGeom.dispose();
      beaconMat.dispose();
      activeRenderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`prizes-moon-wrap ${className}`.trim()}
      data-webgl-ready={webglReady ? "true" : "false"}
      aria-hidden="true"
    >
      <div
        className="prizes-moon-aura"
        style={{
          background: `radial-gradient(circle, ${accentColor}33 0%, rgba(47, 123, 255, 0.14) 50%, transparent 74%)`,
        }}
      />
      <canvas ref={canvasRef} className="prizes-moon-canvas" />
      {!webglReady ? <div className="prizes-moon-fallback" /> : null}
    </div>
  );
}
