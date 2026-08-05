"use client";

import { useState, type ReactNode } from "react";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import type { SiteReport } from "@/types/report";

/**
 * Seção da documentação em PDF: mostra prévias de exemplo das páginas do
 * documento (montadas com os dados reais do report) e o botão para baixá-lo.
 * O jsPDF só carrega no clique (import dinâmico).
 */
export function DocumentationSection({ report }: { report: SiteReport }) {
  const [loading, setLoading] = useState(false);

  async function handlePdf() {
    setLoading(true);
    try {
      const { exportReportPdf } = await import("@/lib/export-pdf");
      exportReportPdf(report);
    } finally {
      setLoading(false);
    }
  }

  const palette: { label: string; hex: string }[] = [
    { label: "Primary", hex: report.colors.primary },
    { label: "Secondary", hex: report.colors.secondary },
    { label: "Background", hex: report.colors.background },
    { label: "Text", hex: report.colors.text },
    { label: "Accent", hex: report.colors.accent },
  ];

  return (
    <section id="documentation" className="border-t border-border py-16 sm:py-20">
      <div className="mx-auto w-full max-w-5xl px-6">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-2.5 text-center">
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Documentação de design, pronta pra compartilhar
          </h2>
          <p className="text-sm text-muted-foreground">
            Um PDF completo com tudo que o SiteScope detectou — identidade, cores,
            tipografia, spacing, stack, componentes e métricas.
          </p>
        </div>

        {/* Prévias das páginas: carrossel deslizável no mobile, grid no desktop. */}
        <div className="mx-auto mt-10 flex max-w-3xl snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [-ms-overflow-style:none] [scrollbar-width:none] sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0 [&::-webkit-scrollbar]:hidden">
          <DocPage label="Capa">
            <div className="flex h-full flex-col justify-center gap-1">
              <span className="text-sm font-bold leading-tight text-zinc-900">
                {report.site.name}
              </span>
              <span className="text-[10px] text-zinc-500">{report.site.domain}</span>
              <div className="mt-2 flex items-center gap-1.5 text-[9px] text-zinc-500">
                <span className="rounded-full bg-zinc-900 px-1.5 py-0.5 font-semibold text-white">
                  {report.site.score}/100
                </span>
                <span className="truncate">{report.site.framework}</span>
              </div>
            </div>
          </DocPage>

          <DocPage label="Cores">
            <div className="flex flex-col gap-1.5">
              {palette.map((c) => (
                <div key={c.label} className="flex items-center gap-2">
                  <span
                    className="h-4 w-4 shrink-0 rounded ring-1 ring-black/10"
                    style={{ background: c.hex }}
                  />
                  <span className="text-[9px] text-zinc-600">{c.label}</span>
                  <span className="ml-auto font-mono text-[8px] uppercase text-zinc-400">
                    {c.hex}
                  </span>
                </div>
              ))}
            </div>
          </DocPage>

          <DocPage label="Tipografia">
            <div className="flex h-full flex-col gap-1.5">
              <span
                className="text-2xl font-bold leading-none text-zinc-900"
                style={{ fontFamily: `"${report.typography.family}", sans-serif` }}
              >
                Ag
              </span>
              <span className="text-[10px] font-medium text-zinc-700">
                {report.typography.family}
              </span>
              <div className="flex flex-wrap gap-1">
                {report.typography.weights.map((w) => (
                  <span
                    key={w}
                    className="rounded bg-zinc-100 px-1 py-0.5 text-[7px] text-zinc-500"
                  >
                    {w}
                  </span>
                ))}
              </div>
              <div className="mt-auto space-y-0.5">
                {report.typography.scale.slice(0, 3).map((s) => (
                  <div
                    key={s.label}
                    className="flex items-baseline justify-between text-zinc-500"
                  >
                    <span className="text-[8px]">{s.label}</span>
                    <span className="font-mono text-[7px]">{s.px}px</span>
                  </div>
                ))}
              </div>
            </div>
          </DocPage>
        </div>

        <div className="mt-8 flex items-center justify-center">
          <Button
            onClick={handlePdf}
            disabled={loading}
            size="lg"
            className="shadow-soft transition-shadow duration-200 hover:shadow-lifted"
          >
            {loading ? (
              <Loader2 data-icon="inline-start" className="animate-spin" />
            ) : (
              <Download data-icon="inline-start" />
            )}
            {loading ? "Gerando PDF…" : "Leve com você"}
          </Button>
        </div>
      </div>
    </section>
  );
}

/** Uma "página" de papel do documento, com cabeçalho SiteScope + rótulo. */
function DocPage({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex aspect-[3/4] w-[70%] max-w-[240px] shrink-0 snap-center flex-col gap-3 overflow-hidden rounded-xl border border-black/10 bg-white p-4 shadow-lifted transition-transform duration-200 ease-out hover:-translate-y-1 sm:w-auto sm:max-w-none sm:shrink">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Logo size={13} className="text-zinc-900" />
          <span className="text-[9px] font-semibold tracking-wide text-zinc-500">
            SiteScope
          </span>
        </div>
        <span className="text-[8px] font-medium uppercase tracking-wider text-zinc-400">
          {label}
        </span>
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}
