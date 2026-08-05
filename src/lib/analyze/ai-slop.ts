import type { AiSignal, AiSlopReport, ColorPalette, Typography } from "@/types/report";
import { parseColor, saturation, type Rgb } from "./color-utils";

/**
 * Detector de "AI slop" — baseado em EVIDÊNCIAS, não em mágica.
 *
 * Nada de IA aqui: são heurísticas determinísticas sobre sinais públicos
 * (builder, design system pré-pronto, paleta violeta, copy genérica…). Cada
 * sinal detectado vira uma linha transparente com seu peso. É opinativo e
 * divertido de propósito, mas honesto: mostra sempre o "por quê".
 */

export interface AiSlopInput {
  html: string;
  css: string;
  generator: string;
  colors: ColorPalette;
  typography: Typography;
  usesTailwind: boolean;
}

/** Matiz HSL (0–360) de uma cor RGB. */
function hue({ r, g, b }: Rgb): number {
  const rr = r / 255;
  const gg = g / 255;
  const bb = b / 255;
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const d = max - min;
  if (d === 0) return 0;
  let h = 0;
  if (max === rr) h = ((gg - bb) / d) % 6;
  else if (max === gg) h = (bb - rr) / d + 2;
  else h = (rr - gg) / d + 4;
  h *= 60;
  return h < 0 ? h + 360 : h;
}

/** Marcadores de AI builders no HTML (mais fortes). */
const AI_BUILDERS: { re: RegExp; name: string }[] = [
  { re: /v0\.dev/i, name: "v0.dev" },
  { re: /lovable\.(dev|app)/i, name: "Lovable" },
  { re: /bolt\.new/i, name: "Bolt.new" },
  { re: /builder\.io/i, name: "Builder.io" },
  { re: /durable\.co/i, name: "Durable" },
];

/** Builders/CMS de template (via meta generator). */
const BUILDERS: { re: RegExp; name: string }[] = [
  { re: /framer/i, name: "Framer" },
  { re: /webflow/i, name: "Webflow" },
  { re: /wix/i, name: "Wix" },
  { re: /squarespace/i, name: "Squarespace" },
  { re: /wordpress|elementor/i, name: "WordPress" },
  { re: /carrd/i, name: "Carrd" },
  { re: /shopify/i, name: "Shopify" },
  { re: /ghost/i, name: "Ghost" },
];

/** Propriedades CSS que denunciam shadcn/ui nos defaults. */
const SHADCN_VARS = [
  "--muted-foreground",
  "--popover",
  "--accent-foreground",
  "--ring",
  "--card-foreground",
  "--secondary-foreground",
  "--input",
];

/** Buzzwords de landing "de startup de IA". */
const BUZZWORDS = [
  "supercharge",
  "powered by ai",
  "in seconds",
  "the future of",
  "unleash",
  "effortless",
  "seamless",
  "game-chang",
  "revolutioniz",
  "cutting-edge",
  "next-generation",
  "10x your",
  "boost your",
  "transform your",
  "elevate your",
  "unlock the power",
  "harness the power",
];

const EMOJI_RE = /\p{Extended_Pictographic}/u;

/** Remove script/style e tags, devolvendo o texto visível em minúsculas. */
function visibleText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

/** Extrai o texto dos títulos h1–h3. */
function headingsText(html: string): string {
  const out: string[] = [];
  const re = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) out.push(m[1].replace(/<[^>]+>/g, " "));
  return out.join(" ");
}

function verdictFor(score: number): string {
  if (score <= 25) return "Provavelmente autoral";
  if (score <= 50) return "Alguns sinais de template";
  if (score <= 75) return "Cheira a template de IA";
  return "AI slop puro-sangue";
}

export function detectAiSlop(input: AiSlopInput): AiSlopReport {
  const { html, css, generator, colors, typography, usesTailwind } = input;
  const htmlLower = html.toLowerCase();
  const text = visibleText(html);
  const heads = headingsText(html);
  const signals: AiSignal[] = [];

  // ── Builder (mais forte): marcadores de AI builders ──
  const aiBuilder = AI_BUILDERS.find((b) => b.re.test(htmlLower));
  if (aiBuilder) {
    signals.push({
      label: "Feito com AI builder",
      detail: `Marcador de ${aiBuilder.name} encontrado no HTML`,
      weight: 28,
      category: "builder",
    });
  }

  // ── Builder/CMS de template via meta generator ──
  const builder = BUILDERS.find((b) => b.re.test(generator));
  if (builder && !aiBuilder) {
    signals.push({
      label: "Montado em builder",
      detail: `meta generator: ${builder.name}`,
      weight: 20,
      category: "builder",
    });
  }

  // ── shadcn/ui nos defaults ──
  const shadcnHits = SHADCN_VARS.filter((v) => css.includes(v)).length;
  const hasDataSlot = /data-slot=/.test(htmlLower);
  if (shadcnHits >= 3 || (hasDataSlot && usesTailwind)) {
    signals.push({
      label: "shadcn/ui com pouca customização",
      detail: "Design system pré-pronto detectado nos defaults",
      weight: 16,
      category: "design",
    });
  }

  // ── Paleta violeta/índigo (o "look" de startup de IA) ──
  const violet = ([colors.primary, colors.accent] as const)
    .map((hex) => parseColor(hex))
    .find((rgb): rgb is Rgb => {
      if (!rgb) return false;
      const h = hue(rgb);
      return h >= 235 && h <= 290 && saturation(rgb) > 0.35;
    });
  if (violet) {
    signals.push({
      label: "Paleta violeta/índigo",
      detail: "A cor-assinatura de todo template de IA",
      weight: 14,
      category: "design",
    });
  }

  // ── Copy genérica de marketing ──
  const buzz = [...new Set(BUZZWORDS.filter((w) => text.includes(w)))];
  if (buzz.length >= 2) {
    signals.push({
      label: "Copy de marketing genérica",
      detail: buzz.slice(0, 3).map((w) => `“${w}”`).join(", "),
      weight: 12,
      category: "content",
    });
  }

  // ── Texto com gradiente ──
  if (/-webkit-background-clip\s*:\s*text|background-clip\s*:\s*text/i.test(css)) {
    signals.push({
      label: "Texto com gradiente",
      detail: "background-clip: text — o clichê de heading de 2023",
      weight: 10,
      category: "design",
    });
  }

  // ── Emojis em títulos ──
  if (EMOJI_RE.test(heads)) {
    signals.push({
      label: "Emojis nos títulos",
      detail: "Headings decorados com emoji",
      weight: 10,
      category: "content",
    });
  }

  // ── Tipografia padrão de template ──
  const fam = typography.family.toLowerCase();
  if (fam.includes("inter") || fam.includes("geist")) {
    signals.push({
      label: `Tipografia ${typography.family}`,
      detail: "A fonte default de 9 em cada 10 templates",
      weight: 8,
      category: "design",
    });
  }

  // ── Muitos gradientes ──
  const gradientCount = (css.match(/gradient\(/gi) ?? []).length;
  if (gradientCount > 8) {
    signals.push({
      label: "Gradientes por toda parte",
      detail: `${gradientCount} gradientes no CSS`,
      weight: 6,
      category: "design",
    });
  }

  // ── Baixo cuidado com meta ──
  const hasDescription = /<meta[^>]+name=["']description["']/i.test(html);
  const hasOg = /property=["']og:/i.test(html);
  if (!hasDescription && !hasOg) {
    signals.push({
      label: "Sem meta description nem OG",
      detail: "Zero cuidado com SEO/compartilhamento",
      weight: 6,
      category: "meta",
    });
  }

  signals.sort((a, b) => b.weight - a.weight);
  const score = Math.min(100, signals.reduce((sum, s) => sum + s.weight, 0));

  return { score, verdict: verdictFor(score), signals };
}
