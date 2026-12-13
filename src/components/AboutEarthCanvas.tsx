"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  getAboutMissionProgress,
  prefersReducedMotion,
  subscribeNormalizedPointer,
} from "@/lib/viewportSignals";
import {
  createFpsGate,
  createManagedWebGLRenderer,
  disposeWebGLRenderer,
  setupViewportWebGL,
} from "@/lib/webglLifecycle";

const ATMOSPHERE_VERTEX = `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const ATMOSPHERE_FRAGMENT = `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  void main() {
    vec3 viewDir = normalize(vViewPosition);
    float rim = 1.0 - max(0.0, dot(vNormal, viewDir));
    float intensity = pow(smoothstep(0.45, 1.0, rim), 2.15) * 1.1;
    vec3 blueRim = mix(vec3(0.16, 0.46, 1.0), vec3(0.55, 0.85, 1.0), rim);
    gl_FragColor = vec4(blueRim, clamp(intensity, 0.0, 0.88));
  }
`;

export function AboutEarthCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reducedMotion = prefersReducedMotion();

    return setupViewportWebGL({
      container,
      onWebGLFailed: () => setWebglReady(false),
      mount: () => {
        const renderer = createManagedWebGLRenderer(canvas, { maxDpr: 1.2 });
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 40);
        camera.position.set(0, 0.04, 3.84);

        const earthPivot = new THREE.Group();
        scene.add(earthPivot);

        const planetGroup = new THREE.Group();
        planetGroup.rotation.z = THREE.MathUtils.degToRad(-19);
        earthPivot.add(planetGroup);

        const earthGeom = new THREE.SphereGeometry(1.06, 36, 36);
        const texLoader = new THREE.TextureLoader();
        const earthTex = texLoader.load("/mission/earth-equirect.webp", () => {
          earthTex.colorSpace = THREE.SRGBColorSpace;
          earthTex.anisotropy = Math.min(
            2,
            renderer.capabilities.getMaxAnisotropy()
          );
          earthMat.needsUpdate = true;
          if (reducedMotion) {
            renderer.render(scene, camera);
          }
        });
        earthTex.colorSpace = THREE.SRGBColorSpace;

        const earthMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color("#ffffff"),
          map: earthTex,
          roughness: 0.58,
          metalness: 0.06,
          emissive: new THREE.Color("#425c9e"),
          emissiveMap: earthTex,
          emissiveIntensity: 0.42,
        });

        const earthMesh = new THREE.Mesh(earthGeom, earthMat);
        earthMesh.rotation.y = -3.45;
        planetGroup.add(earthMesh);

        const atmoGeom = new THREE.SphereGeometry(1.125, 36, 36);
        const atmoMat = new THREE.ShaderMaterial({
          vertexShader: ATMOSPHERE_VERTEX,
          fragmentShader: ATMOSPHERE_FRAGMENT,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        planetGroup.add(new THREE.Mesh(atmoGeom, atmoMat));

        const orbitGroup = new THREE.Group();
        orbitGroup.rotation.set(
          THREE.MathUtils.degToRad(69),
          THREE.MathUtils.degToRad(-17),
          THREE.MathUtils.degToRad(14)
        );
        earthPivot.add(orbitGroup);

        const primaryRingGeom = new THREE.TorusGeometry(1.36, 0.0046, 12, 96);
        const primaryRingMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color("#ff8a3d"),
          transparent: true,
          opacity: 0.92,
        });
        orbitGroup.add(new THREE.Mesh(primaryRingGeom, primaryRingMat));

        const ringGlowGeom = new THREE.TorusGeometry(1.36, 0.013, 10, 96);
        const ringGlowMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color("#ff7b29"),
          transparent: true,
          opacity: 0.18,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        orbitGroup.add(new THREE.Mesh(ringGlowGeom, ringGlowMat));

        const secondaryRingGeom = new THREE.TorusGeometry(1.52, 0.003, 10, 96);
        const secondaryRingMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color("#5ca8ff"),
          transparent: true,
          opacity: 0.3,
        });
        orbitGroup.add(new THREE.Mesh(secondaryRingGeom, secondaryRingMat));

        const beaconGeom = new THREE.SphereGeometry(0.028, 12, 12);
        const beaconMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color("#ffd8bc"),
        });
        const beaconMesh = new THREE.Mesh(beaconGeom, beaconMat);
        orbitGroup.add(beaconMesh);

        const sunLight = new THREE.DirectionalLight("#fff6eb", 2.85);
        sunLight.position.set(4.4, 2.4, 3.2);
        scene.add(sunLight);

        const rimLight = new THREE.DirectionalLight("#3b8eff", 1.25);
        rimLight.position.set(-4.2, -1.4, -2.0);
        scene.add(rimLight);

        const ambientLight = new THREE.AmbientLight("#1e2d5c", 0.42);
        scene.add(ambientLight);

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
        const shouldDrawFrame = createFpsGate(42);
        let targetPointerX = 0;
        let targetPointerY = 0;
        let currentPointerX = 0;
        let currentPointerY = 0;

        const unsubscribePointer = subscribeNormalizedPointer((nx, ny) => {
          if (reducedMotion || !isActive) return;
          targetPointerX = nx;
          targetPointerY = ny;
        });

        function renderLoop(now: number) {
          rafId = 0;
          if (!isActive) return;
          if (!reducedMotion && !shouldDrawFrame(now)) {
            rafId = window.requestAnimationFrame(renderLoop);
            return;
          }

          const elapsed = (now - startTime) * 0.001;
          const scrollProgress = getAboutMissionProgress();

          currentPointerX += (targetPointerX - currentPointerX) * 0.06;
          currentPointerY += (targetPointerY - currentPointerY) * 0.06;

          if (!reducedMotion) {
            earthMesh.rotation.y =
              -3.45 + elapsed * 0.14 + scrollProgress * 1.45;
            orbitGroup.rotation.z =
              THREE.MathUtils.degToRad(12) +
              elapsed * 0.08 +
              scrollProgress * 0.4;
            const beaconAngle = elapsed * 0.72 + scrollProgress * Math.PI;
            beaconMesh.position.set(
              Math.cos(beaconAngle) * 1.36,
              Math.sin(beaconAngle) * 1.36,
              0
            );
          } else {
            beaconMesh.position.set(1.36, 0, 0);
          }

          earthPivot.rotation.y = currentPointerX * 0.14;
          earthPivot.rotation.x = currentPointerY * 0.09;

          renderer.render(scene, camera);
          if (!reducedMotion) {
            rafId = window.requestAnimationFrame(renderLoop);
          }
        }

        return {
          setActive(nextActive: boolean) {
            isActive = nextActive;
            if (isActive && !rafId) {
              rafId = window.requestAnimationFrame(renderLoop);
            } else if (!isActive && rafId) {
              window.cancelAnimationFrame(rafId);
              rafId = 0;
            }
          },
          dispose() {
            if (rafId) window.cancelAnimationFrame(rafId);
            unsubscribePointer();
            resizeObserver.disconnect();
            earthGeom.dispose();
            earthMat.dispose();
            earthTex.dispose();
            atmoGeom.dispose();
            atmoMat.dispose();
            primaryRingGeom.dispose();
            primaryRingMat.dispose();
            ringGlowGeom.dispose();
            ringGlowMat.dispose();
            secondaryRingGeom.dispose();
            secondaryRingMat.dispose();
            beaconGeom.dispose();
            beaconMat.dispose();
            disposeWebGLRenderer(renderer);
          },
        };
      },
    });
  }, []);

  return (
    <div
      ref={containerRef}
      className="about-earth-canvas-wrap"
      data-webgl-ready={webglReady ? "true" : "false"}
    >
      <div className="about-earth-halo" aria-hidden="true" />
      <canvas ref={canvasRef} className="about-earth-canvas" />
      {!webglReady ? (
        <div className="about-earth-fallback" aria-hidden="true" />
      ) : null}
    </div>
  );
}
