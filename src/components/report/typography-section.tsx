import { Section } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import type { Typography } from "@/types/report";

export function TypographySection({ typography }: { typography: Typography }) {
  return (
    <Section
      id="typography"
      index={2}
      title="Typography"
      description="Família, pesos e escala tipográfica detectados."
    >
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <span className="text-xs text-muted-foreground">Família</span>
          <p className="text-2xl text-foreground" style={{ fontFamily: typography.family }}>
            {typography.family}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-xs text-muted-foreground">Pesos</span>
          <div className="flex flex-wrap gap-2">
            {typography.weights.map((weight) => (
              <Badge key={weight} variant="outline">
                {weight}
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-xs text-muted-foreground">Escala</span>
          <div className="flex flex-col divide-y divide-border rounded-xl border border-border">
            {typography.scale.map((step) => (
              <div key={step.label} className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="w-16 shrink-0 text-xs uppercase text-muted-foreground">
                  {step.label}
                </span>
                <span
                  className="flex-1 truncate text-foreground"
                  style={{ fontSize: step.px, fontFamily: typography.family }}
                >
                  Aa
                </span>
                <span className="shrink-0 font-mono text-xs text-muted-foreground">
                  {step.px}px
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
