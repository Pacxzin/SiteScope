"use client";

import { motion } from "framer-motion";
import { Check, Minus, X } from "lucide-react";
import type { BestPracticeCheck, BestPractices } from "@/types/report";

/** Estado visual de um critério: passou, parcial ou falhou. */
function stateOf(passed: number) {
  if (passed >= 1) {
    return {
      Icon: Check,
      tone: "text-emerald-400",
      ring: "border-emerald-400/25 bg-emerald-400/[0.06]",
    };
  }
  if (passed > 0) {
    return {
      Icon: Minus,
      tone: "text-amber-400",
      ring: "border-amber-400/25 bg-amber-400/[0.06]",
    };
  }
  return {
    Icon: X,
    tone: "text-rose-400",
    ring: "border-rose-400/25 bg-rose-400/[0.06]",
  };
}

function barColor(score: number): string {
  if (score >= 90) return "#4ADE80";
  if (score >= 50) return "#FBBF24";
  return "#F87171";
}

/**
 * Abre o score do hero: mostra cada critério avaliado, quanto vale e se a
 * página atendeu. É o que transforma o número do anel em algo auditável.
 */
export function BestPracticesSection({ bestPractices }: { bestPractices: BestPractices }) {
  const { score, checks } = bestPractices;
  const color = barColor(score);
  const passedCount = checks.filter((check) => check.passed >= 1).length;
  const lostPoints = 100 - score;

  // Falhas primeiro, depois parciais, depois aprovados — e o que vale mais no topo.
  const ordered = [...checks].sort(
    (a, b) => a.passed - b.passed || b.weight - a.weight
  );

  return (
    <section
      id="best-practices"
      className="scroll-mt-28 border-t border-border py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-5xl px-6">
        <div className="mb-8 flex flex-col gap-1.5">
          <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground/60">
            Boas práticas
          </span>
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            De onde vem o score
          </h2>
          <p className="max-w-xl text-sm text-muted-foreground">
            São dez critérios lidos direto do HTML. Cada um vale um número de
            pontos e os dez somam 100 — uma página que falha em tudo tira 0, e
            uma que atende tudo tira 100.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-white/[0.02] p-6 shadow-soft sm:p-8">
          {/* Resumo */}
          <div className="flex flex-col gap-3 border-b border-border pb-6">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <div className="flex items-baseline gap-1.5">
                <span
                  className="text-4xl font-bold tabular-nums"
                  style={{ color }}
                >
                  {score}
                </span>
                <span className="text-sm text-muted-foreground/60">/100</span>
              </div>
              <span className="text-sm text-muted-foreground">
                {passedCount} de {checks.length} critérios atendidos
                {lostPoints > 0 ? ` · ${lostPoints} pontos perdidos` : ""}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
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

          {/* Critérios */}
          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            {ordered.map((check) => (
              <CheckRow key={check.label} check={check} />
            ))}
          </div>
        </div>

        <p className="mt-4 text-xs text-muted-foreground/50">
          Mede o que dá pra ler no HTML: segurança, metadados, semântica e
          acessibilidade básica. Não mede performance, design nem qualidade do
          conteúdo.
        </p>
      </div>
    </section>
  );
}

function CheckRow({ check }: { check: BestPracticeCheck }) {
  const { Icon, tone, ring } = stateOf(check.passed);
  const earned = Math.round(check.weight * check.passed);

  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-white/[0.02] px-4 py-3">
      <span
        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border ${ring}`}
      >
        <Icon className={`size-3 ${tone}`} strokeWidth={3} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-foreground">{check.label}</div>
        <div className="mt-0.5 text-xs text-muted-foreground">
          {check.description}
        </div>
        {check.detail ? (
          <div className="mt-1 font-mono text-[11px] text-muted-foreground/60">
            {check.detail}
          </div>
        ) : null}
      </div>
      <span className="shrink-0 rounded-full bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
        {earned}/{check.weight}
      </span>
    </div>
  );
}
