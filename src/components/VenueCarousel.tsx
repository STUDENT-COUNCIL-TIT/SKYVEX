"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLiquidVisorFilter } from "@/components/crew/LiquidVisorFilter";
import { TiltedHoloCard } from "@/components/crew/TiltedHoloCard";

const VENUE_SLIDES = [
  {
    src: "/assets/tit-main-building.webp",
    caption: "MAIN ACADEMIC BLOCK",
    alt: "Technocrats Institute of Technology main campus building in Bhopal",
  },
  {
    src: "/assets/tit-campus.webp",
    caption: "AERIAL CAMPUS VIEW",
    alt: "Aerial view of the TIT Bhopal campus",
  },
  {
    src: "/assets/tit-campus-gate.jpeg",
    caption: "TIT BHOPAL GATE",
    alt: "Entrance gate of the TIT Bhopal campus",
  },
] as const;

export function VenueCarousel() {
  const [slideIndex, setSlideIndex] = useState(0);
  const timerRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(true);
  const { filterId, FilterSvg, triggerWave } = useLiquidVisorFilter(
    "skyvex-venue-ripple"
  );

  const currentSlide = VENUE_SLIDES[slideIndex] ?? VENUE_SLIDES[0];

  const stopCarousel = useCallback(() => {
    window.clearInterval(timerRef.current);
    timerRef.current = 0;
  }, []);

  const startCarousel = useCallback(() => {
    window.clearInterval(timerRef.current);
    if (!visibleRef.current || document.hidden) return;
    timerRef.current = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % VENUE_SLIDES.length);
    }, 3800);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    let observer: IntersectionObserver | null = null;
    if (el) {
      observer = new IntersectionObserver(
        (entries) => {
          visibleRef.current = Boolean(entries[0]?.isIntersecting);
          if (visibleRef.current && !document.hidden) {
            startCarousel();
          } else {
            stopCarousel();
          }
        },
        { rootMargin: "120px" }
      );
      observer.observe(el);
    }

    startCarousel();

    function handleVisibility() {
      if (document.hidden || !visibleRef.current) {
        stopCarousel();
      } else {
        startCarousel();
      }
    }

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      stopCarousel();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [startCarousel, stopCarousel]);

  function selectSlide(nextIndex: number) {
    setSlideIndex((nextIndex + VENUE_SLIDES.length) % VENUE_SLIDES.length);
    triggerWave(true);
    startCarousel();
  }

  return (
    <div ref={containerRef} className="venue-left">
      {FilterSvg}

      <figure
        className="venue-photo-card"
        aria-label="TIT campus image carousel"
      >
        <div
          className="venue-image-window venue-image-window--holo"
          onMouseEnter={() => triggerWave(true)}
          onMouseLeave={() => triggerWave(false)}
        >
          <div
            className="venue-slides"
            style={{ filter: `url(#${filterId})` }}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={currentSlide.src}
                className="venue-slide active"
                src={currentSlide.src}
                alt={currentSlide.alt}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </AnimatePresence>
          </div>

          <span className="venue-slide-chip" aria-hidden="true">
            {currentSlide.caption}
          </span>

          <button
            className="venue-carousel-button venue-prev"
            type="button"
            aria-label="Previous campus image"
            data-magnetic="true"
            onClick={() => selectSlide(slideIndex - 1)}
          >
            &#8592;
          </button>
          <button
            className="venue-carousel-button venue-next"
            type="button"
            aria-label="Next campus image"
            data-magnetic="true"
            onClick={() => selectSlide(slideIndex + 1)}
          >
            &#8594;
          </button>

          <div
            className="venue-carousel-dots"
            aria-label="Choose campus image"
          >
            {VENUE_SLIDES.map((slide, index) => {
              const active = index === slideIndex;
              return (
                <button
                  key={slide.src}
                  className={active ? "venue-dot active" : "venue-dot"}
                  type="button"
                  aria-label={`Show campus image ${index + 1}`}
                  aria-current={active ? "true" : undefined}
                  onClick={() => selectSlide(index)}
                />
              );
            })}
          </div>
        </div>

        <figcaption className="venue-caption">
          <strong>TIT &middot; BHOPAL</strong>
          <span>On-campus final</span>
        </figcaption>
      </figure>

      <TiltedHoloCard
        accent="#2f7bff"
        maxTilt={5}
        className="campus-locator campus-locator--light"
      >
        <div className="campus-locator-map" aria-hidden="true">
          <svg viewBox="0 0 440 120" fill="none">
            <rect width="440" height="120" fill="#eef2ff" />
            <path
              d="M0 32 L440 82 M120 0 L195 120 M310 0 L240 120 M0 92 Q220 52 440 44"
              stroke="#cbd4ef"
              strokeWidth="2.5"
            />
            <circle
              cx="220"
              cy="56"
              r="26"
              stroke="#2f7bff"
              strokeOpacity="0.35"
              strokeDasharray="4 4"
            />
            <circle cx="220" cy="56" r="18" fill="#2f7bff" fillOpacity="0.16" />
            <path
              d="M220 26C210.059 26 202 34.059 202 44C202 57.5 220 74 220 74C220 74 238 57.5 238 44C238 34.059 229.941 26 220 26Z"
              fill="#2f7bff"
            />
            <circle cx="220" cy="44" r="5.5" fill="#ffffff" />
          </svg>
        </div>
        <a
          className="campus-map-link"
          href="https://maps.google.com/?q=Technocrats+Institute+of+Technology+Bhopal+Madhya+Pradesh"
          target="_blank"
          rel="noopener noreferrer"
          data-magnetic="true"
        >
          Open campus map <span aria-hidden="true">&#8599;</span>
        </a>
        <p className="campus-locator-note">
          Illustrated locator &middot; not to scale
        </p>
      </TiltedHoloCard>
    </div>
  );
}
