import type { SiteReport } from "@/types/report";

/**
 * Serialização do design system detectado em formatos que o dev cola no projeto.
 * Roda 100% no cliente a partir do SiteReport — sem backend.
 *
 * Importante (honestidade): os valores são *inferidos* do CSS renderizado e os
 * nomes semânticos (brand/accent/surface/text/muted) são uma heurística nossa,
 * não o design system autoral do site. Cada arquivo gerado carrega esse aviso.
 */

export type TokenFormat = "css" | "tailwind4" | "tailwind3" | "json";

export interface TokenFormatMeta {
  id: TokenFormat;
  label: string;
  /** Rótulo curto para a linguagem do bloco (exibição). */
  language: string;
  filename: (domain: string) => string;
  mime: string;
}

export const TOKEN_FORMATS: TokenFormatMeta[] = [
  {
    id: "css",
    label: "CSS Variables",
    language: "css",
    filename: (d) => `${d}-tokens.css`,
    mime: "text/css",
  },
  {
    id: "tailwind4",
    label: "Tailwind v4",
    language: "css",
    filename: (d) => `${d}-theme.css`,
    mime: "text/css",
  },
  {
    id: "tailwind3",
    label: "Tailwind v3",
    language: "javascript",
    filename: () => `tailwind.config.js`,
    mime: "text/javascript",
  },
  {
    id: "json",
    label: "JSON (W3C)",
    language: "json",
    filename: (d) => `${d}-tokens.json`,
    mime: "application/json",
  },
];

// ── Modelo normalizado ────────────────────────────────────────────────────────

interface NamedColor {
  name: string;
  value: string;
  source: string;
}
interface NamedValue {
  name: string;
  value: string;
}
interface NamedSize {
  name: string;
  px: number;
}

interface NormalizedTokens {
  colors: NamedColor[];
  fontFamilyName: string;
  fontStack: string;
  weights: { name: string; value: number }[];
  fontSizes: NamedSize[];
  spacing: number[];
  radii: NamedSize[];
  shadows: NamedValue[];
}

const WEIGHT_NAMES: Record<number, string> = {
  100: "thin",
  200: "extralight",
  300: "light",
  400: "regular",
  500: "medium",
  600: "semibold",
  700: "bold",
  800: "extrabold",
  900: "black",
};

const RADIUS_SCALE = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"];

function slugify(label: string): string {
  return (
    label
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "token"
  );
}

function normalizeHex(value: string): string {
  const v = value.trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(v) ? v.toLowerCase() : v;
}

const GENERIC_FAMILIES = new Set([
  "sans-serif",
  "serif",
  "monospace",
  "system-ui",
  "ui-sans-serif",
  "ui-serif",
  "ui-monospace",
  "cursive",
  "fantasy",
]);

/** Monta um font stack a partir da família detectada, com fallback genérico.
 * Nomes customizados são citados (mais seguro no CSS e consistente). */
function toFontStack(family: string): string {
  const fam = family.trim();
  if (!fam) return "system-ui, sans-serif";
  if (fam.includes(",")) return fam; // já é um stack
  const token = GENERIC_FAMILIES.has(fam.toLowerCase()) ? fam : `"${fam}"`;
  return `${token}, sans-serif`;
}

/** Nomeia os raios detectados em escala (sm/md/lg…) tratando 9999 como "full". */
function nameRadii(values: number[]): NamedSize[] {
  const uniq = [...new Set(values)].sort((a, b) => a - b);
  const finite = uniq.filter((v) => v < 9999);
  const named = finite.map((px, i) => ({ name: RADIUS_SCALE[i] ?? `r${i + 1}`, px }));
  if (uniq.some((v) => v >= 9999)) named.push({ name: "full", px: 9999 });
  return named;
}

/** Garante nomes únicos preservando a ordem (colisões ganham sufixo). */
function dedupe<T extends { name: string }>(items: T[]): T[] {
  const seen = new Map<string, number>();
  return items.map((item) => {
    const count = seen.get(item.name) ?? 0;
    seen.set(item.name, count + 1);
    return count === 0 ? item : { ...item, name: `${item.name}-${count + 1}` };
  });
}

function normalize(report: SiteReport): NormalizedTokens {
  const { colors, typography, spacing, radius, shadows } = report;

  return {
    colors: [
      { name: "brand", value: normalizeHex(colors.primary), source: "primary" },
      { name: "accent", value: normalizeHex(colors.accent), source: "accent" },
      { name: "muted", value: normalizeHex(colors.secondary), source: "secondary" },
      { name: "surface", value: normalizeHex(colors.background), source: "background" },
      { name: "text", value: normalizeHex(colors.text), source: "text" },
    ],
    fontFamilyName: typography.family,
    fontStack: toFontStack(typography.family),
    weights: typography.weights
      .slice()
      .sort((a, b) => a - b)
      .map((w) => ({ name: WEIGHT_NAMES[w] ?? `w${w}`, value: w })),
    fontSizes: dedupe(
      typography.scale.map((step) => ({ name: slugify(step.label), px: step.px })),
    ),
    spacing: [...new Set(spacing)].sort((a, b) => a - b),
    radii: nameRadii(radius),
    shadows: dedupe(shadows.map((s) => ({ name: slugify(s.label), value: s.value }))),
  };
}

// ── Cabeçalho honesto ─────────────────────────────────────────────────────────

function bannerLines(domain: string): string[] {
  const date = new Date().toISOString().slice(0, 10);
  return [
    `Design tokens · ${domain}`,
    `Extraído por SiteScope em ${date}.`,
    `Valores inferidos do CSS renderizado — os nomes são uma sugestão, não o design system autoral.`,
  ];
}

function cssBanner(domain: string): string {
  const lines = bannerLines(domain).map((l) => `   ${l}`);
  return ["/* " + "-".repeat(60), ...lines, "   " + "-".repeat(60) + " */"].join("\n");
}

// ── Printers ──────────────────────────────────────────────────────────────────

function radiusValue(px: number): string {
  return px >= 9999 ? "9999px" : `${px}px`;
}

function printCss(t: NormalizedTokens, domain: string): string {
  const lines: string[] = [cssBanner(domain), "", ":root {"];

  lines.push("  /* Colors */");
  for (const c of t.colors) lines.push(`  --color-${c.name}: ${c.value}; /* ${c.source} */`);

  lines.push("", "  /* Typography */");
  lines.push(`  --font-sans: ${t.fontStack};`);
  for (const w of t.weights) lines.push(`  --font-weight-${w.name}: ${w.value};`);

  if (t.fontSizes.length) {
    lines.push("", "  /* Font sizes */");
    for (const s of t.fontSizes) lines.push(`  --text-${s.name}: ${s.px}px;`);
  }

  if (t.spacing.length) {
    lines.push("", "  /* Spacing */");
    for (const px of t.spacing) lines.push(`  --space-${px}: ${px}px;`);
  }

  if (t.radii.length) {
    lines.push("", "  /* Radius */");
    for (const r of t.radii) lines.push(`  --radius-${r.name}: ${radiusValue(r.px)};`);
  }

  if (t.shadows.length) {
    lines.push("", "  /* Shadows */");
    for (const s of t.shadows) lines.push(`  --shadow-${s.name}: ${s.value};`);
  }

  lines.push("}", "");
  return lines.join("\n");
}

function printTailwind4(t: NormalizedTokens, domain: string): string {
  const lines: string[] = [cssBanner(domain), "", '@import "tailwindcss";', "", "@theme {"];

  lines.push("  /* Colors */");
  for (const c of t.colors) lines.push(`  --color-${c.name}: ${c.value};`);

  lines.push("", "  /* Typography */");
  lines.push(`  --font-sans: ${t.fontStack};`);
  for (const w of t.weights) lines.push(`  --font-weight-${w.name}: ${w.value};`);

  if (t.fontSizes.length) {
    lines.push("", "  /* Font sizes → text-* */");
    for (const s of t.fontSizes) lines.push(`  --text-${s.name}: ${s.px}px;`);
  }

  if (t.spacing.length) {
    lines.push("", "  /* Spacing → p-*, m-*, gap-* … */");
    for (const px of t.spacing) lines.push(`  --spacing-${px}: ${px}px;`);
  }

  if (t.radii.length) {
    lines.push("", "  /* Radius → rounded-* */");
    for (const r of t.radii) lines.push(`  --radius-${r.name}: ${radiusValue(r.px)};`);
  }

  if (t.shadows.length) {
    lines.push("", "  /* Shadows → shadow-* */");
    for (const s of t.shadows) lines.push(`  --shadow-${s.name}: ${s.value};`);
  }

  lines.push("}", "");
  return lines.join("\n");
}

function jsKey(name: string): string {
  return /^[a-z_$][a-z0-9_$]*$/i.test(name) ? name : `"${name}"`;
}

function printTailwind3(t: NormalizedTokens, domain: string): string {
  const ind = "        ";
  const block = (entries: string[]) => entries.join("\n");

  const colors = t.colors.map((c) => `${ind}${jsKey(c.name)}: "${c.value}",`);
  const weights = t.weights.map((w) => `${ind}${jsKey(w.name)}: "${w.value}",`);
  const sizes = t.fontSizes.map((s) => `${ind}${jsKey(s.name)}: "${s.px}px",`);
  const spacing = t.spacing.map((px) => `${ind}"${px}": "${px}px",`);
  const radii = t.radii.map((r) => `${ind}${jsKey(r.name)}: "${radiusValue(r.px)}",`);
  const shadows = t.shadows.map((s) => `${ind}${jsKey(s.name)}: "${s.value}",`);

  const parts: string[] = [
    cssBanner(domain).replace(/^\/\*/, "/*").replace(/\*\/$/, "*/"),
    "",
    "/** @type {import('tailwindcss').Config} */",
    "export default {",
    "  theme: {",
    "    extend: {",
    `      colors: {\n${block(colors)}\n      },`,
    `      fontFamily: {\n${ind}sans: [${t.fontStack
      .split(",")
      .map((p) => `"${p.trim().replace(/^"|"$/g, "")}"`)
      .join(", ")}],\n      },`,
    `      fontWeight: {\n${block(weights)}\n      },`,
  ];

  if (sizes.length) parts.push(`      fontSize: {\n${block(sizes)}\n      },`);
  if (spacing.length) parts.push(`      spacing: {\n${block(spacing)}\n      },`);
  if (radii.length) parts.push(`      borderRadius: {\n${block(radii)}\n      },`);
  if (shadows.length) parts.push(`      boxShadow: {\n${block(shadows)}\n      },`);

  parts.push("    },", "  },", "};", "");
  return parts.join("\n");
}

function printJson(t: NormalizedTokens, domain: string): string {
  const color: Record<string, unknown> = {};
  for (const c of t.colors) color[c.name] = { $type: "color", $value: c.value };

  const font: Record<string, unknown> = {
    sans: {
      $type: "fontFamily",
      $value: t.fontStack.split(",").map((p) => p.trim().replace(/^"|"$/g, "")),
    },
  };

  const fontWeight: Record<string, unknown> = {};
  for (const w of t.weights) fontWeight[w.name] = { $type: "fontWeight", $value: w.value };

  const fontSize: Record<string, unknown> = {};
  for (const s of t.fontSizes) fontSize[s.name] = { $type: "dimension", $value: `${s.px}px` };

  const spacing: Record<string, unknown> = {};
  for (const px of t.spacing) spacing[String(px)] = { $type: "dimension", $value: `${px}px` };

  const radius: Record<string, unknown> = {};
  for (const r of t.radii) radius[r.name] = { $type: "dimension", $value: radiusValue(r.px) };

  const shadow: Record<string, unknown> = {};
  for (const s of t.shadows) shadow[s.name] = { $type: "shadow", $value: s.value };

  const doc: Record<string, unknown> = {
    $description: bannerLines(domain).join(" "),
    color,
    font,
    fontWeight,
    fontSize,
  };
  if (t.spacing.length) doc.spacing = spacing;
  if (t.radii.length) doc.radius = radius;
  if (t.shadows.length) doc.shadow = shadow;

  return JSON.stringify(doc, null, 2) + "\n";
}

// ── API pública ───────────────────────────────────────────────────────────────

/** Serializa o SiteReport no formato pedido, pronto para copiar/baixar. */
export function serializeTokens(report: SiteReport, format: TokenFormat): string {
  const t = normalize(report);
  const domain = report.site.domain;
  switch (format) {
    case "css":
      return printCss(t, domain);
    case "tailwind4":
      return printTailwind4(t, domain);
    case "tailwind3":
      return printTailwind3(t, domain);
    case "json":
      return printJson(t, domain);
  }
}
