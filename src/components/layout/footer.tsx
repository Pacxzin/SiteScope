import { Logo } from "@/components/ui/logo";

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-4 px-6 py-10 text-xs text-muted-foreground sm:grid-cols-3">
        <div className="flex items-center justify-center gap-2 sm:justify-self-start">
          <Logo size={20} className="text-foreground/80" />
          <span className="font-medium text-foreground/80">SiteScope</span>
        </div>
        <span className="text-center text-muted-foreground/70 sm:justify-self-center">
          Entenda o design, a estrutura e a stack de qualquer site em segundos.
        </span>
        <a
          href="https://pacxzin.github.io/Portfolio/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-center transition-colors duration-150 hover:text-foreground sm:justify-self-end sm:text-right"
        >
          Feito por Leonardo Pacífico de Medeiros
        </a>
      </div>
    </footer>
  );
}
