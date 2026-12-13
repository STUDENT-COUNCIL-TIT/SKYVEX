"use client";

import gsap from "gsap";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform vec2 uVelocity;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    vec2 center = vUv - 0.5;
    float dist = length(center);

    float wave = sin(dist * 14.0 - uTime * 3.8) * 0.014 * uHover;
    vec2 displaced = vUv + normalize(center + 0.0001) * wave + uVelocity * 0.018;

    float r = texture2D(uTexture, displaced + uVelocity * 0.012 + vec2(0.004 * uHover, 0.0)).r;
    float g = texture2D(uTexture, displaced).g;
    float b = texture2D(uTexture, displaced - uVelocity * 0.012 - vec2(0.004 * uHover, 0.0)).b;

    vec3 color = vec3(r, g, b);
    // Crisp dark circular vignette & subtle orange rim accent
    float rim = smoothstep(0.42, 0.50, dist);
    color = mix(color, vec3(0.04, 0.06, 0.16), rim * 0.55);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function MissionCursor() {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const previewWrapRef = useRef<HTMLDivElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const pointerViewportQuery = window.matchMedia(
      "(min-width: 769px) and (any-pointer: fine)"
    );
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const rootEl = rootRef.current;
    const reticle = reticleRef.current;
    const dot = dotRef.current;
    const labelEl = labelRef.current;
    const previewWrap = previewWrapRef.current;
    const previewCanvas = previewCanvasRef.current;

    if (!rootEl || !reticle || !dot || !previewWrap || !previewCanvas) {
      return;
    }

    let isEnabled = false;
    let pointerX = window.innerWidth * 0.5;
    let pointerY = window.innerHeight * 0.5;
    let reticleX = pointerX;
    let reticleY = pointerY;
    let prevPointerX = pointerX;
    let prevPointerY = pointerY;
    let hasMoved = false;
    let previewVisible = false;
    let webglFailed = false;
    let activeMagneticEl: HTMLElement | null = null;
    let activeMagneticRect: DOMRect | null = null;
    let quickMagneticX: gsap.QuickToFunc | null = null;
    let quickMagneticY: gsap.QuickToFunc | null = null;
    let lastOverTarget: EventTarget | null = null;
    let rafId = 0;

    // Lazy-initialized Three.js circular preview shader (mounted only on first media hover)
    let renderer: THREE.WebGLRenderer | null = null;
    let material: THREE.ShaderMaterial | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.OrthographicCamera | null = null;
    let fallbackTex: THREE.CanvasTexture | null = null;
    let planeGeom: THREE.PlaneGeometry | null = null;
    const textureCache = new Map<string, THREE.Texture>();
    let textureLoader: THREE.TextureLoader | null = null;

    function createFallbackTexture(): THREE.CanvasTexture {
      const c = document.createElement("canvas");
      c.width = 128;
      c.height = 128;
      const g = c.getContext("2d");
      if (g) {
        const grad = g.createRadialGradient(85, 45, 10, 64, 64, 75);
        grad.addColorStop(0, "#2f7bff");
        grad.addColorStop(0.55, "#121945");
        grad.addColorStop(1, "#05060f");
        g.fillStyle = grad;
        g.fillRect(0, 0, 128, 128);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    function ensurePreviewRenderer() {
      if (renderer || webglFailed || !previewCanvas) return;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas: previewCanvas,
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(168, 168, false);

        scene = new THREE.Scene();
        camera = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 10);
        camera.position.z = 1;

        fallbackTex = createFallbackTexture();
        textureLoader = new THREE.TextureLoader();

        material = new THREE.ShaderMaterial({
          vertexShader: VERTEX_SHADER,
          fragmentShader: FRAGMENT_SHADER,
          uniforms: {
            uTexture: { value: fallbackTex },
            uTime: { value: 0 },
            uVelocity: { value: new THREE.Vector2(0, 0) },
            uHover: { value: 0 },
          },
        });

        planeGeom = new THREE.PlaneGeometry(1, 1);
        const plane = new THREE.Mesh(planeGeom, material);
        scene.add(plane);
      } catch {
        webglFailed = true;
        renderer = null;
      }
    }

    function scheduleTick() {
      if (isEnabled && !rafId && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function clearDetachedMagnetic() {
      if (activeMagneticEl && !activeMagneticEl.isConnected) {
        gsap.killTweensOf(activeMagneticEl);
        activeMagneticEl = null;
        activeMagneticRect = null;
        quickMagneticX = null;
        quickMagneticY = null;
        reticle?.classList.remove("is-locked", "is-hover", "is-pressed");
      }
    }

    function revealAt(x: number, y: number) {
      if (!isEnabled) return;
      pointerX = x;
      pointerY = y;
      if (!hasMoved) {
        hasMoved = true;
        reticleX = pointerX;
        reticleY = pointerY;
      }
      rootEl?.classList.add("is-visible");
      scheduleTick();
    }

    function setPreviewImage(src: string, caption?: string) {
      if (labelEl) {
        labelEl.textContent = caption || "";
      }
      ensurePreviewRenderer();
      if (!material || !textureLoader) return;

      const cached = textureCache.get(src);
      if (cached) {
        material.uniforms.uTexture.value = cached;
        return;
      }

      textureLoader.load(
        src,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          textureCache.set(src, tex);
          if (material) {
            material.uniforms.uTexture.value = tex;
          }
        },
        undefined,
        () => {
          // Keep current texture silently if asset unavailable
        }
      );
    }

    function showPreview(src: string, caption?: string) {
      setPreviewImage(src, caption);
      if (!previewVisible) {
        previewVisible = true;
        gsap.killTweensOf(previewWrap);
        gsap.to(previewWrap, {
          opacity: 1,
          scale: 1,
          duration: 0.32,
          ease: "power3.out",
        });
      }
      if (material) {
        gsap.to(material.uniforms.uHover, {
          value: 1,
          duration: 0.35,
          ease: "power2.out",
        });
      }
      scheduleTick();
    }

    function hidePreview() {
      if (labelEl) labelEl.textContent = "";
      if (previewVisible) {
        previewVisible = false;
        gsap.killTweensOf(previewWrap);
        gsap.to(previewWrap, {
          opacity: 0,
          scale: 0.45,
          duration: 0.24,
          ease: "power2.in",
        });
      }
      if (material) {
        gsap.to(material.uniforms.uHover, {
          value: 0,
          duration: 0.25,
          ease: "power2.out",
        });
      }
    }

    function handlePointerMove(event: PointerEvent) {
      if (!isEnabled || event.pointerType === "touch") return;
      clearDetachedMagnetic();
      revealAt(event.clientX, event.clientY);

      if (activeMagneticEl && activeMagneticRect && quickMagneticX && quickMagneticY) {
        const cx = activeMagneticRect.left + activeMagneticRect.width * 0.5;
        const cy = activeMagneticRect.top + activeMagneticRect.height * 0.5;
        const dx = Math.max(-14, Math.min(14, (pointerX - cx) * 0.28));
        const dy = Math.max(-10, Math.min(10, (pointerY - cy) * 0.28));
        quickMagneticX(dx);
        quickMagneticY(dy);
      }
    }

    function handlePointerEnter(event: PointerEvent) {
      if (!isEnabled || event.pointerType === "touch") return;
      clearDetachedMagnetic();
      revealAt(event.clientX, event.clientY);
    }

    function handlePointerOver(event: PointerEvent) {
      if (!isEnabled || event.pointerType === "touch") return;
      if (event.target === lastOverTarget) return;
      lastOverTarget = event.target;
      clearDetachedMagnetic();
      revealAt(event.clientX, event.clientY);

      const target = event.target as HTMLElement | null;
      if (!target) return;

      const magnetic = target.closest<HTMLElement>(
        "[data-magnetic], .btn-primary, .btn-secondary"
      );
      if (magnetic && magnetic !== activeMagneticEl) {
        if (activeMagneticEl) {
          gsap.to(activeMagneticEl, {
            x: 0,
            y: 0,
            duration: 0.42,
            ease: "elastic.out(1, 0.45)",
          });
        }
        activeMagneticEl = magnetic;
        activeMagneticRect = magnetic.getBoundingClientRect();
        quickMagneticX = gsap.quickTo(magnetic, "x", {
          duration: 0.26,
          ease: "power2.out",
        });
        quickMagneticY = gsap.quickTo(magnetic, "y", {
          duration: 0.26,
          ease: "power2.out",
        });
        reticle?.classList.add("is-locked");
      }

      const interactive = target.closest<HTMLElement>(
        "a, button, [role='tab'], [data-preview-src]"
      );
      if (interactive) {
        reticle?.classList.add("is-hover");
      }

      const previewTrigger = target.closest<HTMLElement>("[data-preview-src]");
      if (previewTrigger) {
        const src = previewTrigger.getAttribute("data-preview-src");
        const caption =
          previewTrigger.getAttribute("data-preview-label") || undefined;
        if (src) showPreview(src, caption);
      }
    }

    function handlePointerOut(event: PointerEvent) {
      if (!isEnabled || event.pointerType === "touch") return;
      lastOverTarget = null;
      clearDetachedMagnetic();

      const target = event.target as HTMLElement | null;
      const related = event.relatedTarget as HTMLElement | null;
      if (!target) return;

      if (
        activeMagneticEl &&
        target.closest("[data-magnetic], .btn-primary, .btn-secondary") ===
          activeMagneticEl &&
        (!related || !activeMagneticEl.contains(related))
      ) {
        gsap.to(activeMagneticEl, {
          x: 0,
          y: 0,
          duration: 0.48,
          ease: "elastic.out(1, 0.45)",
        });
        activeMagneticEl = null;
        activeMagneticRect = null;
        quickMagneticX = null;
        quickMagneticY = null;
        reticle?.classList.remove("is-locked");
      }

      const interactive = target.closest(
        "a, button, [role='tab'], [data-preview-src]"
      );
      if (interactive && (!related || !interactive.contains(related))) {
        reticle?.classList.remove("is-hover");
      }

      const previewTrigger = target.closest<HTMLElement>("[data-preview-src]");
      if (
        previewTrigger &&
        (!related || !previewTrigger.contains(related))
      ) {
        hidePreview();
      }
    }

    function handleWindowLeave() {
      hasMoved = false;
      lastOverTarget = null;
      rootEl?.classList.remove("is-visible");
      reticle?.classList.remove("is-hover", "is-locked", "is-pressed");
      hidePreview();
      if (activeMagneticEl) {
        if (activeMagneticEl.isConnected) {
          gsap.to(activeMagneticEl, { x: 0, y: 0, duration: 0.35 });
        } else {
          gsap.killTweensOf(activeMagneticEl);
        }
        activeMagneticEl = null;
        activeMagneticRect = null;
        quickMagneticX = null;
        quickMagneticY = null;
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (!isEnabled || event.pointerType === "touch") return;
      clearDetachedMagnetic();
      revealAt(event.clientX, event.clientY);
      reticle?.classList.add("is-pressed");
    }

    function handlePointerUp() {
      reticle?.classList.remove("is-pressed");
    }

    function handleVisibilityChange() {
      if (!document.hidden && previewVisible && isEnabled) {
        scheduleTick();
      }
    }

    function tick(time: number) {
      rafId = 0;
      if (!isEnabled || document.hidden) return;
      clearDetachedMagnetic();

      reticleX += (pointerX - reticleX) * 0.21;
      reticleY += (pointerY - reticleY) * 0.21;

      const vx = Math.max(-1, Math.min(1, (pointerX - prevPointerX) * 0.04));
      const vy = Math.max(-1, Math.min(1, (pointerY - prevPointerY) * 0.04));
      prevPointerX += (pointerX - prevPointerX) * 0.25;
      prevPointerY += (pointerY - prevPointerY) * 0.25;

      if (dot) {
        dot.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
      }
      if (reticle) {
        reticle.style.transform = `translate3d(${reticleX}px, ${reticleY}px, 0)`;
      }
      if (previewWrap && previewVisible) {
        previewWrap.style.transform = `translate3d(${reticleX + 26}px, ${
          reticleY + 26
        }px, 0)`;
      }

      if (renderer && scene && camera && material && previewVisible) {
        material.uniforms.uTime.value = time * 0.001;
        material.uniforms.uVelocity.value.set(vx, -vy);
        renderer.render(scene, camera);
      }

      const settled =
        Math.abs(pointerX - reticleX) < 0.08 &&
        Math.abs(pointerY - reticleY) < 0.08;
      if (!settled || previewVisible) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function enableCursor() {
      if (isEnabled) return;
      isEnabled = true;
      document.body.classList.add("has-custom-cursor");
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      document.documentElement.addEventListener(
        "pointerenter",
        handlePointerEnter,
        { passive: true }
      );
      document.addEventListener("pointerover", handlePointerOver);
      document.addEventListener("pointerout", handlePointerOut);
      document.addEventListener("mouseleave", handleWindowLeave);
      window.addEventListener("blur", handleWindowLeave);
      window.addEventListener("pointerdown", handlePointerDown);
      window.addEventListener("pointerup", handlePointerUp);
      window.addEventListener("pointercancel", handlePointerUp);
      document.addEventListener("visibilitychange", handleVisibilityChange);
    }

    function disableCursor() {
      if (!isEnabled) return;
      isEnabled = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      handleWindowLeave();
      document.body.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener(
        "pointerenter",
        handlePointerEnter
      );
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("pointerout", handlePointerOut);
      document.removeEventListener("mouseleave", handleWindowLeave);
      window.removeEventListener("blur", handleWindowLeave);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    }

    function syncEnabledState() {
      if (pointerViewportQuery.matches && !reducedMotionQuery.matches) {
        enableCursor();
      } else {
        disableCursor();
      }
    }

    syncEnabledState();
    pointerViewportQuery.addEventListener("change", syncEnabledState);
    reducedMotionQuery.addEventListener("change", syncEnabledState);

    return () => {
      pointerViewportQuery.removeEventListener("change", syncEnabledState);
      reducedMotionQuery.removeEventListener("change", syncEnabledState);
      disableCursor();

      textureCache.forEach((tex) => tex.dispose());
      textureCache.clear();
      fallbackTex?.dispose();
      planeGeom?.dispose();
      material?.dispose();
      renderer?.dispose();
    };
  }, [pathname]);

  return (
    <div ref={rootRef} className="mission-cursor-layer" aria-hidden="true">
      <div ref={reticleRef} className="mission-cursor-reticle">
        <svg viewBox="0 0 44 44" fill="none">
          <path
            d="M4 13V4H13M31 4H40V13M40 31V40H31M13 40H4V31"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle
            cx="22"
            cy="22"
            r="12"
            stroke="currentColor"
            strokeOpacity="0.35"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        </svg>
      </div>
      <div ref={dotRef} className="mission-cursor-dot" />
      <div ref={previewWrapRef} className="mission-cursor-preview">
        <canvas ref={previewCanvasRef} width={168} height={168} />
        <span ref={labelRef} className="mission-cursor-preview-label" />
      </div>
    </div>
  );
}
