import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-foreground text-sm font-bold text-background shadow-soft transition-transform duration-200 ease-out group-hover:scale-105">
            S
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-foreground">
            SiteScope
          </span>
        </Link>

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
      </div>
    </header>
  );
}
