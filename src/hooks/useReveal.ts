import { useEffect } from "react";

/**
 * Runs IntersectionObserver after a requestAnimationFrame tick to ensure
 * all DOM elements are rendered before observing. Also marks <body> with
 * data-reveal-ready so the CSS can hide elements safely.
 */
export function useReveal(deps: unknown[] = []) {
  useEffect(() => {
    // Mark body so CSS knows JS is ready (elements can be hidden)
    document.body.setAttribute("data-reveal-ready", "1");

    let raf: number;
    let obs: IntersectionObserver | null = null;

    raf = requestAnimationFrame(() => {
      obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("visible");
              obs?.unobserve(e.target);
            }
          });
        },
        { threshold: 0.08 }
      );

      document.querySelectorAll(".reveal:not(.visible)").forEach((el) => {
        obs!.observe(el);
      });
    });

    return () => {
      cancelAnimationFrame(raf);
      obs?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
