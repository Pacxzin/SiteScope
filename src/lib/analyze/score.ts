import type { BestPracticeCheck, BestPractices } from "@/types/report";

export interface ScoreSignals {
  https: boolean;
  hasTitle: boolean;
  hasDescription: boolean;
  hasViewport: boolean;
  hasLang: boolean;
  hasH1: boolean;
  hasFavicon: boolean;
  hasOpenGraph: boolean;
  /** Proporção de <img> com atributo alt (0 a 1). 1 quando não há imagens. */
  imageAltRatio: number;
  /** true quando a página não está sobrecarregada de scripts. */
  leanScripts: boolean;
}

/** Evidência textual opcional por critério, montada por quem lê o HTML. */
export type ScoreDetails = Partial<Record<keyof ScoreSignals, string>>;

/**
 * Catálogo dos critérios avaliados. Os pesos são pontos diretos e somam 100 —
 * é o que permite mostrar ao usuário de onde veio cada ponto do score.
 */
const CHECKS: Record<keyof ScoreSignals, Omit<BestPracticeCheck, "passed" | "detail">> = {
  https: {
    label: "HTTPS",
    description: "A página é servida por conexão segura.",
    weight: 14,
  },
  hasTitle: {
    label: "Title",
    description: "Existe um <title> preenchido — é o texto da aba e do resultado de busca.",
    weight: 12,
  },
  hasDescription: {
    label: "Meta description",
    description: "Existe <meta name=\"description\">, o resumo exibido na busca.",
    weight: 12,
  },
  hasViewport: {
    label: "Viewport",
    description: "Existe <meta name=\"viewport\">. Sem ela o site não se adapta ao mobile.",
    weight: 12,
  },
  hasH1: {
    label: "Título H1",
    description: "Existe ao menos um <h1> declarando o assunto principal da página.",
    weight: 10,
  },
  hasOpenGraph: {
    label: "Open Graph",
    description: "Existe og:title ou og:image — o preview ao compartilhar o link.",
    weight: 10,
  },
  hasLang: {
    label: "Idioma declarado",
    description: "A tag <html> tem o atributo lang, usado por leitores de tela e tradutores.",
    weight: 8,
  },
  hasFavicon: {
    label: "Favicon",
    description: "A página declara um ícone próprio.",
    weight: 8,
  },
  imageAltRatio: {
    label: "Alt nas imagens",
    description: "Proporção de <img> com texto alternativo. Pontua parcialmente.",
    weight: 8,
  },
  leanScripts: {
    label: "Volume de scripts",
    description: "A página carrega até 40 scripts.",
    weight: 6,
  },
};

/**
 * Avalia os sinais e devolve o score junto da lista de critérios que o compõem.
 * O score é o percentual real dos pesos atendidos: falha em tudo dá 0, passa em
 * tudo dá 100. Sem piso nem teto artificiais — cada ponto é rastreável a um
 * critério observável no HTML.
 */
export function analyzeBestPractices(
  signals: ScoreSignals,
  details: ScoreDetails = {}
): BestPractices {
  const checks: BestPracticeCheck[] = (
    Object.keys(CHECKS) as (keyof ScoreSignals)[]
  ).map((key) => {
    const value = signals[key];
    const raw = typeof value === "number" ? value : value ? 1 : 0;
    return {
      ...CHECKS[key],
      passed: Math.min(1, Math.max(0, raw)),
      detail: details[key],
    };
  });

  const score = Math.round(
    checks.reduce((sum, check) => sum + check.weight * check.passed, 0)
  );

  return { score, checks };
}
