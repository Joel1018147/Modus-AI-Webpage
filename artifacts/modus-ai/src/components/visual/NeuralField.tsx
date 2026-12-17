import { useEffect, useRef } from "react";

/**
 * The page's background: a slow field of linked nodes in the brand bronze,
 * with a signal now and then travelling along a link, and a faint reaction to
 * the pointer. It is fixed behind all content, takes no pointer events, and
 * stops drawing while the tab is hidden. Under reduced motion it draws one
 * still frame.
 *
 * Plain canvas, no dependency. Nothing here touches React state.
 */

type Node = { x: number; y: number; vx: number; vy: number; r: number };
type Signal = { a: number; b: number; t: number; speed: number };

const LINK = 168; // px: nodes closer than this are linked
const BRONZE = "178, 139, 107";
const UMBER = "104, 75, 56";

export function NeuralField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0;
    let h = 0;
    let nodes: Node[] = [];
    let signals: Signal[] = [];
    let raf = 0;
    let last = 0;
    const pointer = { x: -9999, y: -9999 };

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seed = () => {
      fit();
      const count = Math.max(18, Math.min(72, Math.round((w * h) / 24000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: 1 + Math.random() * 1.4,
      }));
      signals = [];
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, w, h);

      for (const n of nodes) {
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        if (n.x < -20) n.x = w + 20;
        else if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20;
        else if (n.y > h + 20) n.y = -20;
      }

      const links: Array<[number, number]> = [];
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > LINK * LINK) continue;
          const alpha = (1 - Math.sqrt(d2) / LINK) * 0.34;
          ctx.strokeStyle = `rgba(${BRONZE}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          links.push([i, j]);
        }
      }

      // The pointer joins the network: nearby nodes link to it and brighten.
      for (const n of nodes) {
        const dx = n.x - pointer.x;
        const dy = n.y - pointer.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        const near = d < 190 ? 1 - d / 190 : 0;
        if (near > 0) {
          ctx.strokeStyle = `rgba(${UMBER}, ${(near * 0.3).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(${UMBER}, ${(0.3 + near * 0.45).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + near * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Signals: a bright point crossing one link, then gone.
      if (links.length && signals.length < 6 && Math.random() < 0.035 * dt) {
        const [a, b] = links[Math.floor(Math.random() * links.length)];
        signals.push({ a, b, t: 0, speed: 0.012 + Math.random() * 0.012 });
      }
      signals = signals.filter((s) => s.t <= 1);
      for (const s of signals) {
        const a = nodes[s.a];
        const b = nodes[s.b];
        const x = a.x + (b.x - a.x) * s.t;
        const y = a.y + (b.y - a.y) * s.t;
        const glow = ctx.createRadialGradient(x, y, 0, x, y, 9);
        glow.addColorStop(0, `rgba(${BRONZE}, 0.85)`);
        glow.addColorStop(1, `rgba(${BRONZE}, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fill();
        s.t += s.speed * dt;
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const elapsed = now - last;
      if (elapsed < 33) return; // about 30 frames a second is plenty
      last = now;
      draw(Math.min(elapsed / 16.67, 3));
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (reduce.matches) {
        draw(0);
        return;
      }
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    // A phone fires resize whenever its address bar shows or hides. Only a
    // change of width lays the field out afresh; a change of height keeps
    // every node where it is.
    const onResize = () => {
      if (window.innerWidth === w) fit();
      else seed();
      start();
    };
    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else start();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    // The pointer has left the page: let go of it.
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    seed();
    start();
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", start);
    };
  }, []);

  return (
    <div aria-hidden="true" className="neural-field">
      <canvas ref={ref} data-testid="neural-field" />
    </div>
  );
}

export default NeuralField;
