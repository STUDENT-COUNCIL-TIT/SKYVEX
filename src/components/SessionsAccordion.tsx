"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { TiltedHoloCard } from "@/components/crew/TiltedHoloCard";

const SESSIONS = [
  {
    num: "01",
    tag: "OPEN REGISTRANT SESSION",
    title: "Free online masterclass for registrants",
    desc: "Finding a problem, interviewing users, and preparing a Round 1 submission.",
    accent: "#59c9ff",
  },
  {
    num: "02",
    tag: "BOOTCAMP 01",
    title: "Bootcamp 1 — Build an MVP",
    desc: "Scope, stack selection, authentication, databases, test-mode payments, and responsible use of AI coding tools.",
    accent: "#2f7bff",
  },
  {
    num: "03",
    tag: "BOOTCAMP 02",
    title: "Bootcamp 2 — Deploy and go live",
    desc: "Hosting, domains, environment variables, basic security, and analytics.",
    accent: "#8b6eff",
  },
  {
    num: "04",
    tag: "BOOTCAMP 03",
    title: "Bootcamp 3 — Pitch the product",
    desc: "Demo flow, pricing, business model, pitch structure, and judges\u2019 questions.",
    accent: "#ff9b59",
  },
  {
    num: "05",
    tag: "24-HOUR ON-CAMPUS",
    title: "On campus",
    desc: "Shipping clinic, two mentor rounds, founder fireside chat, pitch clinic, office hours, and pitch desk.",
    accent: "#ff8a3d",
  },
] as const;

export function SessionsAccordion() {
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({
    "01": true,
    "02": true,
    "03": true,
    "04": true,
    "05": true,
  });

  function toggle(num: string) {
    setOpenMap((prev) => ({ ...prev, [num]: !prev[num] }));
  }

  return (
    <div className="sessions-block sessions-block--holo">
      <div className="sessions-header-bar">
        <div>
          <p className="section-kicker">PREPARATION &amp; ON-CAMPUS CLINICS</p>
          <h3 className="sessions-heading">Sessions &amp; mentors</h3>
        </div>
        <button
          type="button"
          className="sessions-toggle-all-btn"
          data-magnetic="true"
          onClick={() => {
            const allOpen = SESSIONS.every((s) => openMap[s.num]);
            const nextState: Record<string, boolean> = {};
            SESSIONS.forEach((s) => {
              nextState[s.num] = !allOpen;
            });
            setOpenMap(nextState);
          }}
        >
          {SESSIONS.every((s) => openMap[s.num])
            ? "Collapse all"
            : "Expand all"}
        </button>
      </div>

      <div className="sessions-holo-list">
        {SESSIONS.map((session) => {
          const isOpen = Boolean(openMap[session.num]);
          const answerId = `session-desc-${session.num}`;
          return (
            <TiltedHoloCard
              key={session.num}
              accent={session.accent}
              maxTilt={3}
              active={isOpen}
              className="session-holo-row"
            >
              <button
                type="button"
                className="session-trigger session-trigger--holo"
                aria-expanded={isOpen}
                aria-controls={answerId}
                onClick={() => toggle(session.num)}
              >
                <span
                  className="session-num"
                  style={{ color: session.accent }}
                >
                  {session.num}
                </span>

                <span className="session-content">
                  <span className="session-tag-micro">{session.tag}</span>
                  <span className="session-title">{session.title}</span>
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.span
                        id={answerId}
                        className="session-desc"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {session.desc}
                      </motion.span>
                    ) : null}
                  </AnimatePresence>
                </span>

                <span
                  className="session-toggle-icon"
                  aria-hidden="true"
                  style={{ color: isOpen ? session.accent : undefined }}
                >
                  {isOpen ? "\u2212" : "+"}
                </span>
              </button>
            </TiltedHoloCard>
          );
        })}
      </div>
    </div>
  );
}
