"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { TiltedHoloCard } from "@/components/crew/TiltedHoloCard";
import { SKYVEX_DATA } from "@/data/event";

export function FaqAccordion() {
  const [openItems, setOpenItems] = useState<Record<number, boolean>>({
    0: true,
  });

  function toggleItem(index: number) {
    setOpenItems((prev) => ({ ...prev, [index]: !prev[index] }));
  }

  return (
    <div id="faq-list" className="faq-list faq-holo-list">
      {SKYVEX_DATA.faqs.map(([question, answer], index) => {
        const isOpen = Boolean(openItems[index]);
        return (
          <TiltedHoloCard
            key={question}
            accent={index === 1 ? "#ff8a3d" : "#2f7bff"}
            maxTilt={3}
            active={isOpen}
            className="faq-item faq-holo-item"
          >
            <h3>
              <button
                type="button"
                id={`faq-button-${index}`}
                className="faq-holo-trigger"
                aria-expanded={isOpen}
                aria-controls={`faq-answer-${index}`}
                onClick={() => toggleItem(index)}
              >
                <span className="faq-num">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="faq-q-text">{question}</span>
                <span className="faq-plus-icon" aria-hidden="true">
                  {isOpen ? "\u2212" : "+"}
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  className="faq-answer faq-holo-answer"
                  id={`faq-answer-${index}`}
                  role="region"
                  aria-labelledby={`faq-button-${index}`}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p>{answer}</p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </TiltedHoloCard>
        );
      })}
    </div>
  );
}
