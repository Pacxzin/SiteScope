import { Section } from "@/components/ui/section";
import type { ShadowSample } from "@/types/report";

export function ShadowsSection({ shadows }: { shadows: ShadowSample[] }) {
  return (
    <Section id="shadows" index={5} title="Shadows" description="Sombras detectadas na interface.">
      {shadows.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nenhuma sombra explícita encontrada no CSS público do site.
        </p>
      ) : (
      <div className="flex flex-wrap gap-8">
        {shadows.map((shadow) => (
          <div key={shadow.label} className="flex flex-col items-center gap-3">
            <div
              className="h-16 w-24 rounded-lg bg-card transition-transform duration-200 hover:-translate-y-0.5"
              style={{ boxShadow: shadow.value }}
            />
            <span className="font-mono text-xs uppercase text-muted-foreground">
              {shadow.label}
            </span>
          </div>
        ))}
      </div>
      )}
    </Section>
  );
}
