export interface SiteInfo {
  name: string;
  domain: string;
  url: string;
  favicon: string;
  score: number;
  framework: string;
}

export interface ColorPalette {
  primary: string;
  secondary: string;
  background: string;
  text: string;
  accent: string;
}

export interface TypographyScaleStep {
  label: string;
  px: number;
}

export interface Typography {
  family: string;
  weights: number[];
  scale: TypographyScaleStep[];
}

export interface ShadowSample {
  label: string;
  value: string;
}

export interface ScreenshotFrame {
  width: number;
  height: number;
  /** URL do screenshot real (rota /api/screenshot). Ausente = usa mockup. */
  src?: string;
}

export interface Screenshots {
  desktop: ScreenshotFrame;
  tablet: ScreenshotFrame;
  mobile: ScreenshotFrame;
}

export interface Metrics {
  links: number;
  buttons: number;
  inputs: number;
  scripts: number;
  svgs: number;
  images: number;
}

export type AiSignalCategory = "builder" | "design" | "content" | "meta";

export interface AiSignal {
  /** Rótulo curto do sinal detectado. */
  label: string;
  /** Evidência concreta (o "por quê"). */
  detail?: string;
  /** Quanto esse sinal contribui para o score. */
  weight: number;
  category: AiSignalCategory;
}

export interface AiSlopReport {
  /** 0–100: quanto maior, mais cara de template/IA genérico. */
  score: number;
  /** Banda textual do veredito (com pitada de humor). */
  verdict: string;
  /** Sinais detectados, ordenados por peso. */
  signals: AiSignal[];
}

export interface SiteReport {
  site: SiteInfo;
  colors: ColorPalette;
  typography: Typography;
  spacing: number[];
  radius: number[];
  shadows: ShadowSample[];
  components: string[];
  stack: string[];
  screenshots: Screenshots;
  metrics: Metrics;
  structure: string[];
  /** Detector de "AI slop" — ausente em relatórios legados (mock). */
  aiSlop?: AiSlopReport;
}
