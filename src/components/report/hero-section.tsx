import type { SiteReport } from "@/types/report";
import { ScreenshotImage } from "@/components/report/screenshot-image";
import { ScoreRing } from "@/components/report/score-ring";

export function HeroSection({ report }: { report: SiteReport }) {
  const { site, colors, screenshots } = report;

  return (
    <div className="border-b border-border py-16 sm:py-24">
      <div className="mx-auto grid w-full max-w-5xl gap-12 px-6 lg:grid-cols-[1.05fr_1fr] lg:items-center">
        <div className="flex flex-col gap-7">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={site.favicon}
              alt=""
              width={40}
              height={40}
              className="h-10 w-10 rounded-xl ring-1 ring-border"
            />
            <div className="flex flex-col gap-0.5">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {site.name}
              </h1>
              <p className="text-sm text-muted-foreground">{site.domain}</p>
            </div>
          </div>

          <div className="flex items-start gap-8">
            <div className="flex flex-col gap-2">
              <span className="text-xs tracking-wide text-muted-foreground uppercase">
                Boas práticas
              </span>
              <ScoreRing score={site.score} />
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-xs tracking-wide text-muted-foreground uppercase">
                Framework principal
              </span>
              <span className="w-fit rounded-full border border-border bg-white/[0.03] px-3 py-1 text-sm font-medium text-foreground">
                {site.framework}
              </span>
            </div>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Relatório visual gerado a partir da estrutura, design e stack detectados em{" "}
            <span className="text-foreground">{site.url}</span>.
          </p>
        </div>

        <ScreenshotImage
          src={screenshots.desktop.src}
          site={site}
          colors={colors}
          width={screenshots.desktop.width}
          height={screenshots.desktop.height}
          className="shadow-lifted rounded-2xl"
          eager
        />
      </div>
    </div>
  );
}
