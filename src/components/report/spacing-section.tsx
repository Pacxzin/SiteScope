import { Section } from "@/components/ui/section";
import { SPACING_SCALE } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function SpacingSection({ spacing }: { spacing: number[] }) {
  const detected = new Set(spacing);
  const max = Math.max(...SPACING_SCALE);

  return (
    <Section
      id="spacing"
      index={3}
      title="Spacing"
      description="Escala de espaçamento predominante detectada."
    >
      <div className="flex flex-col gap-3">
        {SPACING_SCALE.map((value) => {
          const isDetected = detected.has(value);
          return (
            <div key={value} className="flex items-center gap-4">
              <span
                className={cn(
                  "w-10 shrink-0 font-mono text-xs",
                  isDetected ? "text-foreground" : "text-muted-foreground/40"
                )}
              >
                {value}px
              </span>
              <div className="h-2 flex-1 rounded-full bg-white/[0.04]">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    isDetected ? "bg-primary" : "bg-transparent"
                  )}
                  style={{ width: `${(value / max) * 100}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
