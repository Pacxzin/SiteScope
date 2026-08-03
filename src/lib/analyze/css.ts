import type { ColorPalette, ShadowSample, Typography } from "@/types/report";
import { SPACING_SCALE, TYPE_SCALE_LABELS } from "@/lib/constants";
import {
  contrast,
  distance,
  isGray,
  luminance,
  parseColor,
  rgbToHex,
  saturation,
  type Rgb,
} from "./color-utils";

/** Um par propriedade:valor extraído do CSS. */
interface Declaration {
  prop: string;
  value: string;
}

const DECL_RE = /([-a-z]+)\s*:\s*([^;{}]+)/gi;
const COLOR_TOKEN_RE = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/gi;
const LENGTH_RE = /(-?\d*\.?\d+)(px|rem|em)/gi;

/** Quebra o CSS bruto (inclui style="" concatenados) numa lista de declarações. */
function readDeclarations(css: string): Declaration[] {
  const out: Declaration[] = [];
  let match: RegExpExecArray | null;
  DECL_RE.lastIndex = 0;
  while ((match = DECL_RE.exec(css)) !== null) {
    out.push({ prop: match[1].toLowerCase(), value: match[2].trim() });
  }
  return out;
}

/** Converte um comprimento CSS em px (assume 16px por rem/em). */
function toPx(numeric: string, unit: string): number {
  const n = parseFloat(numeric);
  return unit === "px" ? n : n * 16;
}

// ─────────────────────────────── Cores ───────────────────────────────

interface ColorStat {
  rgb: Rgb;
  hex: string;
  count: number;
  bg: number;
  text: number;
}

function collectColors(decls: Declaration[]): ColorStat[] {
  const stats = new Map<string, ColorStat>();

  for (const { prop, value } of decls) {
    const tokens = value.match(COLOR_TOKEN_RE);
    if (!tokens) continue;
    const isBg = prop.includes("background");
    const isText = prop === "color";

    for (const token of tokens) {
      const rgb = parseColor(token);
      if (!rgb || rgb.a < 0.4) continue; // ignora quase-transparentes
      const hex = rgbToHex(rgb);
      const existing = stats.get(hex);
      if (existing) {
        existing.count++;
        if (isBg) existing.bg++;
        if (isText) existing.text++;
      } else {
        stats.set(hex, { rgb, hex, count: 1, bg: isBg ? 1 : 0, text: isText ? 1 : 0 });
      }
    }
  }

  // Funde cores quase idênticas somando contagens (mantém a mais frequente).
  const merged: ColorStat[] = [];
  for (const stat of [...stats.values()].sort((a, b) => b.count - a.count)) {
    const near = merged.find((m) => distance(m.rgb, stat.rgb) < 12);
    if (near) {
      near.count += stat.count;
      near.bg += stat.bg;
      near.text += stat.text;
    } else {
      merged.push({ ...stat });
    }
  }
  return merged;
}

const DEFAULT_PALETTE: ColorPalette = {
  primary: "#6366F1",
  secondary: "#64748B",
  background: "#0A0A0F",
  text: "#F5F5F7",
  accent: "#A5B4FC",
};

function extractColors(decls: Declaration[]): ColorPalette {
  const colors = collectColors(decls);
  if (colors.length === 0) return DEFAULT_PALETTE;

  const byCount = [...colors].sort((a, b) => b.count - a.count);

  // Background: cor extrema (bem clara ou bem escura) mais usada em backgrounds.
  const bgCandidates = [...colors]
    .filter((c) => c.bg > 0)
    .sort((a, b) => b.bg - a.bg);
  const extreme = bgCandidates.find((c) => luminance(c.rgb) > 0.82 || luminance(c.rgb) < 0.14);
  const background = extreme ?? bgCandidates[0] ?? byCount[0];

  // Text: cor mais usada em `color:` com bom contraste contra o fundo.
  const textCandidates = [...colors]
    .filter((c) => c.text > 0 && contrast(c.rgb, background.rgb) >= 3)
    .sort((a, b) => b.text - a.text);
  const text =
    textCandidates[0] ??
    [...colors].sort((a, b) => contrast(b.rgb, background.rgb) - contrast(a.rgb, background.rgb))[0];

  // Primary: cor saturada mais frequente que não seja fundo nem texto.
  const vivid = byCount.filter(
    (c) => !isGray(c.rgb) && saturation(c.rgb) >= 0.3 && c.hex !== background.hex && c.hex !== text.hex,
  );
  const primary = vivid[0] ?? byCount.find((c) => c.hex !== background.hex && c.hex !== text.hex) ?? byCount[0];

  // Accent: próxima cor vívida distinta da primária.
  const accent =
    vivid.find((c) => c.hex !== primary.hex && distance(c.rgb, primary.rgb) > 40) ?? primary;

  // Secondary: próxima cor distinta (pode ser um cinza estrutural).
  const usedHexes = new Set([background.hex, text.hex, primary.hex, accent.hex]);
  const secondary = byCount.find((c) => !usedHexes.has(c.hex)) ?? primary;

  return {
    primary: primary.hex,
    secondary: secondary.hex,
    background: background.hex,
    text: text.hex,
    accent: accent.hex,
  };
}

// ─────────────────────────────── Tipografia ───────────────────────────────

const GENERIC_FAMILIES = new Set([
  "sans-serif", "serif", "monospace", "system-ui", "ui-sans-serif", "ui-serif",
  "ui-monospace", "-apple-system", "blinkmacsystemfont", "inherit", "initial",
  "unset", "cursive", "fantasy", "emoji", "math",
]);

const NAMED_WEIGHTS: Record<string, number> = { normal: 400, bold: 700, lighter: 300, bolder: 800 };

function cleanFamilyName(raw: string): string {
  return raw.trim().replace(/^["']|["']$/g, "");
}

/** Capitaliza nomes todo-minúsculo (ex: "inter" → "Inter"), preservando os demais. */
function prettifyFamily(name: string): string {
  return /[A-Z]/.test(name) ? name : name.replace(/\b\w/g, (c) => c.toUpperCase());
}

function isUsableFamily(name: string): boolean {
  const key = name.toLowerCase();
  return name.length > 1 && !GENERIC_FAMILIES.has(key) && !key.startsWith("var(");
}

/** Nomes de fonte declarados em blocos @font-face (as fontes que o site carrega). */
function fontFaceFamilies(css: string): string[] {
  const names: string[] = [];
  const blocks = css.match(/@font-face\s*\{[^}]*\}/gi) ?? [];
  for (const block of blocks) {
    const m = block.match(/font-family\s*:\s*([^;]+)/i);
    if (m) {
      const name = cleanFamilyName(m[1]);
      if (isUsableFamily(name)) names.push(name);
    }
  }
  return names;
}

/**
 * Escolhe a fonte principal. Sites modernos referenciam a fonte via
 * var(--font-x), então a fonte real vive nos @font-face — priorizamos esses
 * nomes, preferindo sempre uma família não-monoespaçada (a de corpo/títulos).
 */
function pickFontFamily(css: string, decls: Declaration[], googleFonts: GoogleFontHint[]): string {
  const rank = (names: string[]): { nonMono: string | null; any: string | null } => {
    const counts = new Map<string, number>();
    for (const n of names) counts.set(n, (counts.get(n) ?? 0) + 1);
    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([n]) => n);
    return {
      nonMono: sorted.find((n) => !/mono/i.test(n)) ?? null,
      any: sorted[0] ?? null,
    };
  };

  const faces = rank(fontFaceFamilies(css));
  if (faces.nonMono) return prettifyFamily(faces.nonMono);

  const gf = rank(googleFonts.map((g) => g.family).filter(isUsableFamily));
  if (gf.nonMono) return prettifyFamily(gf.nonMono);

  const declared = rank(
    decls
      .filter((d) => d.prop === "font-family" || d.prop === "font")
      .map((d) => cleanFamilyName(d.value.split(",")[0] ?? ""))
      .filter(isUsableFamily),
  );
  const chosen = declared.nonMono ?? declared.any ?? faces.any ?? gf.any;
  return chosen ? prettifyFamily(chosen) : "System UI";
}

function extractTypography(css: string, decls: Declaration[], googleFonts: GoogleFontHint[]): Typography {
  const family = pickFontFamily(css, decls, googleFonts);

  // Pesos: numéricos declarados + @font-face + Google Fonts.
  const weights = new Set<number>();
  for (const { prop, value } of decls) {
    if (prop !== "font-weight") continue;
    const named = NAMED_WEIGHTS[value.toLowerCase().trim()];
    if (named) weights.add(named);
    const num = parseInt(value, 10);
    if (num >= 100 && num <= 900) weights.add(Math.round(num / 100) * 100);
  }
  for (const gf of googleFonts) gf.weights.forEach((w) => weights.add(w));
  const weightList = weights.size > 0 ? [...weights].sort((a, b) => a - b) : [400, 700];

  // Escala: font-sizes reais mapeados nos degraus conhecidos.
  const sizes = new Set<number>();
  for (const { prop, value } of decls) {
    if (prop !== "font-size") continue;
    LENGTH_RE.lastIndex = 0;
    const m = LENGTH_RE.exec(value);
    if (!m) continue;
    const px = Math.round(toPx(m[1], m[2]));
    if (px >= 10 && px <= 80) sizes.add(px);
  }
  const scaleLabels = new Map<string, { label: string; px: number }>();
  for (const px of sizes) {
    const nearest = TYPE_SCALE_LABELS.reduce((best, step) =>
      Math.abs(step.px - px) < Math.abs(best.px - px) ? step : best,
    );
    scaleLabels.set(nearest.label, nearest);
  }
  const scale =
    scaleLabels.size >= 3
      ? [...scaleLabels.values()].sort((a, b) => a.px - b.px)
      : TYPE_SCALE_LABELS.filter((s) => ["sm", "base", "lg", "2xl", "4xl"].includes(s.label));

  return { family, weights: weightList, scale };
}

// ─────────────────────────── Radius / Shadow / Spacing ───────────────────────────

function extractRadius(decls: Declaration[]): number[] {
  const counts = new Map<number, number>();
  for (const { prop, value } of decls) {
    if (!prop.startsWith("border") || !prop.includes("radius")) continue;
    if (/\b(9999px|50%|100%)\b/.test(value)) {
      counts.set(9999, (counts.get(9999) ?? 0) + 1);
    }
    LENGTH_RE.lastIndex = 0;
    let m: RegExpExecArray | null;
    let max = -1;
    while ((m = LENGTH_RE.exec(value)) !== null) {
      max = Math.max(max, Math.round(toPx(m[1], m[2])));
    }
    if (max >= 0 && max <= 64) counts.set(max, (counts.get(max) ?? 0) + 1);
  }
  if (counts.size === 0) return [4, 8, 12];
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([px]) => px)
    .sort((a, b) => a - b);
}

function shadowMagnitude(value: string): number {
  LENGTH_RE.lastIndex = 0;
  let sum = 0;
  let m: RegExpExecArray | null;
  while ((m = LENGTH_RE.exec(value)) !== null) sum += Math.abs(toPx(m[1], m[2]));
  return sum;
}

function extractShadows(decls: Declaration[]): ShadowSample[] {
  const counts = new Map<string, number>();
  for (const { prop, value } of decls) {
    if (prop !== "box-shadow") continue;
    const clean = value.replace(/\s+/g, " ").trim();
    if (!clean || clean === "none" || clean.startsWith("inset none")) continue;
    // Mantém só a primeira camada para exibição e limita o tamanho.
    const first = clean.split(/,(?![^(]*\))/)[0].slice(0, 80);
    // Descarta sombras que são apenas referências a variáveis CSS (ex:
    // var(--shadow-lg)) — elas não renderizam como preview isolado.
    if (first.includes("var(")) continue;
    counts.set(first, (counts.get(first) ?? 0) + 1);
  }
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  if (ranked.length === 0) return [];
  const labels = ["sm", "md", "lg", "xl"];
  return ranked
    .map(([value]) => value)
    .sort((a, b) => shadowMagnitude(a) - shadowMagnitude(b))
    .map((value, i) => ({ label: labels[i] ?? `s${i}`, value }));
}

function extractSpacing(decls: Declaration[]): number[] {
  const counts = new Map<number, number>();
  for (const { prop, value } of decls) {
    if (!/^(padding|margin|gap|row-gap|column-gap)/.test(prop)) continue;
    LENGTH_RE.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = LENGTH_RE.exec(value)) !== null) {
      const px = Math.round(toPx(m[1], m[2]));
      if (px > 0 && px <= 96) counts.set(px, (counts.get(px) ?? 0) + 1);
    }
  }
  const detected = SPACING_SCALE.filter((step) => {
    let support = 0;
    for (const [px, c] of counts) if (Math.abs(px - step) <= 1) support += c;
    return support > 0;
  });
  return detected.length >= 3 ? detected : [8, 16, 24, 32];
}

// ─────────────────────────────── Google Fonts ───────────────────────────────

export interface GoogleFontHint {
  family: string;
  weights: number[];
}

/** Extrai família + pesos de URLs de Google Fonts (ex: css2?family=Inter:wght@400;700). */
export function parseGoogleFonts(hrefs: string[]): GoogleFontHint[] {
  const hints: GoogleFontHint[] = [];
  for (const href of hrefs) {
    if (!/fonts\.googleapis\.com/.test(href)) continue;
    const families = href.match(/family=([^&]+)/g) ?? [];
    for (const fam of families) {
      const decoded = decodeURIComponent(fam.replace(/^family=/, "").replace(/\+/g, " "));
      const [name, spec] = decoded.split(":");
      const weights = (spec?.match(/\d{3}/g) ?? []).map(Number).filter((w) => w >= 100 && w <= 900);
      hints.push({ family: name.trim(), weights });
    }
  }
  return hints;
}

// ─────────────────────────────── Orquestração CSS ───────────────────────────────

export interface CssExtract {
  colors: ColorPalette;
  typography: Typography;
  radius: number[];
  shadows: ShadowSample[];
  spacing: number[];
  usesTailwind: boolean;
}

/** Roda todos os extratores de CSS sobre o CSS combinado (externo + inline + style=""). */
export function extractFromCss(css: string, googleFonts: GoogleFontHint[]): CssExtract {
  const decls = readDeclarations(css);
  return {
    colors: extractColors(decls),
    typography: extractTypography(css, decls, googleFonts),
    radius: extractRadius(decls),
    shadows: extractShadows(decls),
    spacing: extractSpacing(decls),
    usesTailwind: /--tw-[a-z-]+\s*:/.test(css) || /\\?\bring-offset-shadow\b/.test(css),
  };
}
