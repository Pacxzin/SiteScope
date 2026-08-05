"use client";

import { motion } from "framer-motion";
import { Boxes, Palette, Tag, Type } from "lucide-react";
import type { AiSignal, AiSignalCategory, AiSlopReport } from "@/types/report";

const CATEGORY_ICON: Record<AiSignalCategory, typeof Boxes> = {
  builder: Boxes,
  design: Palette,
  content: Type,
  meta: Tag,
};

/** Cor da banda conforme o score (verde → âmbar → laranja → rosa). */
function band(score: number): string {
  if (score <= 25) return "#34d399";
  if (score <= 50) return "#fbbf24";
  if (score <= 75) return "#fb923c";
  return "#fb7185";
}

/**
 * "AI Slop Meter" — o hook viral. Mostra um score explicável de quão
 * template/IA o site parece, sempre com a lista de evidências e o peso de cada
 * uma. Nome catchy por fora, transparência por dentro.
 */
export function AiSlopSection({ aiSlop }: { aiSlop: AiSlopReport }) {
  const { score, verdict, signals } = aiSlop;
  const color = band(score);

  return (
    <section
      id="ai-slop"
      className="scroll-mt-28 border-t border-border py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-5xl px-6">
        <div className="mb-8 flex flex-col gap-1.5">
          <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground/60">
            AI Slop Meter
          </span>
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Feito à mão ou template de IA?
          </h2>
          <p className="max-w-xl text-sm text-muted-foreground">
            Sinais públicos que denunciam sites gerados por IA ou montados em
            template — com o peso de cada evidência.
          </p>
        </div>

        <div className="grid gap-8 rounded-2xl border border-border bg-white/[0.02] p-6 shadow-soft sm:grid-cols-[13rem_1fr] sm:p-8">
          {/* Medidor */}
          <div className="flex flex-col items-center gap-2 sm:border-r sm:border-border sm:pr-8">
            <div className="flex items-baseline gap-1">
              <span
                className="text-6xl font-bold tabular-nums"
                style={{ color }}
              >
                {score}
              </span>
              <span className="text-sm text-muted-foreground/60">/100</span>
            </div>
            <div
              className="text-center text-sm font-medium"
              style={{ color }}
            >
              {verdict}
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div
                className="h-full rounded-full"
                style={{ background: color }}
                initial={{ width: 0 }}
                whileInView={{ width: `${score}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>

          {/* Evidências */}
          <div className="flex flex-col gap-2.5">
            {signals.length > 0 ? (
              signals.map((signal, i) => (
                <SignalRow key={i} signal={signal} />
              ))
            ) : (
              <div className="flex h-full min-h-24 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/[0.04] px-4 py-6 text-center text-sm text-muted-foreground">
                Nenhum sinal de template detectado. Isso aqui parece feito à
                mão.
              </div>
            )}
          </div>
        </div>

        <p className="mt-4 text-xs text-muted-foreground/50">
          Heurística sobre sinais públicos, não um veredito absoluto — feito pra
          dar risada e, às vezes, acertar na mosca.
        </p>
      </div>
    </section>
  );
}

function SignalRow({ signal }: { signal: AiSignal }) {
  const Icon = CATEGORY_ICON[signal.category];
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-white/[0.02] px-4 py-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-foreground">{signal.label}</div>
        {signal.detail ? (
          <div className="mt-0.5 text-xs text-muted-foreground">
            {signal.detail}
          </div>
        ) : null}
      </div>
      <span className="shrink-0 rounded-full bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
        +{signal.weight}
      </span>
    </div>
  );
}
