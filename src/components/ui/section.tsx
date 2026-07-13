"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SectionProps {
  id?: string;
  index?: number;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function Section({ id, index, title, description, children, className }: SectionProps) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={cn("scroll-mt-28 border-t border-border py-16 sm:py-20", className)}
    >
      <div className="mx-auto w-full max-w-5xl px-6">
        <div className="mb-10 flex items-baseline gap-3">
          {typeof index === "number" ? (
            <span className="font-mono text-xs text-muted-foreground/50">
              {String(index).padStart(2, "0")}
            </span>
          ) : null}
          <div className="flex flex-col gap-1.5">
            <h2 className="text-xl font-semibold tracking-tight text-foreground">{title}</h2>
            {description ? (
              <p className="text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
        </div>
        {children}
      </div>
    </motion.section>
  );
}
