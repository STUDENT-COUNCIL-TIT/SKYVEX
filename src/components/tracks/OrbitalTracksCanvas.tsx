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

const PLANET_VERTEX_SHADER = `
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

const PLANET_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uSeed;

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

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.6;
    for (int i = 0; i < 2; i++) {
      v += a * noise(p);
      p = p * 2.04 + vec3(1.7, 9.2, 4.1);
      a *= 0.45;
    }
    return v;
  }

  void main() {
    vec3 lightDir = normalize(vec3(0.75, 0.45, 0.55));
    float diff = smoothstep(-0.22, 0.92, dot(normalize(vNormal), lightDir));
    float ndotv = max(0.0, dot(normalize(vNormal), normalize(vViewDir)));
    float fresnel = pow(1.0 - ndotv, 2.5);

    vec3 samplePos = vLocalPos * 2.6 + vec3(uTime * 0.07, uSeed * 1.37, -uTime * 0.05);
    float swirl = fbm(samplePos);
    float bands = 0.5 + 0.5 * sin(vLocalPos.y * 9.0 + swirl * 5.2 + uTime * 0.16);

    vec3 deepSpace = vec3(0.03, 0.04, 0.14);
    vec3 surfaceColor = mix(deepSpace, mix(uSecondary, uPrimary, bands), 0.35 + 0.65 * swirl);
    vec3 litColor = surfaceColor * (0.28 + 0.95 * diff);

    float vein = smoothstep(0.64, 0.78, swirl) * (1.0 - diff * 0.55);
    litColor += uPrimary * vein * 0.45;
    litColor += mix(uSecondary, uPrimary, 0.6) * fresnel * 1.15;

    gl_FragColor = vec4(litColor, 1.0);
  }
`;

const RING_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RING_FRAGMENT_SHADER = `
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    float r = length(vUv - 0.5) * 2.0;
    float radialMask = smoothstep(0.56, 0.6, r) * (1.0 - smoothstep(0.95, 1.0, r));
    float stripes = 0.55 + 0.45 * sin(r * 46.0 - uTime * 1.1);
    float gap = smoothstep(0.02, 0.06, abs(r - 0.77));
    vec3 col = mix(uSecondary, uPrimary, stripes);
    float alpha = radialMask * gap * (0.16 + 0.36 * stripes);
    gl_FragColor = vec4(col, alpha);
  }
`;

interface OrbitalTracksCanvasProps {
  activeIndex: number;
  primaryColor: string;
  secondaryColor: string;
  className?: string;
}

export function OrbitalTracksCanvas({
  activeIndex,
  primaryColor,
  secondaryColor,
  className = "",
}: OrbitalTracksCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetPropsRef = useRef({
    activeIndex,
    primaryColor,
    secondaryColor,
  });
  const [webglReady, setWebglReady] = useState(true);

  targetPropsRef.current = { activeIndex, primaryColor, secondaryColor };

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
        camera.position.set(0, 0.08, 4.15);

        const systemPivot = new THREE.Group();
        scene.add(systemPivot);

        const tiltPivot = new THREE.Group();
        tiltPivot.rotation.z = THREE.MathUtils.degToRad(-16);
        systemPivot.add(tiltPivot);

        const targetPrimary = new THREE.Color(
          targetPropsRef.current.primaryColor
        );
        const targetSecondary = new THREE.Color(
          targetPropsRef.current.secondaryColor
        );

        const planetGeom = new THREE.SphereGeometry(0.95, 36, 36);
        const planetMat = new THREE.ShaderMaterial({
          vertexShader: PLANET_VERTEX_SHADER,
          fragmentShader: PLANET_FRAGMENT_SHADER,
          uniforms: {
            uTime: { value: 0 },
            uPrimary: { value: targetPrimary.clone() },
            uSecondary: { value: targetSecondary.clone() },
            uSeed: { value: targetPropsRef.current.activeIndex },
          },
        });
        const planetMesh = new THREE.Mesh(planetGeom, planetMat);
        tiltPivot.add(planetMesh);

        const ringDiscGeom = new THREE.RingGeometry(1.12, 1.88, 64);
        const ringDiscMat = new THREE.ShaderMaterial({
          vertexShader: RING_VERTEX_SHADER,
          fragmentShader: RING_FRAGMENT_SHADER,
          uniforms: {
            uPrimary: { value: targetPrimary.clone() },
            uSecondary: { value: targetSecondary.clone() },
            uTime: { value: 0 },
          },
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const ringDisc = new THREE.Mesh(ringDiscGeom, ringDiscMat);
        ringDisc.rotation.x = Math.PI * 0.42;
        tiltPivot.add(ringDisc);

        const trackOrbitGroup = new THREE.Group();
        trackOrbitGroup.rotation.set(
          THREE.MathUtils.degToRad(68),
          THREE.MathUtils.degToRad(14),
          0
        );
        tiltPivot.add(trackOrbitGroup);

        const orbitTorusGeom = new THREE.TorusGeometry(1.66, 0.0055, 10, 88);
        const orbitTorusMat = new THREE.MeshBasicMaterial({
          color: targetPrimary.clone(),
          transparent: true,
          opacity: 0.72,
        });
        trackOrbitGroup.add(new THREE.Mesh(orbitTorusGeom, orbitTorusMat));

        const moonGeom = new THREE.SphereGeometry(0.068, 14, 14);
        const moonMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color("#f4f6ff"),
        });
        const moonMesh = new THREE.Mesh(moonGeom, moonMat);
        trackOrbitGroup.add(moonMesh);

        const moonGlowGeom = new THREE.SphereGeometry(0.125, 12, 12);
        const moonGlowMat = new THREE.MeshBasicMaterial({
          color: targetPrimary.clone(),
          transparent: true,
          opacity: 0.35,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        moonMesh.add(new THREE.Mesh(moonGlowGeom, moonGlowMat));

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
        let smoothSeed = targetPropsRef.current.activeIndex;
        let smoothTiltAngle = 0;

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
            primaryColor: pri,
            secondaryColor: sec,
          } = targetPropsRef.current;

          targetPrimary.set(pri);
          targetSecondary.set(sec);

          planetMat.uniforms.uTime.value = elapsed;
          planetMat.uniforms.uPrimary.value.lerp(targetPrimary, 0.065);
          planetMat.uniforms.uSecondary.value.lerp(targetSecondary, 0.065);

          smoothSeed += (idx - smoothSeed) * 0.06;
          planetMat.uniforms.uSeed.value = smoothSeed;

          ringDiscMat.uniforms.uTime.value = elapsed;
          ringDiscMat.uniforms.uPrimary.value.lerp(targetPrimary, 0.065);
          ringDiscMat.uniforms.uSecondary.value.lerp(targetSecondary, 0.065);

          orbitTorusMat.color.lerp(targetPrimary, 0.065);
          moonGlowMat.color.lerp(targetPrimary, 0.065);

          smoothX += (pointerX - smoothX) * 0.06;
          smoothY += (pointerY - smoothY) * 0.06;

          const desiredTilt = THREE.MathUtils.degToRad(-18 + idx * 7.5);
          smoothTiltAngle += (desiredTilt - smoothTiltAngle) * 0.06;
          tiltPivot.rotation.z = smoothTiltAngle;

          systemPivot.rotation.y = smoothX * 0.22 + smoothSeed * 0.55;
          systemPivot.rotation.x = smoothY * 0.14;

          if (!reducedMotion) {
            planetMesh.rotation.y = elapsed * 0.18;
            ringDisc.rotation.z = elapsed * 0.09;
            const moonAngle = elapsed * 0.68 + idx * 1.2;
            moonMesh.position.set(
              Math.cos(moonAngle) * 1.66,
              Math.sin(moonAngle) * 1.66,
              0
            );
          } else {
            moonMesh.position.set(1.66, 0, 0);
          }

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
            planetGeom.dispose();
            planetMat.dispose();
            ringDiscGeom.dispose();
            ringDiscMat.dispose();
            orbitTorusGeom.dispose();
            orbitTorusMat.dispose();
            moonGeom.dispose();
            moonMat.dispose();
            moonGlowGeom.dispose();
            moonGlowMat.dispose();
            disposeWebGLRenderer(renderer);
          },
        };
      },
    });
  }, []);

  return (
    <div
      ref={containerRef}
      className={`tracks-planet-canvas-wrap ${className}`.trim()}
      data-webgl-ready={webglReady ? "true" : "false"}
      aria-hidden="true"
    >
      <div
        className="tracks-planet-aura"
        style={{
          background: `radial-gradient(circle, ${primaryColor}38 0%, ${secondaryColor}18 48%, transparent 74%)`,
        }}
      />
      <canvas ref={canvasRef} className="tracks-planet-canvas" />
      {!webglReady ? (
        <div
          className="tracks-planet-fallback"
          style={{
            background: `radial-gradient(circle at 35% 32%, ${primaryColor}, ${secondaryColor} 58%, #05060f 90%)`,
          }}
        />
      ) : null}
    </div>
  );
}
