import { Section } from "@/components/ui/section";

export function RadiusSection({ radius }: { radius: number[] }) {
  return (
    <Section id="radius" index={4} title="Border Radius" description="Valores de raio de borda utilizados.">
      <div className="flex flex-wrap gap-6">
        {radius.map((value) => (
          <div key={value} className="flex flex-col items-center gap-2">
            <div
              className="h-16 w-16 border border-border bg-white/[0.03] transition-transform duration-200 hover:scale-105"
              style={{ borderRadius: value >= 9999 ? "9999px" : value }}
            />
            <span className="font-mono text-xs text-muted-foreground">
              {value >= 9999 ? "full" : `${value}px`}
            </span>
          </div>
        ))}
      </div>
    </Section>
  );
}
