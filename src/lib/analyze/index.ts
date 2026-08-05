import type { SiteReport } from "@/types/report";
import { SCREENSHOT_FRAMES } from "@/lib/constants";
import { fetchSite, fetchStylesheets } from "./fetch";
import { parseHtml } from "./html";
import { extractFromCss, parseGoogleFonts } from "./css";
import { detectStack } from "./stack";
import { detectAiSlop } from "./ai-slop";

export { AnalyzeError } from "./errors";

/**
 * Analisa um site real: busca HTML + CSS, extrai design, estrutura e stack,
 * e monta o SiteReport que alimenta todo o relatório do frontend.
 *
 * Os screenshots continuam sendo mockups estilizados (SCREENSHOT_FRAMES),
 * mas agora desenhados com as cores reais extraídas do site.
 */
export async function analyzeSite(rawUrl: string): Promise<SiteReport> {
  const { html, finalUrl, headers } = await fetchSite(rawUrl);
  const parsed = parseHtml(html, finalUrl);

  // Busca stylesheets externos e combina com o CSS embutido.
  const externalCss = await fetchStylesheets(parsed.stylesheetHrefs);
  const combinedCss = `${externalCss}\n${parsed.inlineCss}`;
  const googleFonts = parseGoogleFonts(parsed.stylesheetHrefs);

  const css = extractFromCss(combinedCss, googleFonts);
  const { framework, stack } = detectStack(html, headers, parsed.generator, css.usesTailwind);

  const aiSlop = detectAiSlop({
    html,
    css: combinedCss,
    generator: parsed.generator,
    colors: css.colors,
    typography: css.typography,
    usesTailwind: css.usesTailwind,
  });

  return {
    site: {
      name: parsed.name,
      domain: parsed.domain,
      url: finalUrl,
      favicon: parsed.favicon,
      score: parsed.score,
      framework,
    },
    colors: css.colors,
    typography: css.typography,
    spacing: css.spacing,
    radius: css.radius,
    shadows: css.shadows,
    components: parsed.components,
    stack,
    screenshots: SCREENSHOT_FRAMES,
    metrics: parsed.metrics,
    structure: parsed.structure,
    aiSlop,
  };
}
