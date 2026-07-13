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
}
