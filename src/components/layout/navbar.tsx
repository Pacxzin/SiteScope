import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

const REPO_URL = "https://github.com/Pacxzin/SiteScope";

/** Ícone de marca do GitHub — a lucide-react não distribui ícones de marca. */
function GithubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.29 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.24 2.76.12 3.05.74.8 1.18 1.83 1.18 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .3.21.66.79.55A10.51 10.51 0 0 0 23.5 12c0-6.35-5.15-11.5-11.5-11.5Z" />
    </svg>
  );
}

/** `showNewAnalysis` fica false na home (o link para "/" seria redundante). */
export function Navbar({ showNewAnalysis = true }: { showNewAnalysis?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <Logo
            size={26}
            className="text-foreground transition-transform duration-200 ease-out group-hover:scale-105"
          />
          <span className="text-[15px] font-semibold tracking-tight text-foreground">
            SiteScope
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <Button
            render={<a href={REPO_URL} target="_blank" rel="noopener noreferrer" aria-label="Ver código no GitHub" />}
            nativeButton={false}
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground"
          >
            <GithubIcon />
          </Button>

          {showNewAnalysis && (
            <Button
              render={<Link href="/" />}
              nativeButton={false}
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
            >
              <Plus data-icon="inline-start" />
              Nova análise
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
