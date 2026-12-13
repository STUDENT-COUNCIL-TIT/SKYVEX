"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { RegistrationButton } from "@/components/RegistrationButton";

const NAV_LINKS = [
  {
    href: "#about",
    label: "About",
    previewSrc: "/hero/earth-space.webp",
    previewLabel: "01 / MISSION BRIEFING",
  },
  {
    href: "#rounds",
    label: "Rounds",
    previewSrc: "/hero/astronaut-preview.webp",
    previewLabel: "05 / FLIGHT STAGES",
  },
  {
    href: "#themes",
    label: "Tracks",
    previewSrc: "/hero/earth-space.webp",
    previewLabel: "03 / ORBITAL TRACKS",
  },
  {
    href: "#timeline",
    label: "Timeline",
    previewSrc: "/assets/tit-campus-gate.jpeg",
    previewLabel: "04 / LAUNCH WINDOW",
  },
  {
    href: "#schedule",
    label: "Schedule",
    previewSrc: "/assets/tit-main-building.webp",
    previewLabel: "06 / ON CAMPUS",
  },
  {
    href: "/guidelines",
    label: "Rules",
    previewSrc: "/hero/astronaut-preview.webp",
    previewLabel: "07 / FLIGHT PROTOCOL",
  },
  {
    href: "#partners-showcase",
    label: "Partners",
    previewSrc: "/figma/a98cc.png",
    previewLabel: "09 / GROUND CONTROL",
  },
  {
    href: "/faq",
    label: "FAQ",
    previewSrc: "/assets/tit-campus.webp",
    previewLabel: "11 / OPEN CHANNEL",
  },
] as const;

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
    return () => {
      document.body.classList.remove("menu-open");
    };
  }, [menuOpen]);

  useEffect(() => {
    const mobileNavigation = window.matchMedia("(max-width: 1180px)");

    function handleKeydown(event: KeyboardEvent) {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    function handleViewportChange() {
      setMenuOpen(false);
    }

    document.addEventListener("keydown", handleKeydown);
    mobileNavigation.addEventListener("change", handleViewportChange);

    return () => {
      document.removeEventListener("keydown", handleKeydown);
      mobileNavigation.removeEventListener("change", handleViewportChange);
    };
  }, [menuOpen]);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <div className="brand-divider-wrap">
          <BrandLogo href="#top" />
          <span className="header-vertical-rule" aria-hidden="true" />
        </div>

        <nav
          id="main-nav"
          className={menuOpen ? "main-nav open" : "main-nav"}
          aria-label="Main navigation"
          data-lenis-prevent
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) {
              setMenuOpen(false);
            }
          }}
        >
          {NAV_LINKS.map((item) =>
            item.href.startsWith("/") ? (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ) : (
              <a
                key={item.href}
                href={item.href}
                data-preview-src={item.previewSrc}
                data-preview-label={item.previewLabel}
              >
                {item.label}
              </a>
            )
          )}
          <div className="nav-mobile-register" data-registration-slot>
            <RegistrationButton label={"REGISTER NOW \u2197"} />
          </div>
        </nav>

        <div className="header-actions" data-registration-slot>
          <RegistrationButton label={"REGISTER NOW \u2197"} />
          <button
            ref={menuButtonRef}
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>
  );
}
