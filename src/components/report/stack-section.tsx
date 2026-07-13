import { Section } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";

export function StackSection({ stack }: { stack: string[] }) {
  return (
    <Section id="stack" index={7} title="Stack" description="Tecnologias detectadas por trás do site.">
      <div className="flex flex-wrap gap-2">
        {stack.map((tech) => (
          <Badge key={tech} variant="secondary" className="px-3 py-1 text-sm">
            {tech}
          </Badge>
        ))}
      </div>
    </Section>
  );
}
