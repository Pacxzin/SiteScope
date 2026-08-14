"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ReportNav } from "@/components/report/report-nav";
import { HeroSection } from "@/components/report/hero-section";
import { BestPracticesSection } from "@/components/report/best-practices-section";
import { AiSlopSection } from "@/components/report/ai-slop-section";
import { ColorsSection } from "@/components/report/colors-section";
import { TypographySection } from "@/components/report/typography-section";
import { SpacingSection } from "@/components/report/spacing-section";
import { RadiusSection } from "@/components/report/radius-section";
import { ShadowsSection } from "@/components/report/shadows-section";
import { ComponentsSection } from "@/components/report/components-section";
import { StackSection } from "@/components/report/stack-section";
import { ResponsivePreviewSection } from "@/components/report/responsive-preview-section";
import { MetricsSection } from "@/components/report/metrics-section";
import { StructureSection } from "@/components/report/structure-section";
import { ExportSection } from "@/components/report/export-section";
import { DocumentationSection } from "@/components/report/documentation-section";
import type { SiteReport } from "@/types/report";

const REPORT_STORAGE_KEY = "sitescope:report";

export default function ReportPage() {
  const router = useRouter();
  const [report, setReport] = useState<SiteReport | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem(REPORT_STORAGE_KEY);
    if (!raw) {
      setNotFound(true);
      router.replace("/");
      return;
    }
    try {
      setReport(JSON.parse(raw) as SiteReport);
    } catch {
      setNotFound(true);
      router.replace("/");
    }
  }, [router]);

  if (!report) {
    return notFound ? null : (
      <div className="flex min-h-full flex-1 flex-col">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-6">
          <div className="w-full max-w-md animate-pulse space-y-4">
            <div className="h-4 w-32 rounded-full bg-white/[0.06]" />
            <div className="h-8 w-64 rounded-full bg-white/[0.06]" />
            <div className="h-40 w-full rounded-2xl bg-white/[0.04]" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Navbar />
      <ReportNav />

      <main className="flex-1">
        <HeroSection report={report} />
        {report.bestPractices ? (
          <BestPracticesSection bestPractices={report.bestPractices} />
        ) : null}
        {report.aiSlop ? <AiSlopSection aiSlop={report.aiSlop} /> : null}
        <ColorsSection colors={report.colors} />
        <TypographySection typography={report.typography} />
        <SpacingSection spacing={report.spacing} />
        <RadiusSection radius={report.radius} />
        <ShadowsSection shadows={report.shadows} />
        <ComponentsSection components={report.components} />
        <StackSection stack={report.stack} />
        <ResponsivePreviewSection
          site={report.site}
          colors={report.colors}
          screenshots={report.screenshots}
        />
        <MetricsSection metrics={report.metrics} />
        <StructureSection structure={report.structure} />
        <ExportSection report={report} />
        <DocumentationSection report={report} />
      </main>

      <Footer />
    </div>
  );
}
