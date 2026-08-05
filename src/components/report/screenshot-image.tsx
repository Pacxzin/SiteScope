"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { SiteMockupFrame } from "@/components/report/site-mockup-frame";
import type { ColorPalette, SiteInfo } from "@/types/report";

interface ScreenshotImageProps {
  src?: string;
  site: SiteInfo;
  colors: ColorPalette;
  width: number;
  height: number;
  className?: string;
  /** Carrega imediatamente (para o print principal, above-the-fold). */
  eager?: boolean;
}

/**
 * Screenshot real do site dentro de uma moldura de browser, com skeleton
 * enquanto carrega. Se não houver `src` ou a captura falhar, cai no mockup
 * estilizado — o relatório nunca quebra por causa de um print indisponível.
 */
export function ScreenshotImage({
  src,
  site,
  colors,
  width,
  height,
  className,
  eager = false,
}: ScreenshotImageProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    src ? "loading" : "error",
  );

  if (!src || status === "error") {
    return (
      <SiteMockupFrame
        site={site}
        colors={colors}
        width={width}
        height={height}
        className={className}
      />
    );
  }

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
        className="relative"
        style={{ aspectRatio: `${width} / ${height}`, backgroundColor: colors.background }}
      >
        {status === "loading" ? (
          <div className="absolute inset-0 animate-pulse bg-white/[0.04]" />
        ) : null}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={`Screenshot de ${site.domain}`}
          className={cn(
            "h-full w-full object-cover object-top transition-opacity duration-300",
            status === "loaded" ? "opacity-100" : "opacity-0",
          )}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
          loading={eager ? "eager" : "lazy"}
        />
      </div>
    </div>
  );
}
