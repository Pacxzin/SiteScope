"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { TypewriterHeading } from "@/components/typewriter-heading";
import ConstellationGrid from "@/components/ui/constellation-grid";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { normalizeUrl } from "@/lib/mock";

const EXAMPLES = ["stripe.com", "linear.app", "vercel.com"];

function isLikelyUrl(value: string): boolean {
  try {
    const url = new URL(normalizeUrl(value));
    return url.hostname.includes(".");
  } catch {
    return false;
  }
}

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
};

export default function HomePage() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function analyze(target: string) {
    if (!target.trim()) {
      setError("Digite uma URL para começar.");
      return;
    }

    if (!isLikelyUrl(target)) {
      setError("Isso não parece uma URL válida. Tente algo como \"stripe.com\".");
      return;
    }

    setError(null);
    router.push(`/analyze?url=${encodeURIComponent(normalizeUrl(target))}`);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    analyze(value);
  }

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Navbar showNewAnalysis={false} />

      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-6">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-20"
          style={{
            background:
              "radial-gradient(50% 40% at 50% 0%, color-mix(in oklch, var(--primary), transparent 90%), transparent)",
          }}
        />
        <ConstellationGrid className="pointer-events-none absolute inset-0 -z-10" />
        {/* Scrim: escurece de leve a constelação atrás do texto para manter a leitura. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-[5]"
          style={{
            background:
              "radial-gradient(ellipse 58% 62% at 50% 47%, color-mix(in oklch, var(--background), transparent 22%), color-mix(in oklch, var(--background), transparent 62%) 55%, transparent 82%)",
          }}
        />

        <motion.div
          initial="hidden"
          animate="show"
          transition={{ staggerChildren: 0.09, delayChildren: 0.05 }}
          className="mx-auto flex w-full max-w-2xl flex-col items-center gap-10 py-28 text-center"
        >
          <motion.span
            variants={fadeUp}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-white/[0.03] px-4 py-1.5 text-xs text-muted-foreground"
          >
            Sem login
            <span className="text-muted-foreground/30">·</span>
            Sem instalação
            <span className="text-muted-foreground/30">·</span>
            100% grátis
          </motion.span>

          <motion.div
            variants={fadeUp}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-5"
          >
            <TypewriterHeading />
            <p className="mx-auto max-w-md text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
              Cole uma URL e receba um relatório visual completo sobre design,
              estrutura e tecnologias — sem instalar nada.
            </p>
          </motion.div>

          <motion.form
            variants={fadeUp}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleSubmit}
            noValidate
            className="flex w-full max-w-xl flex-col items-center gap-4"
          >
            <div className="flex w-full items-center gap-1.5 rounded-2xl border border-border bg-white/[0.03] p-1.5 pl-4 shadow-soft transition-all duration-200 focus-within:border-ring/50 focus-within:ring-4 focus-within:ring-ring/10">
              <Input
                id="site-url"
                name="site-url"
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="stripe.com"
                aria-label="URL do site"
                aria-invalid={Boolean(error)}
                className="h-9 flex-1 rounded-none border-0 bg-transparent p-0 text-base shadow-none focus-visible:ring-0 dark:bg-transparent"
              />
              <Button
                type="submit"
                size="lg"
                className="h-10 shrink-0 rounded-xl px-5 text-sm shadow-soft transition-shadow duration-200 hover:shadow-lifted"
              >
                Analyze
                <ArrowRight data-icon="inline-end" className="transition-transform duration-200 group-hover/button:translate-x-0.5" />
              </Button>
            </div>

            {error ? (
              <p className="text-sm text-destructive">{error}</p>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
                <span>Experimente:</span>
                {EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => {
                      setValue(example);
                      analyze(example);
                    }}
                    className="rounded-full border border-border bg-white/[0.02] px-3 py-1 font-mono text-muted-foreground transition-colors duration-150 hover:border-foreground/20 hover:text-foreground"
                  >
                    {example}
                  </button>
                ))}
              </div>
            )}
          </motion.form>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
