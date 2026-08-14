export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-5xl flex-col flex-wrap items-center justify-center gap-1.5 px-6 py-6 text-center text-xs text-muted-foreground sm:flex-row sm:gap-3">
        <span className="text-muted-foreground/70">
          Entenda o design, a estrutura e a stack de qualquer site em segundos.
        </span>
        <span aria-hidden className="hidden text-muted-foreground/30 sm:inline">
          ·
        </span>
        <a
          href="https://pacxzin.github.io/Portfolio/"
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors duration-150 hover:text-foreground"
        >
          Feito por Leonardo Pacífico de Medeiros
        </a>
      </div>
    </footer>
  );
}