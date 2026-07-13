import type { ColorPalette, ShadowSample } from "@/types/report";

export const SPACING_SCALE = [4, 8, 16, 24, 32, 48, 64] as const;

export const RADIUS_POOL = [0, 2, 4, 6, 8, 12, 16, 24, 9999] as const;

export const SHADOW_PRESETS: ShadowSample[] = [
  { label: "sm", value: "0 1px 2px rgba(0,0,0,0.08)" },
  { label: "md", value: "0 4px 12px rgba(0,0,0,0.14)" },
  { label: "lg", value: "0 12px 32px rgba(0,0,0,0.20)" },
  { label: "xl", value: "0 24px 64px rgba(0,0,0,0.28)" },
];

export const COLOR_PALETTES: ColorPalette[] = [
  { primary: "#635BFF", secondary: "#0A2540", background: "#0A0A0F", text: "#F5F5F7", accent: "#00D4FF" },
  { primary: "#5E6AD2", secondary: "#8A8F98", background: "#0D0E11", text: "#F7F8F8", accent: "#7C7CFF" },
  { primary: "#000000", secondary: "#666666", background: "#FFFFFF", text: "#111111", accent: "#0070F3" },
  { primary: "#FF4F00", secondary: "#1A1A1A", background: "#0B0B0C", text: "#FAFAFA", accent: "#FFB199" },
  { primary: "#22C55E", secondary: "#111827", background: "#020617", text: "#E5E7EB", accent: "#4ADE80" },
  { primary: "#EF4444", secondary: "#27272A", background: "#09090B", text: "#FAFAFA", accent: "#F87171" },
  { primary: "#6366F1", secondary: "#312E81", background: "#0F0F1A", text: "#EEF2FF", accent: "#A5B4FC" },
  { primary: "#F59E0B", secondary: "#78350F", background: "#0C0A09", text: "#FEF3C7", accent: "#FBBF24" },
  { primary: "#EC4899", secondary: "#4A044E", background: "#0A0A0F", text: "#FCE7F3", accent: "#F472B6" },
  { primary: "#14B8A6", secondary: "#134E4A", background: "#031412", text: "#CCFBF1", accent: "#2DD4BF" },
];

export const FONT_FAMILIES = [
  "Inter",
  "Geist",
  "SF Pro Display",
  "Helvetica Neue",
  "Söhne",
  "General Sans",
  "Manrope",
  "Space Grotesk",
  "IBM Plex Sans",
  "Roboto",
];

export const FONT_WEIGHT_POOL = [300, 400, 500, 600, 700, 800];

export const TYPE_SCALE_LABELS: { label: string; px: number }[] = [
  { label: "xs", px: 12 },
  { label: "sm", px: 14 },
  { label: "base", px: 16 },
  { label: "lg", px: 18 },
  { label: "xl", px: 20 },
  { label: "2xl", px: 24 },
  { label: "3xl", px: 30 },
  { label: "4xl", px: 36 },
  { label: "5xl", px: 48 },
];

export const FRAMEWORKS = [
  "Next.js",
  "React (Vite)",
  "Nuxt",
  "SvelteKit",
  "Astro",
  "Remix",
  "Webflow",
];

export const STACK_POOL = [
  "React",
  "Next.js",
  "Tailwind CSS",
  "Cloudflare",
  "Vercel",
  "Google Analytics",
  "Framer Motion",
];

export const COMPONENT_CATALOG = [
  "Navbar",
  "Hero",
  "Cards",
  "Footer",
  "FAQ",
  "Accordion",
  "Pricing",
  "Forms",
  "Sidebar",
  "Tables",
  "Buttons",
  "Modal",
  "Carousel",
];

export const STRUCTURE_VARIANTS: string[][] = [
  ["Header", "Hero", "Features", "Testimonials", "FAQ", "Footer"],
  ["Header", "Hero", "Features", "Pricing", "FAQ", "Footer"],
  ["Header", "Hero", "Cards", "Testimonials", "Footer"],
  ["Header", "Hero", "Features", "CTA", "Footer"],
  ["Header", "Hero", "Pricing", "Testimonials", "FAQ", "Footer"],
];

export const SCREENSHOT_FRAMES = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 834, height: 1194 },
  mobile: { width: 390, height: 844 },
};
