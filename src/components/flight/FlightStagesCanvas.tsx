"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { FlightStageFocus } from "@/data/flightStages";

interface FlightStagesCanvasProps {
  activeFocus: FlightStageFocus;
  accentColor: string;
  secondaryColor: string;
  className?: string;
}

export function FlightStagesCanvas({
  activeFocus,
  accentColor,
  secondaryColor,
  className = "",
}: FlightStagesCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef({ activeFocus, accentColor, secondaryColor });
  const [webglReady, setWebglReady] = useState(true);

  propsRef.current = { activeFocus, accentColor, secondaryColor };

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
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
    camera.position.set(0, 0.15, 4.4);

    const rig = new THREE.Group();
    scene.add(rig);

    const targetAccent = new THREE.Color(propsRef.current.accentColor);
    const targetSecondary = new THREE.Color(propsRef.current.secondaryColor);

    const disposableGeoms: THREE.BufferGeometry[] = [];
    const disposableMats: THREE.Material[] = [];

    // Stage 1 Booster Module (left/lower)
    const stage1Group = new THREE.Group();
    rig.add(stage1Group);

    const s1CylGeom = new THREE.CylinderGeometry(0.36, 0.42, 0.92, 24, 1, true);
    const s1CylEdges = new THREE.EdgesGeometry(s1CylGeom);
    const s1CylMat = new THREE.LineBasicMaterial({
      color: new THREE.Color("#2f7bff"),
      transparent: true,
      opacity: 0.72,
    });
    stage1Group.add(new THREE.LineSegments(s1CylEdges, s1CylMat));

    const s1RingGeom = new THREE.TorusGeometry(0.62, 0.008, 12, 64);
    const s1RingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#59c9ff"),
      transparent: true,
      opacity: 0.78,
    });
    const s1Ring = new THREE.Mesh(s1RingGeom, s1RingMat);
    s1Ring.rotation.x = Math.PI * 0.5;
    stage1Group.add(s1Ring);

    // Stage 2 Payload Capsule (upper/right)
    const stage2Group = new THREE.Group();
    rig.add(stage2Group);

    const s2ConeGeom = new THREE.ConeGeometry(0.32, 0.68, 20);
    const s2ConeEdges = new THREE.EdgesGeometry(s2ConeGeom);
    const s2ConeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color("#ff8a3d"),
      transparent: true,
      opacity: 0.85,
    });
    const s2ConeMesh = new THREE.LineSegments(s2ConeEdges, s2ConeMat);
    s2ConeMesh.position.y = 0.2;
    stage2Group.add(s2ConeMesh);

    const s2CoreGeom = new THREE.OctahedronGeometry(0.24, 1);
    const s2CoreMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ff8a3d"),
      emissive: new THREE.Color("#5b3cff"),
      emissiveIntensity: 0.55,
      wireframe: true,
    });
    const s2Core = new THREE.Mesh(s2CoreGeom, s2CoreMat);
    s2Core.position.y = -0.18;
    stage2Group.add(s2Core);

    const s2OrbitGeom = new THREE.TorusGeometry(0.84, 0.007, 12, 80);
    const s2OrbitMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ff8a3d"),
      transparent: true,
      opacity: 0.72,
    });
    const s2Orbit = new THREE.Mesh(s2OrbitGeom, s2OrbitMat);
    s2Orbit.rotation.set(1.1, 0.3, 0);
    stage2Group.add(s2Orbit);

    // Outer Orbital Telemetry Track
    const outerTrackGeom = new THREE.TorusGeometry(1.52, 0.0045, 10, 140);
    const outerTrackMat = new THREE.MeshBasicMaterial({
      color: targetAccent.clone(),
      transparent: true,
      opacity: 0.45,
    });
    const outerTrack = new THREE.Mesh(outerTrackGeom, outerTrackMat);
    outerTrack.rotation.set(1.22, -0.38, 0);
    rig.add(outerTrack);

    // Cosmic stage separation particles
    const particleCount = 140;
    const pPos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 3.4;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 2.6;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 2.2;
    }
    const pGeom = new THREE.BufferGeometry();
    pGeom.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: new THREE.Color("#d0daff"),
      size: 0.026,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeom, pMat);
    rig.add(particles);

    disposableGeoms.push(
      s1CylGeom,
      s1CylEdges,
      s1RingGeom,
      s2ConeGeom,
      s2ConeEdges,
      s2CoreGeom,
      s2OrbitGeom,
      outerTrackGeom,
      pGeom
    );
    disposableMats.push(
      s1CylMat,
      s1RingMat,
      s2ConeMat,
      s2CoreMat,
      s2OrbitMat,
      outerTrackMat,
      pMat
    );

    const keyLight = new THREE.DirectionalLight("#ffffff", 2.0);
    keyLight.position.set(2.5, 3, 3);
    scene.add(keyLight);
    scene.add(new THREE.AmbientLight("#385083", 0.6));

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
    let sepAmount = 0.25;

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
      const { activeFocus: focus, accentColor: acc, secondaryColor: sec } =
        propsRef.current;

      targetAccent.set(acc);
      targetSecondary.set(sec);
      outerTrackMat.color.lerp(targetAccent, 0.07);

      // Physical stage separation offset based on focus state
      const targetSep = focus === "round1" ? 0.16 : focus === "round2" ? 0.58 : 0.85;
      sepAmount += (targetSep - sepAmount) * 0.06;

      stage1Group.position.set(-sepAmount * 0.52, -sepAmount * 0.36, 0);
      stage2Group.position.set(sepAmount * 0.55, sepAmount * 0.42, 0);

      const s1Scale = focus === "round1" ? 1.16 : 0.88;
      const s2Scale = focus === "round1" ? 0.9 : focus === "round2" ? 1.12 : 1.22;
      stage1Group.scale.setScalar(
        stage1Group.scale.x + (s1Scale - stage1Group.scale.x) * 0.08
      );
      stage2Group.scale.setScalar(
        stage2Group.scale.x + (s2Scale - stage2Group.scale.x) * 0.08
      );

      if (!reducedMotion) {
        stage1Group.rotation.y = elapsed * 0.25;
        stage2Group.rotation.y = -elapsed * 0.32;
        s2Core.rotation.z = elapsed * 0.5;
        outerTrack.rotation.z = elapsed * 0.12;
        particles.rotation.y = elapsed * 0.04;
      }

      smoothX += (pointerX - smoothX) * 0.06;
      smoothY += (pointerY - smoothY) * 0.06;
      rig.rotation.y = smoothX * 0.22;
      rig.rotation.x = smoothY * 0.14;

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
      disposableGeoms.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      activeRenderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`flight-canvas-wrap ${className}`.trim()}
      data-webgl-ready={webglReady ? "true" : "false"}
      aria-hidden="true"
    >
      <div
        className="flight-canvas-aura"
        style={{
          background: `radial-gradient(circle, ${accentColor}2e 0%, ${secondaryColor}18 46%, transparent 74%)`,
        }}
      />
      <canvas ref={canvasRef} className="flight-canvas" />
      {!webglReady ? <div className="flight-canvas-fallback" /> : null}
    </div>
  );
}
