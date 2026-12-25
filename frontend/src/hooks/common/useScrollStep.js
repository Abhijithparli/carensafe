import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Scroll-driven steps: while the tall `ref` element passes behind its sticky child, `step` goes 0 → count - 1.
 * `goTo(i)` scrolls to the middle of a step.
 */
export const useScrollStep = (count) => {
  const ref = useRef(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const update = () => {
      const node = ref.current;
      if (!node || !node.offsetHeight) return;
      const range = node.offsetHeight - window.innerHeight;
      const progress = Math.min(1, Math.max(0, -node.getBoundingClientRect().top / range));
      setStep(Math.min(count - 1, Math.floor(progress * count)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [count]);

  const goTo = useCallback(
    (index) => {
      const node = ref.current;
      if (!node) return;
      const range = node.offsetHeight - window.innerHeight;
      window.scrollTo({ top: node.getBoundingClientRect().top + window.scrollY + ((index + 0.5) / count) * range, behavior: "smooth" });
    },
    [count]
  );

  return { ref, step, goTo };
};
