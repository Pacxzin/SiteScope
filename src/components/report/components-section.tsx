import { Section } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import { COMPONENT_CATALOG } from "@/lib/constants";

export function ComponentsSection({ components }: { components: string[] }) {
  const detected = new Set(components);

  return (
    <Section
      id="components"
      index={6}
      title="Components"
      description="Padrões de componentes detectados na página."
    >
      <div className="flex flex-wrap gap-2">
        {COMPONENT_CATALOG.map((component) => (
          <Badge
            key={component}
            variant={detected.has(component) ? "default" : "outline"}
            className={detected.has(component) ? "" : "opacity-40"}
          >
            {component}
          </Badge>
        ))}
      </div>
    </Section>
  );
}
