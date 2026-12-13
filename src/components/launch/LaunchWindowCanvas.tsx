"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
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

interface LaunchWindowCanvasProps {
  activeIndex: number;
  targetStop: number;
  accentColor: string;
  secondaryColor: string;
  stationStops: readonly number[];
  className?: string;
}

export function LaunchWindowCanvas({
  activeIndex,
  targetStop,
  accentColor,
  secondaryColor,
  stationStops,
  className = "",
}: LaunchWindowCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef({
    activeIndex,
    targetStop,
    accentColor,
    secondaryColor,
    stationStops,
  });
  const [webglReady, setWebglReady] = useState(true);

  propsRef.current = {
    activeIndex,
    targetStop,
    accentColor,
    secondaryColor,
    stationStops,
  };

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
        const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
        camera.position.set(0, 0.25, 4.35);

        const rig = new THREE.Group();
        scene.add(rig);

        const disposableGeoms: THREE.BufferGeometry[] = [];
        const disposableMats: THREE.Material[] = [];

        const gridPositions: number[] = [];
        for (let i = -6; i <= 6; i++) {
          const x = i * 0.32;
          gridPositions.push(x, -0.95, -1.2, x, -0.95, 1.0);
        }
        for (let j = -4; j <= 3; j++) {
          const z = j * 0.28;
          gridPositions.push(-2.0, -0.95, z, 2.0, -0.95, z);
        }
        const gridGeom = new THREE.BufferGeometry();
        gridGeom.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(gridPositions, 3)
        );
        const gridMat = new THREE.LineBasicMaterial({
          color: new THREE.Color("#313d74"),
          transparent: true,
          opacity: 0.35,
        });
        const gridLines = new THREE.LineSegments(gridGeom, gridMat);
        gridLines.rotation.x = 0.08;
        rig.add(gridLines);
        disposableGeoms.push(gridGeom);
        disposableMats.push(gridMat);

        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-1.68, -0.78, 0.32),
          new THREE.Vector3(-0.62, -0.52, 0.18),
          new THREE.Vector3(0.46, 0.02, -0.02),
          new THREE.Vector3(1.56, 0.86, -0.22),
        ]);

        const targetAccent = new THREE.Color(propsRef.current.accentColor);
        const targetSecondary = new THREE.Color(
          propsRef.current.secondaryColor
        );

        const tubeGeom = new THREE.TubeGeometry(curve, 64, 0.012, 8, false);
        const tubeMat = new THREE.MeshBasicMaterial({
          color: targetAccent.clone(),
          transparent: true,
          opacity: 0.88,
        });
        rig.add(new THREE.Mesh(tubeGeom, tubeMat));

        const glowTubeGeom = new THREE.TubeGeometry(curve, 48, 0.036, 8, false);
        const glowTubeMat = new THREE.MeshBasicMaterial({
          color: targetSecondary.clone(),
          transparent: true,
          opacity: 0.2,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        rig.add(new THREE.Mesh(glowTubeGeom, glowTubeMat));
        disposableGeoms.push(tubeGeom, glowTubeGeom);
        disposableMats.push(tubeMat, glowTubeMat);

        const stations = propsRef.current.stationStops.map((stop) => {
          const pt = curve.getPointAt(stop);
          const group = new THREE.Group();
          group.position.copy(pt);
          rig.add(group);

          const coreGeom = new THREE.SphereGeometry(0.052, 12, 12);
          const coreMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color("#f4f6ff"),
          });
          group.add(new THREE.Mesh(coreGeom, coreMat));

          const haloGeom = new THREE.TorusGeometry(0.115, 0.008, 8, 32);
          const haloMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color("#5ca8ff"),
            transparent: true,
            opacity: 0.55,
          });
          const halo = new THREE.Mesh(haloGeom, haloMat);
          group.add(halo);

          disposableGeoms.push(coreGeom, haloGeom);
          disposableMats.push(coreMat, haloMat);

          return { group, halo, haloMat };
        });

        const rocketGroup = new THREE.Group();
        rig.add(rocketGroup);

        const bodyGeom = new THREE.CylinderGeometry(0.045, 0.056, 0.22, 12);
        const bodyMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color("#f4f6ff"),
          roughness: 0.35,
          metalness: 0.45,
        });
        rocketGroup.add(new THREE.Mesh(bodyGeom, bodyMat));

        const noseGeom = new THREE.ConeGeometry(0.045, 0.12, 12);
        const noseMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color("#ff8a3d"),
          emissive: new THREE.Color("#ff8a3d"),
          emissiveIntensity: 0.35,
          roughness: 0.3,
        });
        const noseMesh = new THREE.Mesh(noseGeom, noseMat);
        noseMesh.position.y = 0.17;
        rocketGroup.add(noseMesh);

        const flameGeom = new THREE.ConeGeometry(0.042, 0.18, 10);
        const flameMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color("#ff8a3d"),
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const flameMesh = new THREE.Mesh(flameGeom, flameMat);
        flameMesh.rotation.x = Math.PI;
        flameMesh.position.y = -0.19;
        rocketGroup.add(flameMesh);

        const craftRingGeom = new THREE.TorusGeometry(0.16, 0.004, 8, 32);
        const craftRingMat = new THREE.MeshBasicMaterial({
          color: targetAccent.clone(),
          transparent: true,
          opacity: 0.65,
        });
        const craftRing = new THREE.Mesh(craftRingGeom, craftRingMat);
        craftRing.rotation.x = Math.PI * 0.5;
        rocketGroup.add(craftRing);

        disposableGeoms.push(bodyGeom, noseGeom, flameGeom, craftRingGeom);
        disposableMats.push(bodyMat, noseMat, flameMat, craftRingMat);

        const particleCount = 90;
        const particlePos = new Float32Array(particleCount * 3);
        const particleOffsets = Array.from({ length: particleCount }, () => ({
          lag: Math.random() * 0.45,
          jitterX: (Math.random() - 0.5) * 0.14,
          jitterY: (Math.random() - 0.5) * 0.14,
          jitterZ: (Math.random() - 0.5) * 0.14,
          speed: 0.25 + Math.random() * 0.55,
        }));

        const particleGeom = new THREE.BufferGeometry();
        particleGeom.setAttribute(
          "position",
          new THREE.BufferAttribute(particlePos, 3)
        );
        const particleMat = new THREE.PointsMaterial({
          color: new THREE.Color("#ffaa6b"),
          size: 0.03,
          transparent: true,
          opacity: 0.78,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        rig.add(new THREE.Points(particleGeom, particleMat));
        disposableGeoms.push(particleGeom);
        disposableMats.push(particleMat);

        const keyLight = new THREE.DirectionalLight("#ffffff", 2.2);
        keyLight.position.set(2.5, 3.0, 3.0);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight("#2f7bff", 1.4);
        rimLight.position.set(-3.0, -1.0, -2.0);
        scene.add(rimLight);

        scene.add(new THREE.AmbientLight("#4158a8", 0.55));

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
        const shouldDrawFrame = createFpsGate(38);
        let pointerX = 0;
        let pointerY = 0;
        let smoothX = 0;
        let smoothY = 0;
        let smoothStop = propsRef.current.targetStop;

        const upAxis = new THREE.Vector3(0, 1, 0);
        const tmpPoint = new THREE.Vector3();
        const tmpTangent = new THREE.Vector3();
        const tmpQuat = new THREE.Quaternion();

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
          const {
            activeIndex: idx,
            targetStop: desiredStop,
            accentColor: acc,
            secondaryColor: sec,
          } = propsRef.current;

          targetAccent.set(acc);
          targetSecondary.set(sec);

          tubeMat.color.lerp(targetAccent, 0.07);
          glowTubeMat.color.lerp(targetSecondary, 0.07);
          craftRingMat.color.lerp(targetAccent, 0.07);
          particleMat.color.lerp(targetAccent, 0.07);

          smoothStop += (desiredStop - smoothStop) * 0.075;
          const clampedT = Math.max(0.05, Math.min(0.95, smoothStop));

          curve.getPointAt(clampedT, tmpPoint);
          curve.getTangentAt(clampedT, tmpTangent).normalize();
          rocketGroup.position.copy(tmpPoint);
          tmpQuat.setFromUnitVectors(upAxis, tmpTangent);
          rocketGroup.quaternion.copy(tmpQuat);

          if (!reducedMotion) {
            flameMesh.scale.y = 0.85 + Math.sin(elapsed * 18) * 0.28;
            craftRing.rotation.z = elapsed * 1.4;
          }

          stations.forEach((st, stIdx) => {
            const active = stIdx === idx;
            const targetScale = active ? 1.42 : 0.92;
            st.group.scale.x += (targetScale - st.group.scale.x) * 0.1;
            st.group.scale.y = st.group.scale.x;
            st.group.scale.z = st.group.scale.x;
            st.haloMat.color.lerp(
              active ? targetAccent : targetSecondary,
              0.08
            );
            if (!reducedMotion) {
              st.halo.rotation.x = elapsed * 0.9 + stIdx;
              st.halo.rotation.y = elapsed * 0.7;
            }
          });

          const posAttr = particleGeom.getAttribute(
            "position"
          ) as THREE.BufferAttribute;
          for (let i = 0; i < particleCount; i++) {
            const meta = particleOffsets[i];
            const flow = (meta.lag + elapsed * meta.speed) % 0.48;
            const sampleT = Math.max(0.01, Math.min(0.99, clampedT - flow));
            curve.getPointAt(sampleT, tmpPoint);
            const spread = flow * 1.65;
            posAttr.setXYZ(
              i,
              tmpPoint.x + meta.jitterX * spread,
              tmpPoint.y + meta.jitterY * spread,
              tmpPoint.z + meta.jitterZ * spread
            );
          }
          posAttr.needsUpdate = true;

          smoothX += (pointerX - smoothX) * 0.06;
          smoothY += (pointerY - smoothY) * 0.06;
          rig.rotation.y = smoothX * 0.16;
          rig.rotation.x = smoothY * 0.09;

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
      className={`launch-canvas-wrap ${className}`.trim()}
      data-webgl-ready={webglReady ? "true" : "false"}
      aria-hidden="true"
    >
      <div
        className="launch-canvas-aura"
        style={{
          background: `radial-gradient(circle at 60% 44%, ${accentColor}30 0%, ${secondaryColor}18 46%, transparent 74%)`,
        }}
      />
      <canvas ref={canvasRef} className="launch-canvas" />
      {!webglReady ? <div className="launch-canvas-fallback" /> : null}
    </div>
  );
}
