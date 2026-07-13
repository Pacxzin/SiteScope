import { Section } from "@/components/ui/section";
import { ArrowRight } from "lucide-react";

export function StructureSection({ structure }: { structure: string[] }) {
  return (
    <Section
      id="structure"
      index={10}
      title="Estrutura"
      description="Representação simples da ordem das seções da página."
    >
      <div className="flex flex-wrap items-center gap-2">
        {structure.map((item, index) => (
          <div key={item} className="flex items-center gap-2">
            <span className="rounded-lg border border-border bg-white/[0.03] px-3 py-2 text-sm text-foreground transition-colors duration-200 hover:bg-white/[0.05]">
              {item}
            </span>
            {index < structure.length - 1 ? (
              <ArrowRight className="h-4 w-4 text-muted-foreground/50" />
            ) : null}
          </div>
        ))}
      </div>
    </Section>
  );
}
