"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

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
    startCarousel();
  }

  return (
    <div ref={containerRef} className="venue-media-column">
      <figure
        className="venue-photo-card"
        aria-label="TIT campus image carousel"
      >
        <div className="venue-image-window venue-image-window--holo venue-image-window--showcase">
          <div className="venue-slides">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentSlide.src}
                className="venue-slide active"
                src={currentSlide.src}
                alt={currentSlide.alt}
                loading="lazy"
                decoding="async"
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
          <strong>TIT &middot; BHOPAL CAMPUS</strong>
          <span>On-campus 24-hour final</span>
        </figcaption>
      </figure>
    </div>
  );
}
