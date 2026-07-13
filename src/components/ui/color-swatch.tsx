"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ColorSwatchProps {
  label: string;
  hex: string;
  className?: string;
}

export function ColorSwatch({ label, hex, className }: ColorSwatchProps) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(true);
      setOpen(true);
      setTimeout(() => {
        setCopied(false);
        setOpen(false);
      }, 1500);
    } catch {
      // clipboard unavailable — ignore silently, swatch still shows the hex value
    }
  }

  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger
        onClick={handleCopy}
        className={cn(
          "group flex flex-col items-start gap-3 rounded-xl border border-border bg-white/[0.02] p-4 text-left shadow-soft transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-white/[0.05] hover:shadow-lifted",
          className
        )}
      >
        <span
          className="h-16 w-full rounded-lg ring-1 ring-inset ring-white/10 transition-transform duration-200 ease-out group-hover:scale-[1.03]"
          style={{ backgroundColor: hex }}
        />
        <span className="flex w-full items-center justify-between text-xs">
          <span className="text-muted-foreground">{label}</span>
          <span className="font-mono uppercase text-foreground">{hex}</span>
        </span>
      </TooltipTrigger>
      <TooltipContent>{copied ? "Copiado!" : "Clique para copiar"}</TooltipContent>
    </Tooltip>
  );
}
