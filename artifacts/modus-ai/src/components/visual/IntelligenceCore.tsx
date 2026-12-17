import { useEffect, useRef } from "react";

/**
 * The hero's abstract intelligence structure: a slowly turning lattice of
 * connected nodes around a glass-and-bronze core, with two gimbal rings,
 * satellite nodes, drifting particles and bronze light travelling the links.
 *
 * Drawn on a 2D canvas with its own perspective projection, so it costs no
 * dependency. It is decoration (aria-hidden): it stops when off screen or when
 * the tab is hidden, and draws one still frame under prefers-reduced-motion.
 */

type Vec = { x: number; y: number; z: number };
type Projected = { sx: number; sy: number; z: number; k: number };

const SHELL_NODES = 96;
const SATELLITES = 14;
const DUST = 44;
const PULSES = 12;
const FOCAL = 4.6;

/* Deterministic pseudo-random numbers: the structure is the same on every
   visit, and a still frame (reduced motion) is always the same picture. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildScene() {
  const rand = seeded(20251217);

  // Shell: an even spread of points over a sphere (Fibonacci lattice).
  const shell: Vec[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < SHELL_NODES; i++) {
    const y = 1 - (i / (SHELL_NODES - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = golden * i;
    shell.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r });
  }

  // Satellites: a few nodes floating outside the shell.
  const satellites: Vec[] = [];
  for (let i = 0; i < SATELLITES; i++) {
    const u = rand() * 2 - 1;
    const a = rand() * Math.PI * 2;
    const rad = 1.22 + rand() * 0.2;
    const r = Math.sqrt(1 - u * u);
    satellites.push({ x: Math.cos(a) * r * rad, y: u * rad * 0.82, z: Math.sin(a) * r * rad });
  }

  const nodes = [...shell, ...satellites];
  const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

  // Links: each shell node to its three nearest neighbours; each satellite to
  // its two nearest shell nodes.
  const seen = new Set<string>();
  const edges: [number, number][] = [];
  const link = (i: number, j: number) => {
    const key = i < j ? `${i}-${j}` : `${j}-${i}`;
    if (i === j || seen.has(key)) return;
    seen.add(key);
    edges.push([i, j]);
  };
  for (let i = 0; i < nodes.length; i++) {
    const isSatellite = i >= SHELL_NODES;
    const nearest = shell
      .map((p, j) => ({ j, d: dist(nodes[i], p) }))
      .filter((n) => n.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, isSatellite ? 2 : 3);
    nearest.forEach((n) => link(i, n.j));
  }

  const pulses = Array.from({ length: PULSES }, () => ({
    edge: Math.floor(rand() * edges.length),
    t: rand(),
    speed: 0.16 + rand() * 0.22,
    dir: rand() > 0.5 ? 1 : -1,
  }));

  const dust = Array.from({ length: DUST }, () => ({
    x: (rand() * 2 - 1) * 1.9,
    y: (rand() * 2 - 1) * 1.7,
    z: (rand() * 2 - 1) * 1.6,
    phase: rand() * Math.PI * 2,
    size: 0.5 + rand() * 1.1,
  }));

  return { nodes, edges, pulses, dust, rand };
}

export function IntelligenceCore({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scene = buildScene();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let size = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let time = 0;
    let tiltX = 0;
    let tiltY = 0;
    let targetX = 0;
    let targetY = 0;

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      size = Math.max(1, Math.min(box.width, box.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(box.width * dpr);
      canvas.height = Math.round(box.height * dpr);
    };

    const draw = () => {
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const cx = w / 2;
      const cy = h / 2;
      const R = size * 0.325;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const spin = time * 0.11;
      const pitch = 0.36 + tiltY;
      const yaw = spin + tiltX;
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      const cosX = Math.cos(pitch), sinX = Math.sin(pitch);

      const project = (p: Vec, ownYaw = yaw): Projected => {
        const cy_ = ownYaw === yaw ? cosY : Math.cos(ownYaw);
        const sy_ = ownYaw === yaw ? sinY : Math.sin(ownYaw);
        const x1 = p.x * cy_ + p.z * sy_;
        const z1 = -p.x * sy_ + p.z * cy_;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;
        const k = FOCAL / (FOCAL - z2);
        return { sx: cx + x1 * R * k, sy: cy + y2 * R * k, z: z2, k };
      };
      // 0 (far) … 1 (near)
      const depth = (z: number) => Math.min(1, Math.max(0, (z + 1.6) / 3.2));

      const pts = scene.nodes.map((p) => project(p));

      /* 1 — particles, behind everything */
      for (const d of scene.dust) {
        const p = project(
          { x: d.x + Math.sin(time * 0.18 + d.phase) * 0.08, y: d.y + Math.cos(time * 0.14 + d.phase) * 0.1, z: d.z },
          spin * 0.35 + tiltX,
        );
        const a = 0.1 + depth(p.z) * 0.28;
        ctx.fillStyle = `rgba(214, 112, 42,${a})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, d.size * p.k, 0, Math.PI * 2);
        ctx.fill();
      }

      const drawEdges = (front: boolean) => {
        for (const [i, j] of scene.edges) {
          const a = pts[i], b = pts[j];
          const z = (a.z + b.z) / 2;
          if (z >= 0 !== front) continue;
          const d = depth(z);
          ctx.strokeStyle = front
            ? `rgba(153, 51, 0,${0.16 + d * 0.3})`
            : `rgba(214, 112, 42,${0.1 + d * 0.22})`;
          ctx.lineWidth = front ? 0.9 : 0.7;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      };

      const drawNodes = (front: boolean) => {
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          if (p.z >= 0 !== front) continue;
          const d = depth(p.z);
          const satellite = i >= SHELL_NODES;
          const hub = satellite || i % 8 === 0;
          const r = (hub ? 2.5 : 1.45) * p.k * (size / 560);
          if (hub) {
            ctx.strokeStyle = `rgba(214, 112, 42,${0.18 + d * 0.42})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, r * 2.5, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.fillStyle = front
            ? `rgba(153, 51, 0,${0.45 + d * 0.5})`
            : `rgba(190, 80, 16,${0.25 + d * 0.4})`;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, Math.max(0.6, r), 0, Math.PI * 2);
          ctx.fill();
        }
      };

      const drawPulses = (front: boolean) => {
        for (const pulse of scene.pulses) {
          const [i, j] = scene.edges[pulse.edge];
          const from = pulse.dir > 0 ? pts[i] : pts[j];
          const to = pulse.dir > 0 ? pts[j] : pts[i];
          const z = (from.z + to.z) / 2;
          if (z >= 0 !== front) continue;
          const t = pulse.t;
          const t0 = Math.max(0, t - 0.45);
          const hx = from.sx + (to.sx - from.sx) * t;
          const hy = from.sy + (to.sy - from.sy) * t;
          const tx = from.sx + (to.sx - from.sx) * t0;
          const ty = from.sy + (to.sy - from.sy) * t0;
          const strength = (front ? 0.95 : 0.5) * Math.sin(Math.PI * Math.min(1, t));
          const grad = ctx.createLinearGradient(tx, ty, hx, hy);
          grad.addColorStop(0, "rgba(214, 112, 42,0)");
          grad.addColorStop(1, `rgba(214, 112, 42,${strength})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.7;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(hx, hy);
          ctx.stroke();
          ctx.fillStyle = `rgba(173, 61, 6,${strength})`;
          ctx.beginPath();
          ctx.arc(hx, hy, 2.1 * (size / 560) + 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      /* Gimbal rings: circles in tilted planes, counter-rotating. */
      const ringPoint = (radius: number, incline: number, phase: number, a: number): Projected => {
        const x = Math.cos(a) * radius;
        const z = Math.sin(a) * radius;
        const y = z * Math.sin(incline);
        const zz = z * Math.cos(incline);
        return project({ x, y, z: zz }, phase + tiltX);
      };
      const drawRing = (radius: number, incline: number, phase: number, front: boolean) => {
        const STEPS = 96;
        let prev = ringPoint(radius, incline, phase, 0);
        for (let s = 1; s <= STEPS; s++) {
          const cur = ringPoint(radius, incline, phase, (s / STEPS) * Math.PI * 2);
          const z = (prev.z + cur.z) / 2;
          if (z >= 0 === front) {
            const d = depth(z);
            ctx.strokeStyle = front
              ? `rgba(173, 61, 6,${0.35 + d * 0.5})`
              : `rgba(214, 112, 42,${0.18 + d * 0.3})`;
            ctx.lineWidth = front ? 1.5 : 1;
            ctx.beginPath();
            ctx.moveTo(prev.sx, prev.sy);
            ctx.lineTo(cur.sx, cur.sy);
            ctx.stroke();
          }
          prev = cur;
        }
      };
      const rings: [number, number, number][] = [
        [0.6, 0.5, -time * 0.22],
        [0.72, -0.85, time * 0.15 + 1.4],
      ];

      /* 2 — far half */
      drawEdges(false);
      drawNodes(false);
      drawPulses(false);
      rings.forEach(([r, inc, ph]) => drawRing(r, inc, ph, false));

      /* 3 — the core: a glass sphere lit from the upper left */
      const cr = R * 0.36;
      const shadow = ctx.createRadialGradient(cx, cy + cr * 1.5, 0, cx, cy + cr * 1.5, cr * 1.5);
      shadow.addColorStop(0, "rgba(153, 51, 0,0.16)");
      shadow.addColorStop(1, "rgba(153, 51, 0,0)");
      ctx.save();
      ctx.translate(0, cy + cr * 1.5);
      ctx.scale(1, 0.28);
      ctx.translate(0, -(cy + cr * 1.5));
      ctx.fillStyle = shadow;
      ctx.beginPath();
      ctx.arc(cx, cy + cr * 1.5, cr * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const body = ctx.createRadialGradient(cx - cr * 0.38, cy - cr * 0.42, cr * 0.04, cx, cy, cr);
      body.addColorStop(0, "#ffffff");
      body.addColorStop(0.22, "#f8f1e8");
      body.addColorStop(0.58, "#f0c4a2");
      body.addColorStop(0.86, "#d6702a");
      body.addColorStop(1, "#993300");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.clip();
      const bounce = ctx.createRadialGradient(cx + cr * 0.34, cy + cr * 0.5, 0, cx + cr * 0.34, cy + cr * 0.5, cr * 0.7);
      bounce.addColorStop(0, "rgba(255,246,235,0.6)");
      bounce.addColorStop(1, "rgba(255,246,235,0)");
      ctx.fillStyle = bounce;
      ctx.fillRect(cx - cr, cy - cr, cr * 2, cr * 2);
      const spec = ctx.createRadialGradient(cx - cr * 0.42, cy - cr * 0.48, 0, cx - cr * 0.42, cy - cr * 0.48, cr * 0.34);
      spec.addColorStop(0, "rgba(255,255,255,0.95)");
      spec.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = spec;
      ctx.fillRect(cx - cr, cy - cr, cr * 2, cr * 2);
      ctx.restore();

      ctx.strokeStyle = "rgba(153, 51, 0,0.28)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.stroke();

      /* 4 — near half */
      rings.forEach(([r, inc, ph]) => drawRing(r, inc, ph, true));
      drawEdges(true);
      drawPulses(true);
      drawNodes(true);
    };

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      tiltX += (targetX - tiltX) * 0.04;
      tiltY += (targetY - tiltY) * 0.04;
      for (const pulse of scene.pulses) {
        pulse.t += dt * pulse.speed * 2.2;
        if (pulse.t >= 1.45) {
          pulse.t = 0;
          pulse.edge = Math.floor(scene.rand() * scene.edges.length);
          pulse.dir = scene.rand() > 0.5 ? 1 : -1;
        }
      }
      draw();
      raf = visible && !document.hidden ? requestAnimationFrame(step) : 0;
    };

    const start = () => {
      if (reduceMotion || raf) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };

    const onPointer = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.22;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.14;
    };
    const onVisibility = () => start();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      draw();
    });
    resizeObserver.observe(canvas);

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    intersection.observe(canvas);

    resize();
    time = 14; // a settled starting pose, also the reduced-motion still
    draw();
    if (!reduceMotion) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      start();
    }

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersection.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}

export default IntelligenceCore;
