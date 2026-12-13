"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

const PAGE_CLASSES = [
  "partners-page",
  "judges-mentors-page",
  "core-team-page",
  "guidelines-page",
  "faq-page",
] as const;

export function BodyClassManager() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    const body = document.body;
    body.classList.remove(...PAGE_CLASSES);

    if (pathname.startsWith("/partners")) {
      body.classList.add("partners-page");
    } else if (pathname.startsWith("/judges-and-mentors")) {
      body.classList.add("judges-mentors-page");
    } else if (pathname.startsWith("/core-team")) {
      body.classList.add("core-team-page");
    } else if (pathname.startsWith("/guidelines")) {
      body.classList.add("guidelines-page");
    } else if (pathname.startsWith("/faq")) {
      body.classList.add("faq-page");
    }

    return () => {
      body.classList.remove(...PAGE_CLASSES);
    };
  }, [pathname]);

  return null;
}
