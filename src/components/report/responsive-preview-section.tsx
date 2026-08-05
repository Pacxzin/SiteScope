import { Section } from "@/components/ui/section";
import { ScreenshotImage } from "@/components/report/screenshot-image";
import type { ColorPalette, Screenshots, SiteInfo } from "@/types/report";

const DEVICES: { key: keyof Screenshots; label: string }[] = [
  { key: "desktop", label: "Desktop" },
  { key: "tablet", label: "Tablet" },
  { key: "mobile", label: "Mobile" },
];

export function ResponsivePreviewSection({
  site,
  colors,
  screenshots,
}: {
  site: SiteInfo;
  colors: ColorPalette;
  screenshots: Screenshots;
}) {
  return (
    <Section
      id="responsive-preview"
      index={8}
      title="Responsive Preview"
      description="Screenshots reais do site em desktop, tablet e mobile."
    >
      <div className="grid gap-8 sm:grid-cols-3">
        {DEVICES.map(({ key, label }) => {
          const frame = screenshots[key];
          return (
            <div key={key} className="flex flex-col gap-3">
              <span className="text-xs text-muted-foreground">{label}</span>
              <ScreenshotImage
                src={frame.src}
                site={site}
                colors={colors}
                width={frame.width}
                height={frame.height}
              />
            </div>
          );
        })}
      </div>
    </Section>
  );
}
