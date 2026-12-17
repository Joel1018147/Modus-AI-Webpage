import { useEffect, useRef } from "react";
import { LAND_COLS, LAND_MASK_B64, LAND_ROWS } from "./landMask";

/**
 * The page's background: a globe in the MODUS logo colour, fixed behind every
 * page. The continents are drawn as dots, the regions MODUS works across
 * (the Middle East, China, South-East Asia) brighter, with connection arcs
 * from Kuala Lumpur and two orbital rings. The globe turns as the page
 * scrolls and leans a little toward the pointer.
 *
 * It is drawn on a 2D canvas with its own projection: no 3D library. It takes
 * no pointer events, stops drawing while the tab is hidden, and under reduced
 * motion draws one still frame. Scroll position is read inside the animation
 * frame, so there is no scroll listener.
 */

type Dot = { x: number; y: number; z: number; hot: boolean };
type Vec = [number, number, number];

const LOGO = "153, 51, 0"; // #993300, sampled from the logo
const BRIGHT = "224, 112, 31"; // the lighter orange of the same hue
const DEG = Math.PI / 180;
const START_LON = 100; // the meridian facing the viewer before any scroll
const TILT = 0.3; // radians: the north pole leans toward the viewer
const TURN_PER_PX = 0.0018; // radians of turn for each pixel scrolled
const DRIFT = 0.00035; // radians a frame of idle drift

const HUBS: Array<[number, number]> = [
  [101.7, 3.1], // Kuala Lumpur: every arc starts here
  [116.4, 39.9], // Beijing
  [121.5, 31.2], // Shanghai
  [114.1, 22.4], // Shenzhen
  [55.3, 25.2], // Dubai
  [46.7, 24.7], // Riyadh
  [103.8, 1.35], // Singapore
  [106.8, -6.2], // Jakarta
  [100.5, 13.75], // Bangkok
  [106.7, 10.8], // Ho Chi Minh City
];

const sphere = (lon: number, lat: number): Vec => {
  const p = lat * DEG;
  const l = lon * DEG;
  return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)];
};

const isHot = (lon: number, lat: number) =>
  (lon >= 34 && lon <= 60 && lat >= 12 && lat <= 42) ||
  (lon >= 73 && lon <= 135 && lat >= 18 && lat <= 53) ||
  (lon >= 95 && lon <= 141 && lat >= -11 && lat <= 22);

function buildDots(): Dot[] {
  const bin = atob(LAND_MASK_B64);
  const dots: Dot[] = [];
  const step = 360 / LAND_COLS;
  for (let row = 0; row < LAND_ROWS; row++) {
    const lat = 90 - (row + 0.5) * step;
    // Fewer dots on the short parallels near the poles, so spacing stays even.
    const every = Math.max(1, Math.round(1 / Math.cos(lat * DEG)));
    for (let col = 0; col < LAND_COLS; col += every) {
      const i = row * LAND_COLS + col;
      if (!((bin.charCodeAt(i >> 3) >> (i & 7)) & 1)) continue;
      const lon = -180 + (col + 0.5) * step;
      const [x, y, z] = sphere(lon, lat);
      dots.push({ x, y, z, hot: isHot(lon, lat) });
    }
  }
  return dots;
}

/** Points along the great circle from a to b, lifted off the surface mid-way. */
function buildArc(a: Vec, b: Vec): Vec[] {
  const dot = Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
  const angle = Math.acos(dot);
  const lift = 0.1 + angle * 0.22;
  const pts: Vec[] = [];
  for (let s = 0; s <= 40; s++) {
    const t = s / 40;
    const ka = Math.sin((1 - t) * angle) / Math.sin(angle);
    const kb = Math.sin(t * angle) / Math.sin(angle);
    const h = 1 + lift * Math.sin(Math.PI * t);
    pts.push([(a[0] * ka + b[0] * kb) * h, (a[1] * ka + b[1] * kb) * h, (a[2] * ka + b[2] * kb) * h]);
  }
  return pts;
}

/** A circle of the given radius around the globe, tilted about x then z. */
function buildRing(radius: number, tiltX: number, tiltZ: number): Vec[] {
  const pts: Vec[] = [];
  for (let s = 0; s <= 160; s++) {
    const a = (s / 160) * Math.PI * 2;
    const x = Math.cos(a) * radius;
    const z = Math.sin(a) * radius;
    const y1 = -z * Math.sin(tiltX);
    const z1 = z * Math.cos(tiltX);
    pts.push([x * Math.cos(tiltZ) - y1 * Math.sin(tiltZ), x * Math.sin(tiltZ) + y1 * Math.cos(tiltZ), z1]);
  }
  return pts;
}

export function GlobeField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const dots = buildDots();
    const hubs = HUBS.map(([lon, lat]) => sphere(lon, lat));
    const arcs = hubs.slice(1).map((h) => buildArc(hubs[0], h));
    const rings = [buildRing(1.26, 1.13, 0.24), buildRing(1.34, 0.92, -0.36)];

    let w = 0;
    let h = 0;
    let cx = 0;
    let cy = 0;
    let R = 0;
    let phone = false;
    let raf = 0;
    let last = 0;
    let drift = 0;
    let turn = 0; // the eased scroll turn
    let leanX = 0;
    let leanY = 0;
    let clock = 0;
    const pointer = { x: 0, y: 0 };

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      phone = w < 768;
      // Desktop: a large globe set to the right, partly off the page. Phone:
      // centred and lower, behind the content.
      R = phone ? w * 0.56 : Math.min(h * 0.5, w * 0.34);
      cx = phone ? w * 0.5 : w * 0.74;
      cy = phone ? h * 0.6 : h * 0.54;
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, w, h);
      clock += dt;

      const target = window.scrollY * TURN_PER_PX;
      turn += (target - turn) * (dt === 0 ? 1 : Math.min(1, 0.12 * dt));
      drift += DRIFT * dt;
      leanX += (pointer.x * 0.1 - leanX) * Math.min(1, 0.06 * dt);
      leanY += (pointer.y * 0.07 - leanY) * Math.min(1, 0.06 * dt);
      const rotY = -START_LON * DEG - turn - drift + leanX;
      const rotX = TILT + leanY;
      canvas.dataset.turn = turn.toFixed(3);

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const spin = (p: Vec): Vec => {
        const x = p[0] * cosY + p[2] * sinY;
        const z0 = -p[0] * sinY + p[2] * cosY;
        return [x, p[1] * cosX - z0 * sinX, p[1] * sinX + z0 * cosX];
      };
      // A fixed lean for the rings: they do not turn with the Earth.
      const lean = (p: Vec): Vec => [p[0], p[1] * cosX - p[2] * sinX, p[1] * sinX + p[2] * cosX];
      const strength = phone ? 0.42 : 0.6;

      // Halo, then the body of the globe: lit from the upper left.
      const halo = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.45);
      halo.addColorStop(0, `rgba(${BRIGHT}, ${0.16 * strength})`);
      halo.addColorStop(1, `rgba(${BRIGHT}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.45, 0, Math.PI * 2);
      ctx.fill();

      const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      body.addColorStop(0, "rgba(255, 255, 255, 1)");
      body.addColorStop(0.7, "rgba(253, 246, 240, 1)");
      body.addColorStop(1, `rgba(246, 220, 200, 1)`);
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(${BRIGHT}, ${0.35 * strength})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // The far half of each ring, behind the globe.
      const drawRing = (pts: Vec[], front: boolean, alpha: number, width: number) => {
        ctx.strokeStyle = `rgba(${BRIGHT}, ${alpha * strength})`;
        ctx.lineWidth = width;
        ctx.beginPath();
        let pen = false;
        for (const p of pts) {
          const q = lean(p);
          const hidden = q[2] < 0 && q[0] * q[0] + q[1] * q[1] < 1;
          if (q[2] >= 0 !== front || hidden) {
            pen = false;
            continue;
          }
          const sx = cx + q[0] * R;
          const sy = cy - q[1] * R;
          if (pen) ctx.lineTo(sx, sy);
          else ctx.moveTo(sx, sy);
          pen = true;
        }
        ctx.stroke();
      };
      drawRing(rings[0], false, 0.28, 1.2);
      drawRing(rings[1], false, 0.2, 0.8);

      // Land. Dots are grouped by brightness so each group is one fill.
      const size = Math.max(1.3, R / 210);
      const groups: Array<{ style: string; path: Path2D }> = [0.22, 0.4, 0.6, 0.8].flatMap((a) => [
        { style: `rgba(${LOGO}, ${a * strength})`, path: new Path2D() },
        { style: `rgba(${BRIGHT}, ${Math.min(1, a + 0.2) * strength})`, path: new Path2D() },
      ]);
      for (const d of dots) {
        const q = spin([d.x, d.y, d.z]);
        if (q[2] <= 0.02) continue;
        const level = Math.min(3, Math.floor(q[2] * 4));
        const s = d.hot ? size * 1.35 : size;
        const sx = cx + q[0] * R;
        const sy = cy - q[1] * R;
        const path = groups[level * 2 + (d.hot ? 1 : 0)].path;
        path.moveTo(sx + s, sy);
        path.arc(sx, sy, s, 0, Math.PI * 2);
      }
      for (const g of groups) {
        ctx.fillStyle = g.style;
        ctx.fill(g.path);
      }

      // Connection arcs from Kuala Lumpur, each with a point travelling along it.
      ctx.lineCap = "round";
      arcs.forEach((arc, n) => {
        ctx.strokeStyle = `rgba(${BRIGHT}, ${0.7 * strength})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        let pen = false;
        let lit: Vec | null = null;
        const at = (clock * 0.006 + n * 0.37) % 1.6; // above 1: resting between runs
        const litIndex = at <= 1 ? Math.round(at * (arc.length - 1)) : -1;
        arc.forEach((p, i) => {
          const q = spin(p);
          if (q[2] <= 0) {
            pen = false;
            return;
          }
          const sx = cx + q[0] * R;
          const sy = cy - q[1] * R;
          if (pen) ctx.lineTo(sx, sy);
          else ctx.moveTo(sx, sy);
          pen = true;
          if (i === litIndex) lit = q;
        });
        ctx.stroke();
        if (lit) {
          const q = lit as Vec;
          const sx = cx + q[0] * R;
          const sy = cy - q[1] * R;
          const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 9);
          glow.addColorStop(0, `rgba(${BRIGHT}, ${0.95 * strength})`);
          glow.addColorStop(1, `rgba(${BRIGHT}, 0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(sx, sy, 9, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // The cities: a solid point and a slow ring.
      hubs.forEach((hub, n) => {
        const q = spin(hub);
        if (q[2] <= 0.05) return;
        const sx = cx + q[0] * R;
        const sy = cy - q[1] * R;
        const beat = (clock * 0.012 + n * 0.23) % 1;
        ctx.strokeStyle = `rgba(${LOGO}, ${(1 - beat) * 0.55 * strength})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(sx, sy, 3 + beat * (n === 0 ? 14 : 9), 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `rgba(${LOGO}, ${0.95 * strength})`;
        ctx.beginPath();
        ctx.arc(sx, sy, n === 0 ? 3.6 : 2.6, 0, Math.PI * 2);
        ctx.fill();
      });

      // The near half of each ring, in front of the globe.
      drawRing(rings[0], true, 0.6, 1.4);
      drawRing(rings[1], true, 0.42, 0.9);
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

    const onResize = () => {
      fit();
      start();
    };
    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else start();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = (e.clientX / Math.max(1, w)) * 2 - 1;
      pointer.y = (e.clientY / Math.max(1, h)) * 2 - 1;
    };
    const onLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
    };

    fit();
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
    <div aria-hidden="true" className="globe-field">
      <canvas ref={ref} data-testid="globe-field" />
    </div>
  );
}

export default GlobeField;
