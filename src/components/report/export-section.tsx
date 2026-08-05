"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  TOKEN_FORMATS,
  serializeTokens,
  type TokenFormat,
} from "@/lib/export-tokens";
import { tokenize, type HlLanguage, type TokenType } from "@/lib/highlight";
import type { SiteReport } from "@/types/report";

/** Formato → linguagem do highlighter. */
const HL_LANG: Record<TokenFormat, HlLanguage> = {
  css: "css",
  tailwind4: "css",
  tailwind3: "js",
  json: "json",
};

/** Cor de cada tipo de token (otimizado para o card escuro). */
const TOKEN_CLASS: Record<TokenType, string> = {
  comment: "text-muted-foreground/45 italic",
  string: "text-emerald-300/90",
  number: "text-amber-200/90",
  color: "text-rose-300",
  property: "text-sky-300/90",
  keyword: "text-violet-300/90",
  punctuation: "text-muted-foreground/70",
  plain: "text-foreground/80",
};

/**
 * Export dos design tokens detectados em quatro formatos (CSS vars, Tailwind
 * v4/v3, JSON W3C) com copiar/baixar. Serialização 100% no cliente a partir do
 * SiteReport. O PDF de documentação vive na DocumentationSection.
 */
export function ExportSection({ report }: { report: SiteReport }) {
  const [format, setFormat] = useState<TokenFormat>("css");
  const [copied, setCopied] = useState(false);

  const code = useMemo(() => serializeTokens(report, format), [report, format]);
  const tokens = useMemo(() => tokenize(code, HL_LANG[format]), [code, format]);
  const meta = TOKEN_FORMATS.find((f) => f.id === format)!;
  const filename = meta.filename(report.site.domain);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard indisponível — usuário ainda pode baixar o arquivo
    }
  }

  function handleDownload() {
    const blob = new Blob([code], { type: meta.mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <section id="export" className="border-t border-border py-16 sm:py-20">
      <div className="mx-auto w-full max-w-5xl px-6">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-2.5 text-center">
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Exporte o design system
          </h2>
          <p className="text-sm text-muted-foreground">
            Exporte os tokens detectados — cores, tipografia, spacing, radius e
            sombras — direto no formato do seu projeto.
          </p>
          <p className="text-xs text-muted-foreground/60">
            Tokens inferidos a partir do CSS renderizado; os nomes são uma sugestão.
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-3xl overflow-hidden rounded-2xl border border-border bg-white/[0.02] shadow-soft">
          {/* Barra: seletor de formato + ações */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-3 py-2.5">
            <div className="flex flex-wrap gap-1" role="tablist" aria-label="Formato de export">
              {TOKEN_FORMATS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={format === f.id}
                  onClick={() => setFormat(f.id)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                    format === f.id
                      ? "bg-white/[0.08] text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                className="text-muted-foreground"
              >
                {copied ? (
                  <Check data-icon="inline-start" />
                ) : (
                  <Copy data-icon="inline-start" />
                )}
                {copied ? "Copiado" : "Copiar"}
              </Button>
              <Button variant="secondary" size="sm" onClick={handleDownload}>
                <Download data-icon="inline-start" />
                Baixar
              </Button>
            </div>
          </div>

          {/* Código com highlight */}
          <div className="max-h-[440px] overflow-auto">
            <pre className="px-4 py-4 text-left text-[13px] leading-relaxed">
              <code className="font-mono whitespace-pre">
                {tokens.map((t, i) => (
                  <span key={i} className={TOKEN_CLASS[t.type]}>
                    {t.value}
                  </span>
                ))}
              </code>
            </pre>
          </div>

          <div className="flex items-center justify-between border-t border-border px-4 py-2">
            <span className="font-mono text-[11px] text-muted-foreground/70">
              {filename}
            </span>
            <span className="text-[11px] uppercase tracking-wide text-muted-foreground/50">
              {meta.language}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
