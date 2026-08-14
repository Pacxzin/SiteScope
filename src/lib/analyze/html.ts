import * as cheerio from "cheerio";
import type { Metrics } from "@/types/report";
import { COMPONENT_CATALOG } from "@/lib/constants";
import type { BestPractices } from "@/types/report";
import { analyzeBestPractices } from "./score";

export interface ParsedHtml {
  /** Metadados do site. */
  name: string;
  domain: string;
  favicon: string;
  generator: string;
  score: number;
  /** Detalhamento por trás do score, para a seção de boas práticas. */
  bestPractices: BestPractices;
  /** Contagens reais do DOM. */
  metrics: Metrics;
  components: string[];
  structure: string[];
  /** CSS embutido (tags <style> + atributos style=""). */
  inlineCss: string;
  /** URLs absolutas de stylesheets externos, deduplicadas. */
  stylesheetHrefs: string[];
}

function deriveName(title: string, domain: string): string {
  const cleaned = title.split(/[|–—·•:-]/)[0]?.trim();
  if (cleaned && cleaned.length >= 2) return cleaned;
  const seg = domain.split(".")[0];
  return seg.charAt(0).toUpperCase() + seg.slice(1);
}

function detectComponents($: cheerio.CheerioAPI): string[] {
  const bodyText = $("body").text().toLowerCase();
  const has = (selector: string) => $(selector).length > 0;
  const countAtLeast = (selector: string, n: number) => $(selector).length >= n;

  const checks: Record<string, boolean> = {
    Navbar: has("nav") || has("header"),
    Hero: has("h1"),
    Cards: countAtLeast('[class*="card" i]', 3),
    Footer: has("footer"),
    FAQ: /\bfaq\b|frequently asked/.test(bodyText) || has("details"),
    Accordion: has("details") || has('[class*="accordion" i]'),
    Pricing: /pricing|\/mo\b|\/month|per month|plano/.test(bodyText) || has('[class*="pric" i]'),
    Forms: has("form") || countAtLeast("input", 2),
    Sidebar: has("aside") || has('[class*="sidebar" i]'),
    Tables: has("table"),
    Buttons: has("button") || has('[role="button"]'),
    Modal: has("dialog") || has('[role="dialog"]') || has('[class*="modal" i]'),
    Carousel: has('[class*="carousel" i], [class*="slider" i], [class*="swiper" i]'),
  };

  return COMPONENT_CATALOG.filter((name) => checks[name]);
}

function detectStructure($: cheerio.CheerioAPI): string[] {
  const sequence: string[] = [];
  const push = (name: string) => {
    if (!sequence.includes(name)) sequence.push(name);
  };

  if ($("header").length || $("nav").length) push("Header");
  if ($("h1").length) push("Hero");

  // Percorre os títulos de seção na ordem do DOM e classifica por palavra-chave.
  $("h2, h3").each((_, el) => {
    const t = $(el).text().toLowerCase();
    if (/feature|recurso|what|como funciona/.test(t)) push("Features");
    else if (/pricing|plano|price/.test(t)) push("Pricing");
    else if (/testimonial|customer|clientes|loved|review|depoimento/.test(t)) push("Testimonials");
    else if (/\bfaq\b|question|perguntas/.test(t)) push("FAQ");
    else if (/get started|sign up|comece|try |experimente/.test(t)) push("CTA");
  });

  if ($("footer").length) push("Footer");

  if (sequence.length >= 3) return sequence;
  return ["Header", "Hero", "Features", "Footer"].filter(
    (name) => sequence.includes(name) || name === "Features",
  );
}

export function parseHtml(html: string, finalUrl: string): ParsedHtml {
  const $ = cheerio.load(html);
  const { hostname } = new URL(finalUrl);
  const domain = hostname.replace(/^www\./, "");

  const title = $("title").first().text().trim() || $('meta[property="og:title"]').attr("content") || "";
  const name = deriveName(title, domain);
  const generator = $('meta[name="generator"]').attr("content")?.trim() ?? "";

  // Favicon: <link rel=icon> resolvido para URL absoluta, com fallback.
  const iconHref =
    $('link[rel~="icon"]').attr("href") ?? $('link[rel="shortcut icon"]').attr("href");
  let favicon = `https://www.google.com/s2/favicons?sz=64&domain=${domain}`;
  if (iconHref) {
    try {
      favicon = new URL(iconHref, finalUrl).toString();
    } catch {
      /* mantém o fallback */
    }
  }

  const metrics: Metrics = {
    links: $("a").length,
    buttons: $('button, [role="button"], input[type="button"], input[type="submit"], input[type="reset"]').length,
    inputs: $("input, textarea, select").length,
    scripts: $("script").length,
    svgs: $("svg").length,
    images: $("img").length,
  };

  // Boas práticas: sinais reais observados na página, com a evidência de cada um.
  const imagesWithAlt = $("img[alt]").length;
  const bestPractices = analyzeBestPractices(
    {
      https: new URL(finalUrl).protocol === "https:",
      hasTitle: title.length > 0,
      hasDescription: Boolean($('meta[name="description"]').attr("content")),
      hasViewport: Boolean($('meta[name="viewport"]').attr("content")),
      hasLang: Boolean($("html").attr("lang")),
      hasH1: $("h1").length > 0,
      hasFavicon: Boolean(iconHref),
      hasOpenGraph: Boolean($('meta[property="og:title"]').attr("content") || $('meta[property="og:image"]').attr("content")),
      imageAltRatio: metrics.images === 0 ? 1 : imagesWithAlt / metrics.images,
      leanScripts: metrics.scripts <= 40,
    },
    {
      hasLang: $("html").attr("lang") ? `lang="${$("html").attr("lang")}"` : undefined,
      hasH1: `${$("h1").length} elemento(s) <h1> na página`,
      imageAltRatio:
        metrics.images === 0
          ? "Nenhuma imagem na página"
          : `${imagesWithAlt} de ${metrics.images} imagens têm alt`,
      leanScripts: `${metrics.scripts} scripts carregados`,
    }
  );

  // CSS embutido: tags <style> + atributos style="".
  const styleTags = $("style")
    .map((_, el) => $(el).text())
    .get()
    .join("\n");
  const styleAttrs = $("[style]")
    .map((_, el) => $(el).attr("style"))
    .get()
    .filter(Boolean)
    .join(";\n");
  const inlineCss = `${styleTags}\n${styleAttrs}`;

  // Stylesheets externos (absolutos, deduplicados).
  const hrefs = new Set<string>();
  $('link[rel="stylesheet"][href], link[rel="preload"][as="style"][href]').each((_, el) => {
    const href = $(el).attr("href");
    if (!href) return;
    try {
      const abs = new URL(href, finalUrl);
      if (abs.protocol === "http:" || abs.protocol === "https:") hrefs.add(abs.toString());
    } catch {
      /* ignora hrefs malformados */
    }
  });

  return {
    name,
    domain,
    favicon,
    generator,
    score: bestPractices.score,
    bestPractices,
    metrics,
    components: detectComponents($),
    structure: detectStructure($),
    inlineCss,
    stylesheetHrefs: [...hrefs],
  };
}
