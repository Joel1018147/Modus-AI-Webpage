import { useEffect, useRef } from "react";
import { LAND_COLS, LAND_MASK_B64, LAND_ROWS } from "./landMask";

/**
 * The page's background: a globe in the MODUS logo colour, fixed behind every
 * page. It is drawn as a solid: perspective, a lit side and a dark limb, a
 * latitude and longitude grid, land as dots with the far side seen faintly
 * through, connection arcs from Kuala Lumpur and two orbital rings. The
 * regions MODUS works across are brighter.
 *
 * The globe turns and tips as the page scrolls. That holds under reduced
 * motion too (Joel, Run 571): there the globe is redrawn only when the scroll
 * position changes, and nothing moves on its own (no drift, pulse, travelling
 * point or lean toward the pointer).
 *
 * Drawn on a 2D canvas with its own projection: no 3D library. It takes no
 * pointer events and stops while the tab is hidden. Scroll position is read
 * inside the animation frame, so there is no scroll listener.
 */

type Dot = { x: number; y: number; z: number; hot: boolean };
type Vec = [number, number, number];

const LOGO = "153, 51, 0"; // #993300, sampled from the logo
const BRIGHT = "224, 112, 31"; // the lighter orange of the same hue
const DEG = Math.PI / 180;
const START_LON = 100; // the meridian facing the viewer before any scroll
const TILT = 0.3; // radians: the north pole leans toward the viewer
const TURN_PER_PX = 0.003; // radians of turn for each pixel scrolled
const DRIFT = 0.0006; // radians a frame of idle drift
const TIP = 0.2; // radians the axis tips back and forth as the globe turns
const CAMERA = 3.1; // distance of the eye from the centre, in globe radii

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

/** Meridians and parallels every 30 degrees, as lines of points on the sphere. */
function buildGrid(): Vec[][] {
  const lines: Vec[][] = [];
  for (let lon = -180; lon < 180; lon += 30) {
    const line: Vec[] = [];
    for (let lat = -84; lat <= 84; lat += 4) line.push(sphere(lon, lat));
    lines.push(line);
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const line: Vec[] = [];
    for (let lon = -180; lon <= 180; lon += 4) line.push(sphere(lon, lat));
    lines.push(line);
  }
  return lines;
}

export function GlobeField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const dots = buildDots();
    const grid = buildGrid();
    const hubs = HUBS.map(([lon, lat]) => sphere(lon, lat));
    const arcs = hubs.slice(1).map((h) => buildArc(hubs[0], h));
    const rings = [buildRing(1.26, 1.13, 0.24), buildRing(1.34, 0.92, -0.36)];
    const HORIZON = 1 / CAMERA; // points nearer the eye than this are on the visible cap

    let w = 0;
    let h = 0;
    let cx = 0;
    let cy = 0;
    let R = 0;
    let P = 0; // projection scale that makes the silhouette radius R
    let phone = false;
    let raf = 0;
    let last = 0;
    let lastY = -1;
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
      // The whole globe stays in view. Desktop: set to the right. Phone:
      // centred and a little low, behind the content.
      R = phone ? w * 0.42 : Math.min(h * 0.4, w * 0.25);
      P = R * Math.sqrt(CAMERA * CAMERA - 1);
      cx = phone ? w * 0.5 : w * 0.73;
      cy = phone ? h * 0.58 : h * 0.54;
      canvas.dataset.bounds = [cx - R, cy - R, cx + R, cy + R].map(Math.round).join(",");
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, w, h);
      const still = dt === 0; // reduced motion: follow scroll, nothing else moves
      clock += dt;

      const target = window.scrollY * TURN_PER_PX;
      turn += (target - turn) * (still ? 1 : Math.min(1, 0.16 * dt));
      drift += DRIFT * dt;
      leanX += (pointer.x * 0.1 - leanX) * Math.min(1, 0.06 * dt);
      leanY += (pointer.y * 0.07 - leanY) * Math.min(1, 0.06 * dt);
      const rotY = -START_LON * DEG - turn - drift + leanX;
      const rotX = TILT + TIP * Math.sin(turn * 0.5) + leanY;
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
      const cosT = Math.cos(TILT);
      const sinT = Math.sin(TILT);
      const lean = (p: Vec): Vec => [p[0], p[1] * cosT - p[2] * sinT, p[1] * sinT + p[2] * cosT];
      // Perspective: nearer points are drawn larger and further from the centre.
      const px = (q: Vec) => cx + (q[0] * P) / (CAMERA - q[2]);
      const py = (q: Vec) => cy - (q[1] * P) / (CAMERA - q[2]);
      const strength = phone ? 0.5 : 0.82;

      // A halo around the globe.
      const halo = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.5);
      halo.addColorStop(0, `rgba(${BRIGHT}, ${0.2 * strength})`);
      halo.addColorStop(1, `rgba(${BRIGHT}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // The body: lit from the upper left, falling to a dark limb lower right.
      const lit = ctx.createRadialGradient(cx - R * 0.42, cy - R * 0.46, R * 0.05, cx - R * 0.1, cy - R * 0.1, R * 1.12);
      lit.addColorStop(0, "rgba(255, 255, 255, 1)");
      lit.addColorStop(0.45, "rgba(253, 244, 236, 1)");
      lit.addColorStop(0.8, "rgba(250, 234, 221, 1)");
      lit.addColorStop(1, "rgba(246, 222, 204, 1)");
      ctx.fillStyle = lit;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // Lines and dots on the far side, seen faintly through the body.
      const drawGrid = (front: boolean, alpha: number) => {
        ctx.strokeStyle = `rgba(${LOGO}, ${alpha * strength})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        for (const line of grid) {
          let pen = false;
          for (const p of line) {
            const q = spin(p);
            if (q[2] > HORIZON !== front) {
              pen = false;
              continue;
            }
            if (pen) ctx.lineTo(px(q), py(q));
            else ctx.moveTo(px(q), py(q));
            pen = true;
          }
        }
        ctx.stroke();
      };
      drawGrid(false, 0.07);

      const size = Math.max(1.2, R / 150);
      const far = new Path2D();
      const groups: Array<{ style: string; path: Path2D }> = [0.3, 0.5, 0.72, 0.95].flatMap((a) => [
        { style: `rgba(${LOGO}, ${a * strength})`, path: new Path2D() },
        { style: `rgba(${BRIGHT}, ${Math.min(1, a + 0.15) * strength})`, path: new Path2D() },
      ]);
      for (const d of dots) {
        const q = spin([d.x, d.y, d.z]);
        const sx = px(q);
        const sy = py(q);
        if (q[2] <= HORIZON) {
          far.moveTo(sx + size * 0.6, sy);
          far.arc(sx, sy, size * 0.6, 0, Math.PI * 2);
          continue;
        }
        // Dots shrink and fade toward the edge, where the surface turns away.
        const facing = (q[2] - HORIZON) / (1 - HORIZON);
        const level = Math.min(3, Math.floor(facing * 4));
        const s = size * (0.45 + 0.75 * facing) * (d.hot ? 1.3 : 1);
        const path = groups[level * 2 + (d.hot ? 1 : 0)].path;
        path.moveTo(sx + s, sy);
        path.arc(sx, sy, s, 0, Math.PI * 2);
      }
      ctx.fillStyle = `rgba(${LOGO}, ${0.1 * strength})`;
      ctx.fill(far);

      // Shade over the far side: a dark crescent lower right, a rim of light.
      const shade = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.38, R * 0.55, cx, cy, R);
      shade.addColorStop(0, `rgba(${LOGO}, 0)`);
      shade.addColorStop(0.75, `rgba(${LOGO}, ${0.04 * strength})`);
      // Capped so the darkest edge is about #EDCDB8: grey body text stays 4.5:1 on it.
      shade.addColorStop(1, `rgba(${LOGO}, ${0.12 * strength})`);
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(${BRIGHT}, ${0.55 * strength})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // The far half of each ring, behind the globe.
      const drawRing = (pts: Vec[], front: boolean, alpha: number, width: number) => {
        ctx.strokeStyle = `rgba(${BRIGHT}, ${alpha * strength})`;
        ctx.lineWidth = width;
        ctx.beginPath();
        let pen = false;
        for (const p of pts) {
          const q = lean(p);
          const sx = px(q);
          const sy = py(q);
          const hidden = q[2] < 0 && (sx - cx) * (sx - cx) + (sy - cy) * (sy - cy) < R * R;
          if (q[2] >= 0 !== front || hidden) {
            pen = false;
            continue;
          }
          if (pen) ctx.lineTo(sx, sy);
          else ctx.moveTo(sx, sy);
          pen = true;
        }
        ctx.stroke();
      };
      drawRing(rings[0], false, 0.26, 1);
      drawRing(rings[1], false, 0.18, 0.7);

      // The near side: grid, then land.
      drawGrid(true, 0.2);
      for (const g of groups) {
        ctx.fillStyle = g.style;
        ctx.fill(g.path);
      }

      // A soft highlight where the light lands.
      const gloss = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.45, 0, cx - R * 0.4, cy - R * 0.45, R * 0.6);
      gloss.addColorStop(0, "rgba(255, 255, 255, 0.55)");
      gloss.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = gloss;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // Connection arcs from Kuala Lumpur, each with a point travelling along it.
      ctx.lineCap = "round";
      arcs.forEach((arc, n) => {
        ctx.strokeStyle = `rgba(${BRIGHT}, ${0.85 * strength})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        let pen = false;
        let glowAt: Vec | null = null;
        const at = (clock * 0.006 + n * 0.37) % 1.6; // above 1: resting between runs
        const litIndex = !still && at <= 1 ? Math.round(at * (arc.length - 1)) : -1;
        arc.forEach((p, i) => {
          const q = spin(p);
          if (q[2] <= HORIZON) {
            pen = false;
            return;
          }
          if (pen) ctx.lineTo(px(q), py(q));
          else ctx.moveTo(px(q), py(q));
          pen = true;
          if (i === litIndex) glowAt = q;
        });
        ctx.stroke();
        if (glowAt) {
          const sx = px(glowAt);
          const sy = py(glowAt);
          const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 9);
          glow.addColorStop(0, `rgba(${BRIGHT}, ${0.95 * strength})`);
          glow.addColorStop(1, `rgba(${BRIGHT}, 0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(sx, sy, 9, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // The cities: a solid point and, when motion is allowed, a slow ring.
      hubs.forEach((hub, n) => {
        const q = spin(hub);
        if (q[2] <= HORIZON + 0.03) return;
        const sx = px(q);
        const sy = py(q);
        const beat = still ? 0.35 : (clock * 0.012 + n * 0.23) % 1;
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
      drawRing(rings[0], true, 0.62, 1.5);
      drawRing(rings[1], true, 0.44, 1);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (reduce.matches) {
        // Redraw only when the visitor has scrolled.
        if (window.scrollY === lastY) return;
        lastY = window.scrollY;
        draw(0);
        return;
      }
      const elapsed = now - last;
      if (elapsed < 33) return; // about 30 frames a second is plenty
      last = now;
      draw(Math.min(elapsed / 16.67, 3));
    };

    const start = () => {
      cancelAnimationFrame(raf);
      lastY = -1;
      last = performance.now();
      if (reduce.matches) {
        pointer.x = 0;
        pointer.y = 0;
        leanX = 0;
        leanY = 0;
        lastY = window.scrollY;
        draw(0);
      } else {
        draw(1); // paint at once: sizing the canvas has just cleared it
      }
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
      if (e.pointerType !== "mouse" || reduce.matches) return;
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
