"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** Faixas no padrão do Lighthouse: 90+ bom, 50+ precisa melhorar, abaixo disso ruim. */
function scoreColor(score: number): string {
  if (score >= 90) return "#4ADE80";
  if (score >= 50) return "#FBBF24";
  return "#F87171";
}

export function ScoreRing({ score, size = 72 }: { score: number; size?: number }) {
  const strokeWidth = 5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - score / 100);
  const color = scoreColor(score);

  return (
    <Tooltip>
      <TooltipTrigger
        className="relative shrink-0 cursor-help rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        style={{ width: size, height: size }}
        aria-label={`Boas práticas: ${score} de 100`}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            className="stroke-white/[0.08]"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.8s var(--ease-out-soft, ease)" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg leading-none font-semibold text-foreground">{score}</span>
        </div>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        Percentual dos 10 sinais de boas práticas encontrados no HTML: HTTPS, title,
        description, viewport, lang, h1, favicon, Open Graph, alt nas imagens e volume de
        scripts. Não mede performance nem design.
      </TooltipContent>
    </Tooltip>
  );
}
