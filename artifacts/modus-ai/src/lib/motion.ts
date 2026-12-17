import { useEffect } from "react";

/**
 * The site's one reveal: a block rises, un-tilts and scales to rest, so text
 * and images arrive with depth instead of a flat fade. `rise(y)` is where it
 * starts, `risen` is where it ends. Under reduced motion MotionConfig keeps
 * the fade and drops the transforms.
 */
export const rise = (y = 24) => ({
  opacity: 0,
  y,
  rotateX: 12,
  scale: 0.97,
  transformPerspective: 1000,
});

export const risen = { opacity: 1, y: 0, rotateX: 0, scale: 1 };

/** A spring with weight: settles without bouncing past the mark. */
export const settle = { type: "spring" as const, stiffness: 110, damping: 20, mass: 0.9 };

/**
 * Click feedback for every `.btn`: a ripple that starts at the pointer. One
 * delegated listener for the whole site; the ripple removes itself when its
 * animation ends. Off under reduced motion.
 */
export function useButtonRipple() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onDown = (e: PointerEvent) => {
      if (reduce.matches || e.button !== 0) return;
      const target = e.target as Element | null;
      const btn = target?.closest?.(".btn") as HTMLElement | null;
      if (!btn || btn.hasAttribute("disabled")) return;
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      const dot = document.createElement("span");
      dot.className = "btn-ripple";
      dot.setAttribute("aria-hidden", "true");
      dot.style.width = dot.style.height = `${size}px`;
      dot.style.left = `${e.clientX - rect.left - size / 2}px`;
      dot.style.top = `${e.clientY - rect.top - size / 2}px`;
      dot.addEventListener("animationend", () => dot.remove(), { once: true });
      btn.appendChild(dot);
    };
    document.addEventListener("pointerdown", onDown, { passive: true });
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);
}
