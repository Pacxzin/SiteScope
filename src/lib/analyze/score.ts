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

/** Peso de cada sinal (somam 1). */
const WEIGHTS: Record<keyof ScoreSignals, number> = {
  https: 0.14,
  hasTitle: 0.12,
  hasDescription: 0.12,
  hasViewport: 0.12,
  hasLang: 0.08,
  hasH1: 0.1,
  hasFavicon: 0.08,
  hasOpenGraph: 0.1,
  imageAltRatio: 0.08,
  leanScripts: 0.06,
};

/**
 * Score transparente de 50 a 99, derivado de sinais reais de boas práticas.
 * Não é inventado: cada ponto vem de algo observável no HTML da página.
 */
export function computeScore(signals: ScoreSignals): number {
  let ratio = 0;
  for (const key of Object.keys(WEIGHTS) as (keyof ScoreSignals)[]) {
    const value = signals[key];
    const normalized = typeof value === "number" ? value : value ? 1 : 0;
    ratio += WEIGHTS[key] * normalized;
  }
  return Math.round(50 + 49 * Math.min(1, Math.max(0, ratio)));
}
