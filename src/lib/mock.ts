import type { SiteInfo, SiteReport } from "@/types/report";
import {
  COLOR_PALETTES,
  COMPONENT_CATALOG,
  FONT_FAMILIES,
  FONT_WEIGHT_POOL,
  FRAMEWORKS,
  RADIUS_POOL,
  SCREENSHOT_FRAMES,
  SHADOW_PRESETS,
  SPACING_SCALE,
  STACK_POOL,
  STRUCTURE_VARIANTS,
  TYPE_SCALE_LABELS,
} from "@/lib/constants";

/** Deterministic 32-bit hash so the same URL always seeds the same report. */
function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** mulberry32 PRNG — small, fast, deterministic from a numeric seed. */
function mulberry32(seed: number) {
  let a = seed;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rng = () => number;

function randInt(rng: Rng, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pick<T>(rng: Rng, pool: readonly T[]): T {
  return pool[randInt(rng, 0, pool.length - 1)];
}

function pickSubset<T>(rng: Rng, pool: readonly T[], min: number, max: number): T[] {
  const shuffled = [...pool].sort(() => rng() - 0.5);
  const count = Math.min(pool.length, randInt(rng, min, max));
  return shuffled.slice(0, count);
}

export function normalizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return trimmed;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function parseSiteMeta(rawUrl: string): SiteInfo {
  const url = normalizeUrl(rawUrl);
  const { hostname } = new URL(url);
  const domain = hostname.replace(/^www\./, "");
  const nameSegment = domain.split(".")[0];
  const name = nameSegment.charAt(0).toUpperCase() + nameSegment.slice(1);
  const favicon = `https://www.google.com/s2/favicons?sz=64&domain=${domain}`;

  return {
    name,
    domain,
    url,
    favicon,
    score: 0,
    framework: "",
  };
}

export function generateMockReport(rawUrl: string): SiteReport {
  const site = parseSiteMeta(rawUrl);
  const rng = mulberry32(hashString(site.domain));

  const framework = pick(rng, FRAMEWORKS);
  const score = randInt(rng, 60, 98);

  const colors = pick(rng, COLOR_PALETTES);

  const family = pick(rng, FONT_FAMILIES);
  const weights = pickSubset(rng, FONT_WEIGHT_POOL, 2, 4).sort((a, b) => a - b);
  const scaleStart = randInt(rng, 0, 2);
  const scaleLength = randInt(rng, 5, TYPE_SCALE_LABELS.length - scaleStart);
  const scale = TYPE_SCALE_LABELS.slice(scaleStart, scaleStart + scaleLength);

  const spacing = pickSubset(rng, SPACING_SCALE, 4, SPACING_SCALE.length).sort((a, b) => a - b);
  const radius = pickSubset(rng, RADIUS_POOL, 2, 4).sort((a, b) => a - b);
  const shadows = pickSubset(rng, SHADOW_PRESETS, 2, SHADOW_PRESETS.length);

  const components = pickSubset(rng, COMPONENT_CATALOG, 6, 10);
  const structure = pick(rng, STRUCTURE_VARIANTS);

  const stackBase = new Set<string>([framework === "Next.js" ? "Next.js" : "React"]);
  for (const tech of pickSubset(rng, STACK_POOL, 3, STACK_POOL.length)) {
    stackBase.add(tech);
  }
  const stack = Array.from(stackBase);

  const metrics = {
    links: randInt(rng, 10, 60),
    buttons: randInt(rng, 5, 30),
    inputs: randInt(rng, 0, 12),
    scripts: randInt(rng, 3, 20),
    svgs: randInt(rng, 5, 40),
    images: randInt(rng, 5, 50),
  };

  return {
    site: { ...site, framework, score },
    colors,
    typography: { family, weights, scale },
    spacing,
    radius: [...radius],
    shadows,
    components,
    stack,
    screenshots: SCREENSHOT_FRAMES,
    metrics,
    structure,
  };
}
