"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { RegistrationButton } from "@/components/RegistrationButton";

export interface SubpageNavItem {
  readonly href: string;
  readonly label: string;
}

interface SubpageHeaderProps {
  headerClassName?: string;
  navLabel: string;
  links: readonly SubpageNavItem[];
  backHref?: string;
}

export function SubpageHeader({
  headerClassName = "site-header",
  navLabel,
  links,
  backHref = "/",
}: SubpageHeaderProps) {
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
    <header className={headerClassName}>
      <div className="site-header-inner">
        <div className="brand-divider-wrap">
          <BrandLogo href="/" />
          <span className="header-vertical-rule" aria-hidden="true" />
        </div>

        <nav
          id="subpage-main-nav"
          className={menuOpen ? "main-nav open" : "main-nav"}
          aria-label={navLabel}
          data-lenis-prevent
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) {
              setMenuOpen(false);
            }
          }}
        >
          {links.map((item) =>
            item.href.startsWith("/") ? (
              <Link key={`${item.href}-${item.label}`} href={item.href}>
                {item.label}
              </Link>
            ) : (
              <a key={`${item.href}-${item.label}`} href={item.href}>
                {item.label}
              </a>
            )
          )}
          <div className="nav-mobile-register" data-registration-slot>
            <RegistrationButton label={"REGISTER NOW \u2197"} />
          </div>
        </nav>

        <div className="header-actions" data-registration-slot>
          <Link className="people-back-link" href={backHref} data-magnetic="true">
            &#8592; Event
          </Link>
          <RegistrationButton label={"REGISTER NOW \u2197"} />
          <button
            ref={menuButtonRef}
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="subpage-main-nav"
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
