"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { FaqAccordion } from "@/components/FaqAccordion";
import { DecryptedText } from "@/components/crew/DecryptedText";
import { SplitDisplayLines } from "@/components/crew/SplitDisplayLines";
import { TiltedHoloCard } from "@/components/crew/TiltedHoloCard";
import { SKYVEX_DATA } from "@/data/event";
import { onIntroReady, prefersReducedMotion } from "@/lib/viewportSignals";

const FAQ_HEADLINE_LINES = [
  { text: "Questions," },
  { text: "answered.", accentWord: "answered." },
] as const;

export function OpenChannelSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (prefersReducedMotion()) {
      section
        .querySelector(".crew-word-wrap--accent")
        ?.classList.add("is-lit");
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    let ctx: gsap.Context | null = null;
    const cancelIntro = onIntroReady(() => {
      ctx = gsap.context(() => {
        const headline = section.querySelector<HTMLElement>(".faq-headline");
        if (headline) {
          gsap.from(headline.querySelectorAll(".crew-char"), {
            yPercent: 112,
            opacity: 0,
            duration: 0.56,
            stagger: 0.048,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: headline,
              start: "top 88%",
              once: true,
              refreshPriority: -10,
              onEnter: () => {
                headline
                  .querySelector(".crew-word-wrap--accent")
                  ?.classList.add("is-lit");
              },
            },
          });
        }

        gsap.from(".faq-holo-item", {
          y: 24,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: "#faq-list",
            start: "top 88%",
            once: true,
            refreshPriority: -10,
          },
        });
      }, section);
    });

    return () => {
      cancelIntro();
      ctx?.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="faq"
      className="band-white faq-open-section"
      aria-labelledby="faq-section-title"
    >
      <div className="faq-blueprint-grid" aria-hidden="true" />

      <div className="section-container faq-section-container">
        <div className="faq-topbar">
          <div className="mission-chapter mission-chapter--light">
            <span className="beacon-dot" aria-hidden="true" />
            <p>11 &nbsp; / &nbsp; OPEN CHANNEL</p>
          </div>

          <div className="faq-status-pill">
            <span className="faq-status-dot" aria-hidden="true" />
            <DecryptedText
              text="SUPPORT // STUDENT COUNCIL DESK"
              speedMs={24}
            />
          </div>
        </div>

        <div className="faq-split">
          <div className="faq-heading-col">
            <p className="section-kicker venue-kicker">
              <DecryptedText text="09   /   FAQ" speedMs={28} />
            </p>
            <h1
              id="faq-section-title"
              className="display-h2 display-h2--dark faq-headline"
              aria-label="Questions, answered."
            >
              <SplitDisplayLines lines={FAQ_HEADLINE_LINES} />
            </h1>

            <TiltedHoloCard
              accent="#2f7bff"
              maxTilt={5}
              className="faq-contact-card"
            >
              <span className="faq-contact-code">DIRECT DISPATCH</span>
              <strong>Have a question about teams or decks?</strong>
              <a
                className="faq-contact-mail"
                href={`mailto:${SKYVEX_DATA.contactEmail}`}
                data-magnetic="true"
              >
                {SKYVEX_DATA.contactEmail} &#8599;
              </a>
            </TiltedHoloCard>
          </div>

          <div className="faq-list-col">
            <FaqAccordion />
            <Link className="faq-more" href="/guidelines" data-magnetic="true">
              See full eligibility &amp; rules{" "}
              <span aria-hidden="true">&#8599;</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
