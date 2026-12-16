#!/usr/bin/env node
/*
 * redesign-retention — Run 562 (the bright-mode redesign).
 *
 * The redesign's promise: every section, link, tracked click, image and piece
 * of copy the site had is still there. This reads the page sources as they were
 * at BASELINE (the last commit before the redesign) and as they are now, and
 * fails if anything a visitor could reach or read has fewer occurrences now.
 *
 * What it counts, per file: test ids, element ids, link targets, tracked
 * content ids, image sources and alt texts, and every {copy.expression} that
 * puts a translated string on the page. The copy itself (the seven-language
 * dictionaries) must be byte-identical: the redesign changes no words.
 *
 * It also fails if the dark theme leaks back in (white text classes, the old
 * gold glow, the old display font), and if the brief's six colours are not the
 * ones the stylesheet defines.
 *
 *   node artifacts/modus-ai/test/redesign-retention.mjs
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const BASELINE = "b41c105";
const HERE = dirname(fileURLToPath(import.meta.url));
const APP = resolve(HERE, "..");
const REPO = resolve(APP, "..", "..");
const REL = "artifacts/modus-ai/";

const PAGES = [
  "src/pages/home.tsx",
  "src/pages/details.tsx",
  "src/pages/launch.tsx",
  "src/components/layout/Navbar.tsx",
  "src/components/layout/Footer.tsx",
];
/* Files whose words must not change at all. */
const COPY_ONLY = ["src/data/launch.ts", "src/lib/seo.ts", "src/lib/tiktok.ts", "src/contexts/LanguageContext.tsx", "public/llms.txt", "public/sitemap.xml", "public/robots.txt"];

/* A count that is allowed to drop, and why. Anything not listed here must not. */
const ALLOWED_DROPS = {
  "src/pages/launch.tsx": {
    // The launch page's hero had the ribbon-cutting photograph as a darkened
    // full-bleed backdrop. In bright mode the same photograph, with the same
    // alt and title, is shown once, whole, in the gallery on the same page.
    "src={ceremonyImageSrc()}": 1,
    "alt={li.imageAlt}": 1,
    "expr:{li.imageAlt}": 1,
    "title={li.imageTitle}": 1,
    "expr:{li.imageTitle}": 1,
  },
};

const fails = [];
let checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) fails.push(msg); };

const then = (file) => execFileSync("git", ["-C", REPO, "show", `${BASELINE}:${REL}${file}`], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).replace(/\r\n/g, "\n");
const now = (file) => readFileSync(resolve(APP, file), "utf8").replace(/\r\n/g, "\n");

function tokens(source) {
  const counts = new Map();
  const add = (k) => counts.set(k, (counts.get(k) || 0) + 1);
  const each = (re, fn) => { for (const m of source.matchAll(re)) add(fn(m)); };
  each(/data-testid=("[^"]*"|\{`[^`]*`\}|\{[^}]*\})/g, (m) => `testid=${m[1]}`);
  each(/\sid=("[^"]*"|\{[^}]*\})/g, (m) => `id=${m[1]}`);
  each(/href=("[^"]*"|\{`[^`]*`\}|\{[^}]*\})/g, (m) => `href=${m[1]}`);
  each(/contentId:\s*("[^"]*"|`[^`]*`)/g, (m) => `contentId=${m[1]}`);
  each(/\ssrc=(\{[^}]*\})/g, (m) => `src=${m[1]}`);
  each(/\salt=("[^"]*"|\{[^}]*\})/g, (m) => `alt=${m[1]}`);
  each(/\stitle=(\{[^}]*\})/g, (m) => `title=${m[1]}`);
  each(/target="_blank"/g, () => 'target="_blank"');
  each(/\{((?:t|li|p|si|meta|testimonial|stat|item|course|point|service|activity|platform|badge|group|sys|main|link|l|currentLang)\.[A-Za-z0-9_.[\]]+)\}/g, (m) => `expr:{${m[1]}}`);
  each(/\{(heroHeadline|ctaLabel|text|note|errorMessage|[A-Z_]{4,})\}/g, (m) => `expr:{${m[1]}}`);
  // class and colour interpolations are styling, not content
  for (const k of [...counts.keys()]) if (/^expr:\{[a-z]+\.(accent|color|styles)\b/.test(k)) counts.delete(k);
  return counts;
}

for (const file of PAGES) {
  const before = tokens(then(file));
  const after = tokens(now(file));
  const allowed = ALLOWED_DROPS[file] || {};
  for (const [key, n] of before) {
    const have = after.get(key) || 0;
    const floor = n - (allowed[key] || 0);
    ok(have >= floor, `${file}: ${key} — was ${n}, now ${have}${allowed[key] ? ` (may drop by ${allowed[key]})` : ""}`);
  }
}

/* The dictionaries: every line of copy at baseline is still a line of the file. */
for (const file of ["src/pages/home.tsx", "src/pages/details.tsx", "src/components/layout/Navbar.tsx", "src/components/layout/Footer.tsx"]) {
  const before = then(file);
  const after = now(file);
  const start = before.search(/^const (content|detailsContent|NAV_LINKS|FOOTER_I18N|PRIVACY_URL)\b/m);
  const end = before.search(/^(const iconMap|type FormState|type LangDropdownProps|export function Footer)\b/m);
  ok(start > -1 && end > start, `${file}: could not find its copy block at baseline`);
  if (start > -1 && end > start) {
    const block = before.slice(start, end);
    ok(after.includes(block), `${file}: the copy block (lines ${before.slice(0, start).split("\n").length}–${before.slice(0, end).split("\n").length} at ${BASELINE}) is no longer byte-identical`);
  }
}
for (const file of COPY_ONLY) ok(then(file) === now(file), `${file}: changed, and the redesign changes no words or data`);

/* systems.ts: only the colour classes may differ. */
{
  const strip = (s) => s.split("\n").filter((l) => !/^\s*(iconWrap|icon|badge|arrow|card):\s*"/.test(l)).join("\n");
  ok(strip(then("src/data/systems.ts")) === strip(now("src/data/systems.ts")), "src/data/systems.ts: something other than a colour class changed");
}

/* The static shell: same text, same links, same scripts; only its colours changed. */
{
  const strip = (s) => s
    .replace(/<style>[\s\S]*?<\/style>/g, "")
    .replace(/<meta name="viewport"[^>]*>/, "") // maximum-scale=1 went: it stopped pinch-zoom (WCAG 1.4.4)
    .replace(/<meta name="theme-color"[^>]*>/, "")
    .replace(/<link rel="apple-touch-icon"[^>]*>/, "")
    .replace(/Styled in the site's (dark|bright)/, "");
  ok(strip(then("index.html")) === strip(now("index.html")), "index.html: something other than the shell's colours, the theme colour and the touch icon changed");
}

/* No dark theme left behind. */
const SOURCES = [...PAGES, "src/pages/not-found.tsx", "src/App.tsx", "src/index.css", "src/data/systems.ts", "src/components/visual/IntelligenceCore.tsx", "index.html"];
const BANNED = [
  [/\btext-white\b/, "white text class"],
  [/\bborder-white\//, "white hairline class"],
  [/212,\s*158,\s*46/, "the old gold glow"],
  [/124,\s*58,\s*237/, "a purple glow"],
  [/Orbitron/, "the old display font"],
  [/#0a0a0a/i, "the old near-black"],
  [/bg-clip-text/, "gradient text"],
  [/-(emerald|teal|blue|rose|lime)-400\b/, "a light-on-dark accent shade"],
];
for (const file of SOURCES) {
  const src = now(file);
  for (const [re, what] of BANNED) ok(!re.test(src), `${file}: ${what} (${re}) is still in the source`);
}

/* The brief's palette is the stylesheet's palette. */
{
  const css = now("src/index.css").toLowerCase();
  for (const [name, hex] of Object.entries({ ivory: "#fcfaf7", sand: "#f1ede7", champagne: "#e9ded1", bronze: "#b28b6b", umber: "#684b38", ink: "#292724" })) {
    ok(css.includes(`--color-${name}: ${hex};`), `src/index.css: --color-${name} is not ${hex}`);
  }
  ok(/prefers-reduced-motion:\s*reduce/.test(css), "src/index.css: no reduced-motion rule");
}

/* The logo: one file, the new mark, and the navigation bar gives its real size. */
{
  const png = readFileSync(resolve(APP, "public/modus-logo.png"));
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
  ok(w === 1497 && h === 234, `public/modus-logo.png is ${w}×${h}, expected the new 1497×234 mark`);
  ok(/width=\{1497\}\s+height=\{234\}/.test(now("src/components/layout/Navbar.tsx")), "Navbar.tsx: the logo's width/height attributes are not the file's");
}

if (fails.length) {
  console.error(`redesign-retention: ${fails.length} of ${checks} checks FAILED`);
  for (const f of fails) console.error("  FAIL  " + f);
  process.exit(1);
}
console.log(`redesign-retention: ${checks} checks green (baseline ${BASELINE})`);
