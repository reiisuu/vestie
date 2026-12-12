import { useEffect, useRef, useState } from "react";

const DURATION_MS = 1400;

/** Counts from 0 to `target` once the element scrolls into view. Shows the final number at once for reduced motion. */
function skipAnimation(): boolean {
  return (
    typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function useCountUp<T extends Element>(target: number) {
  const ref = useRef<T | null>(null);
  const [skip] = useState(skipAnimation);
  const [animated, setAnimated] = useState(0);
  const value = skip ? target : animated;

  useEffect(() => {
    const element = ref.current;
    if (!element || skip) return;

    let frame = 0;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / DURATION_MS);
        setAnimated(target * (1 - (1 - t) ** 3));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [target, skip]);

  return { ref, value };
}
