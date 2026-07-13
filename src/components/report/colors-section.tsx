import { Section } from "@/components/ui/section";
import { ColorSwatch } from "@/components/ui/color-swatch";
import type { ColorPalette } from "@/types/report";

const LABELS: { key: keyof ColorPalette; label: string }[] = [
  { key: "primary", label: "Primária" },
  { key: "secondary", label: "Secundária" },
  { key: "background", label: "Background" },
  { key: "text", label: "Texto" },
  { key: "accent", label: "Accent" },
];

export function ColorsSection({ colors }: { colors: ColorPalette }) {
  return (
    <Section id="colors" index={1} title="Colors" description="Clique em uma cor para copiar o HEX.">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {LABELS.map(({ key, label }) => (
          <ColorSwatch key={key} label={label} hex={colors[key]} />
        ))}
      </div>
    </Section>
  );
}
