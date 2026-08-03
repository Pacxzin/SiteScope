"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SiteReport } from "@/types/report";

export function ExportDocButton({ report }: { report: SiteReport }) {
  const [loading, setLoading] = useState(false);

  async function handleExport() {
    setLoading(true);
    try {
      // Import dinâmico: o jsPDF só carrega quando o usuário exporta.
      const { exportReportPdf } = await import("@/lib/export-pdf");
      exportReportPdf(report);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="border-t border-border py-16">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-6 text-center">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          Leve esse relatório com você
        </h2>
        <p className="max-w-md text-sm text-muted-foreground">
          Exporte toda a estilização detectada — cores, tipografia, spacing, stack e
          métricas — em um documento PDF pronto para compartilhar.
        </p>
        <Button
          onClick={handleExport}
          disabled={loading}
          size="lg"
          className="mt-2 shadow-soft transition-shadow duration-200 hover:shadow-lifted"
        >
          {loading ? (
            <Loader2 data-icon="inline-start" className="animate-spin" />
          ) : (
            <Download data-icon="inline-start" />
          )}
          {loading ? "Gerando PDF…" : "Exportar documentação (PDF)"}
        </Button>
      </div>
    </section>
  );
}
