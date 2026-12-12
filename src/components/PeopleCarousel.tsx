"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PeopleCard } from "@/components/PeopleCard";
import { SKYVEX_PEOPLE } from "@/data/people";

export function PeopleCarousel() {
  const featured = SKYVEX_PEOPLE.filter((profile) => profile.featured);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [controlsHidden, setControlsHidden] = useState(true);

  const updateControls = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    setControlsHidden(
      featured.length < 2 || viewport.scrollWidth <= viewport.clientWidth + 1
    );
  }, [featured.length]);

  useEffect(() => {
    updateControls();
    window.addEventListener("resize", updateControls);
    return () => {
      window.removeEventListener("resize", updateControls);
    };
  }, [updateControls]);

  function scrollCarousel(direction: -1 | 1) {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const card = viewport.querySelector<HTMLElement>(".people-card");
    if (!card) return;
    const gap = parseFloat(getComputedStyle(viewport).columnGap) || 0;
    viewport.scrollBy({
      left: direction * (card.getBoundingClientRect().width + gap),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }

  return (
    <div className="people-carousel-shell">
      <div
        ref={viewportRef}
        className="people-carousel-viewport"
        id="featured-people-viewport"
        tabIndex={featured.length ? 0 : undefined}
        data-profile-count={featured.length ? String(featured.length) : undefined}
        aria-label="Featured judges and mentors"
        onScroll={updateControls}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            scrollCarousel(event.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        {featured.length ? (
          featured.map((profile) => (
            <PeopleCard
              key={`${profile.name}-${profile.category}`}
              profile={profile}
              includeBio={false}
            />
          ))
        ) : (
          <p className="people-announcement">To be announced</p>
        )}
      </div>
      <div
        className="people-carousel-controls"
        id="featured-people-controls"
        aria-label="Featured profiles carousel controls"
        hidden={controlsHidden}
      >
        <button
          type="button"
          className="people-carousel-arrow"
          id="featured-people-previous"
          aria-label="Previous featured profile"
          data-magnetic="true"
          onClick={() => scrollCarousel(-1)}
        >
          ←
        </button>
        <button
          type="button"
          className="people-carousel-arrow"
          id="featured-people-next"
          aria-label="Next featured profile"
          data-magnetic="true"
          onClick={() => scrollCarousel(1)}
        >
          →
        </button>
      </div>
    </div>
  );
}
