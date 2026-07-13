import { cn } from "@/lib/utils";
import type { ColorPalette, SiteInfo } from "@/types/report";

interface SiteMockupFrameProps {
  site: SiteInfo;
  colors: ColorPalette;
  width: number;
  height: number;
  className?: string;
}

export function SiteMockupFrame({ site, colors, width, height, className }: SiteMockupFrameProps) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-border", className)}>
      <div className="flex items-center gap-1.5 border-b border-border bg-white/[0.03] px-3.5 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        <span className="ml-2 truncate rounded-full bg-white/5 px-2.5 py-0.5 text-[10px] text-muted-foreground">
          {site.domain}
        </span>
      </div>

      <div
        style={{
          aspectRatio: `${width} / ${height}`,
          backgroundColor: colors.background,
        }}
      >
        <div className="flex h-full flex-col gap-3 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded-sm"
                style={{ backgroundColor: colors.primary }}
              />
              <span
                className="h-2 w-10 rounded-full"
                style={{ backgroundColor: colors.text, opacity: 0.5 }}
              />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-6 rounded-full" style={{ backgroundColor: colors.text, opacity: 0.3 }} />
              <span className="h-2 w-6 rounded-full" style={{ backgroundColor: colors.text, opacity: 0.3 }} />
              <span
                className="h-4 w-10 rounded-md"
                style={{ backgroundColor: colors.primary }}
              />
            </div>
          </div>

          <div
            className="flex flex-1 flex-col items-center justify-center gap-2 rounded-lg"
            style={{
              background: `linear-gradient(180deg, color-mix(in oklch, ${colors.primary}, transparent 85%), transparent)`,
            }}
          >
            <span
              className="h-2.5 w-2/3 rounded-full"
              style={{ backgroundColor: colors.text, opacity: 0.7 }}
            />
            <span
              className="h-2 w-1/2 rounded-full"
              style={{ backgroundColor: colors.text, opacity: 0.4 }}
            />
            <span
              className="mt-2 h-5 w-16 rounded-md"
              style={{ backgroundColor: colors.accent }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
