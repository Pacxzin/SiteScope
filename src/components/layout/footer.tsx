export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-3 px-6 py-10 text-xs text-muted-foreground sm:flex-row">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-foreground/90 text-[10px] font-bold text-background">
            S
          </span>
          <span className="font-medium text-foreground/80">SiteScope</span>
        </div>
        <span className="text-muted-foreground/70">
          Entenda o design, a estrutura e a stack de qualquer site em segundos.
        </span>
      </div>
    </footer>
  );
}
