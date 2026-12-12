"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useRef } from "react";
import { DecryptedText } from "@/components/crew/DecryptedText";
import { SKYVEX_DATA } from "@/data/event";

export type ScheduleTabId = "arrival" | "build" | "pitch";

const SCHEDULE_TABS: {
  id: ScheduleTabId;
  code: string;
  label: string;
  accent: string;
  copy: string;
  tags: readonly string[];
}[] = [
  {
    id: "arrival",
    code: "DAY 00 // ARRIVAL",
    label: "Arrival",
    accent: "#59c9ff",
    copy: SKYVEX_DATA.schedule.arrival,
    tags: ["Outstation arrival", "Accommodation check-in", "Informal meetup"],
  },
  {
    id: "build",
    code: "DAY 01 // 24H SPRINT",
    label: "Build day",
    accent: "#ff8a3d",
    copy: SKYVEX_DATA.schedule.build,
    tags: ["Inauguration & kickoff", "Shipping clinic", "Mentor round 01 & fireside"],
  },
  {
    id: "pitch",
    code: "DAY 02 // DEMO & FINALE",
    label: "Demo & pitch day",
    accent: "#8b6eff",
    copy: SKYVEX_DATA.schedule.pitch,
    tags: ["Deployment 6:00 AM", "Code freeze 10:30 AM", "Expo & Top-10 pitches"],
  },
];

interface ScheduleTabsProps {
  activeTab: ScheduleTabId;
  onTabChange: (tab: ScheduleTabId) => void;
}

export function ScheduleTabs({ activeTab, onTabChange }: ScheduleTabsProps) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeTabMeta =
    SCHEDULE_TABS.find((t) => t.id === activeTab) ?? SCHEDULE_TABS[1];

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + SCHEDULE_TABS.length) % SCHEDULE_TABS.length;
    } else if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % SCHEDULE_TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = SCHEDULE_TABS.length - 1;
    }
    onTabChange(SCHEDULE_TABS[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div className="schedule-panel schedule-panel--holo">
      <LayoutGroup id="schedule-phase-tabs">
        <div
          className="schedule-tabs"
          role="tablist"
          aria-label="On-campus schedule"
        >
          {SCHEDULE_TABS.map((tab, index) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                id={`tab-${tab.id}`}
                className={`schedule-tab-btn${isActive ? " is-selected" : ""}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                tabIndex={isActive ? 0 : -1}
                data-tab={tab.id}
                data-magnetic="true"
                onClick={() => onTabChange(tab.id)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                {isActive ? (
                  <motion.span
                    layoutId="scheduleTabPill"
                    className="schedule-tab-pill"
                    style={{ backgroundColor: tab.accent }}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                ) : null}
                <span className="schedule-tab-label">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTabMeta.id}
          id={`panel-${activeTabMeta.id}`}
          className="schedule-tab-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeTabMeta.id}`}
          initial={{ opacity: 0, y: 10, clipPath: "inset(0 6% 0 0)" }}
          animate={{ opacity: 1, y: 0, clipPath: "inset(0 0% 0 0)" }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="schedule-panel-header">
            <span
              className="schedule-phase-code"
              style={{ color: activeTabMeta.accent }}
            >
              <DecryptedText
                text={activeTabMeta.code}
                triggerKey={activeTabMeta.id}
                speedMs={18}
              />
            </span>
          </div>

          <h3>{activeTabMeta.label}</h3>
          <p id={`${activeTabMeta.id}-copy`}>{activeTabMeta.copy}</p>

          <div className="schedule-phase-tags">
            {activeTabMeta.tags.map((tag) => (
              <span
                key={tag}
                style={{ borderColor: `${activeTabMeta.accent}44` }}
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="milestone-divider" aria-hidden="true" />
          <p className="schedule-ref-label">ORGANIZER REFERENCE VALUES</p>
          <p className="schedule-ref-values">
            Public deployment · 6:00 AM &nbsp;&nbsp; / &nbsp;&nbsp; Code freeze
            · 10:30 AM
          </p>
          <p className="schedule-ref-note">
            Final day; exact revised times await confirmation.
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
