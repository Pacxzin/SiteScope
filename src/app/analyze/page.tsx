"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Check, Loader2, TriangleAlert } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { SiteReport } from "@/types/report";

const STEPS = [
  "Opening website…",
  "Capturing HTML…",
  "Reading CSS…",
  "Extracting colors…",
  "Finding typography…",
  "Finding spacing…",
  "Detecting framework…",
  "Generating report…",
];

const STEP_DURATION = 450;
const REPORT_STORAGE_KEY = "sitescope:report";

function AnalyzeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const url = searchParams.get("url") ?? "";
  const domain = url.replace(/^https?:\/\//, "");

  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!url) {
      router.replace("/");
      return;
    }

    let cancelled = false;
    setError(null);
    setCurrentStep(0);

    const fetchPromise = fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    }).then(async (response) => {
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error ?? "Falha ao analisar o site.");
      }
      return response.json() as Promise<SiteReport>;
    });

    const stepsPromise = new Promise<void>((resolve) => {
      let i = 0;
      const tick = () => {
        if (cancelled) return;
        setCurrentStep(i);
        i += 1;
        if (i < STEPS.length) {
          setTimeout(tick, STEP_DURATION);
        } else {
          setTimeout(resolve, STEP_DURATION);
        }
      };
      tick();
    });

    Promise.all([fetchPromise, stepsPromise])
      .then(([report]) => {
        if (cancelled) return;
        setCurrentStep(STEPS.length);
        sessionStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(report));
        router.replace("/report");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Algo deu errado ao analisar o site.");
      });

    return () => {
      cancelled = true;
    };
  }, [url, router]);

  const progressValue = (Math.min(currentStep + 1, STEPS.length) / STEPS.length) * 100;

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Navbar />

      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-6">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-grid" />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto w-full max-w-md rounded-2xl border border-border bg-white/[0.02] p-8 shadow-soft"
        >
          {error ? (
            <div className="flex flex-col items-center gap-4 py-4 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <TriangleAlert className="h-5 w-5" />
              </span>
              <div className="flex flex-col gap-1.5">
                <h1 className="text-lg font-semibold text-foreground">
                  Não foi possível analisar esse site
                </h1>
                <p className="text-sm text-muted-foreground">{error}</p>
              </div>
              <Button onClick={() => router.replace("/")} className="mt-2">
                Voltar
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-7">
              <div className="flex flex-col gap-1.5 text-center">
                <h1 className="truncate text-lg font-semibold text-foreground">
                  Analisando {domain || "o site"}
                </h1>
                <p className="text-sm text-muted-foreground">
                  Isso leva só alguns segundos.
                </p>
              </div>

              <Progress value={progressValue} className="w-full" />

              <ol className="relative flex flex-col">
                <div
                  aria-hidden
                  className="absolute top-2 bottom-2 left-[15px] w-px bg-border"
                />
                {STEPS.map((step, index) => {
                  const state =
                    index < currentStep ? "done" : index === currentStep ? "current" : "pending";
                  return (
                    <li key={step} className="relative flex items-center gap-3 py-1.5">
                      <span
                        className={cn(
                          "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-background transition-colors duration-300",
                          state === "pending" && "border-border",
                          state === "current" && "border-foreground/30",
                          state === "done" && "border-foreground/15"
                        )}
                      >
                        {state === "done" && <Check className="h-4 w-4 text-foreground" />}
                        {state === "current" && (
                          <Loader2 className="h-4 w-4 animate-spin text-foreground" />
                        )}
                        {state === "pending" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/30" />
                        )}
                      </span>
                      <span
                        className={cn(
                          "text-sm transition-colors duration-300",
                          state === "pending" && "text-muted-foreground/40",
                          state === "current" && "font-medium text-foreground",
                          state === "done" && "text-muted-foreground"
                        )}
                      >
                        {step}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}

export default function AnalyzePage() {
  return (
    <Suspense fallback={null}>
      <AnalyzeContent />
    </Suspense>
  );
}
