"use client";

import { useEffect } from "react";

/**
 * Fades cards and headings in as they scroll into view.
 * Content is only hidden once this script runs, so nothing is lost without JavaScript.
 */
export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const targets: HTMLElement[] = [];
    document
      .querySelectorAll<HTMLElement>("#main-content > section:not(#home) > div > *, #main-content > footer > *")
      .forEach((block) => {
        // Bring grid items in one after another; everything else moves as one block.
        const isGrid = block.classList.contains("grid") && block.children.length > 1;
        targets.push(...(isGrid ? (Array.from(block.children) as HTMLElement[]) : [block]));
      });

    const observer = new IntersectionObserver(
      (entries) => {
        const shown = entries.filter((e) => e.isIntersecting);
        shown.forEach((entry, i) => {
          const el = entry.target as HTMLElement;
          observer.unobserve(el);
          el.removeAttribute("data-reveal");
          // "translate" and "scale" leave each card's own tilt transform untouched.
          el.animate(
            [
              { opacity: 0, translate: "0 34px", scale: "0.975" },
              { opacity: 1, translate: "0 0", scale: "1" },
            ],
            { duration: 750, delay: i * 90, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" }
          );
        });
      },
      // No bottom margin: the last line of the page must still be able to appear.
      { threshold: 0 }
    );

    for (const el of targets) {
      const box = el.getBoundingClientRect();
      if (!box.height || box.top < window.innerHeight) continue;
      el.setAttribute("data-reveal", "");
      observer.observe(el);
    }
    return () => {
      observer.disconnect();
      targets.forEach((el) => el.removeAttribute("data-reveal"));
    };
  }, []);

  return null;
}
