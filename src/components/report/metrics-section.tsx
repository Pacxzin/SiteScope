import { Section } from "@/components/ui/section";
import type { Metrics } from "@/types/report";

const LABELS: { key: keyof Metrics; label: string }[] = [
  { key: "links", label: "Links" },
  { key: "buttons", label: "Botões" },
  { key: "inputs", label: "Inputs" },
  { key: "scripts", label: "Scripts" },
  { key: "svgs", label: "SVGs" },
  { key: "images", label: "Imagens" },
];

export function MetricsSection({ metrics }: { metrics: Metrics }) {
  return (
    <Section id="metrics" index={9} title="Metrics" description="Quantidade de elementos encontrados na página.">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {LABELS.map(({ key, label }) => (
          <div
            key={key}
            className="flex flex-col gap-1 rounded-xl border border-border bg-white/[0.02] p-4 transition-colors duration-200 hover:bg-white/[0.04]"
          >
            <span className="text-2xl font-semibold text-foreground">{metrics[key]}</span>
            <span className="text-xs text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>
    </Section>
  );
}
