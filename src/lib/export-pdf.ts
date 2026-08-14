import { jsPDF } from "jspdf";
import type { SiteReport } from "@/types/report";

// Documento claro (folha de papel) — imprime e lê melhor que fundo escuro.
const INK: RGB = [24, 24, 27];
const MUTED: RGB = [113, 113, 122];
const HAIR: RGB = [228, 228, 231];

type RGB = [number, number, number];

/** Converte #RGB ou #RRGGBB em [r,g,b]; usa preto como fallback. */
function parseHex(hex: string): RGB {
  let h = hex.trim().replace(/^#/, "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (h.length !== 6) return [0, 0, 0];
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

/** Luminância aproximada para decidir se um swatch precisa de borda. */
function isLight([r, g, b]: RGB): boolean {
  return (r * 0.299 + g * 0.587 + b * 0.114) / 255 > 0.85;
}

/**
 * Gera e baixa um PDF com a documentação de estilização do site analisado.
 * Roda 100% no cliente a partir do SiteReport — sem backend.
 */
export function exportReportPdf(report: SiteReport): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 48;
  const contentW = pageW - margin * 2;
  let y = margin;

  const text = (
    str: string,
    x: number,
    opts: { size?: number; bold?: boolean; color?: RGB; mono?: boolean } = {},
  ) => {
    doc.setFont(opts.mono ? "courier" : "helvetica", opts.bold ? "bold" : "normal");
    doc.setFontSize(opts.size ?? 10);
    doc.setTextColor(...(opts.color ?? INK));
    doc.text(str, x, y, { baseline: "top" });
  };

  const ensure = (needed: number) => {
    if (y + needed > pageH - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const sectionHeader = (label: string) => {
    ensure(40);
    y += 10;
    text(label.toUpperCase(), margin, { size: 9, bold: true, color: MUTED });
    y += 16;
    doc.setDrawColor(...HAIR);
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageW - margin, y);
    y += 12;
  };

  // ── Logo (grid 3x3 de tokens + token extraído), desenhado em vetor ──
  const drawLogo = (ox: number, oy: number, scale: number) => {
    const grid = [
      [6, 6], [20, 6], [34, 6],
      [6, 20], [20, 20], [34, 20],
      [6, 34], [20, 34],
    ];
    doc.setFillColor(...INK);
    for (const [gx, gy] of grid) {
      doc.roundedRect(ox + gx * scale, oy + gy * scale, 8 * scale, 8 * scale, 1.5 * scale, 1.5 * scale, "F");
    }
    doc.setDrawColor(...INK);
    doc.setLineWidth(1.5 * scale);
    doc.line(ox + 34 * scale, oy + 34 * scale, ox + 39 * scale, oy + 39 * scale);
    doc.roundedRect(ox + 38 * scale, oy + 38 * scale, 8 * scale, 8 * scale, 2 * scale, 2 * scale, "F");
  };

  // ── Cabeçalho ──
  const logoSize = 22;
  drawLogo(margin, y, logoSize / 48);
  text("SiteScope", margin + logoSize + 10, { size: 13, bold: true });
  const dateStr = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text("Design Documentation", pageW - margin, y + 6, { baseline: "top", align: "right" });
  y += logoSize + 18;

  // ── Identidade do site ──
  text(report.site.name, margin, { size: 22, bold: true });
  y += 28;
  text(report.site.domain, margin, { size: 11, color: MUTED });
  y += 18;
  const metaLine = `Framework: ${report.site.framework}     ·     Boas práticas: ${report.site.score}/100     ·     ${dateStr}`;
  text(metaLine, margin, { size: 9, color: MUTED });
  y += 16;
  const urlLines = doc.splitTextToSize(report.site.url, contentW);
  text(urlLines.join("\n"), margin, { size: 9, color: MUTED, mono: true });
  y += 10 * urlLines.length + 4;

  // ── Colors ──
  sectionHeader("Colors");
  const swatch = 46;
  const gap = 12;
  const cols = 5;
  const swW = (contentW - gap * (cols - 1)) / cols;
  const colorEntries: [string, string][] = [
    ["Primary", report.colors.primary],
    ["Secondary", report.colors.secondary],
    ["Background", report.colors.background],
    ["Text", report.colors.text],
    ["Accent", report.colors.accent],
  ];
  ensure(swatch + 34);
  const rowTop = y;
  colorEntries.forEach(([label, hex], i) => {
    const x = margin + i * (swW + gap);
    const rgb = parseHex(hex);
    doc.setFillColor(...rgb);
    if (isLight(rgb)) {
      doc.setDrawColor(...HAIR);
      doc.setLineWidth(0.5);
      doc.roundedRect(x, rowTop, swW, swatch, 5, 5, "FD");
    } else {
      doc.roundedRect(x, rowTop, swW, swatch, 5, 5, "F");
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...INK);
    doc.text(label, x, rowTop + swatch + 10, { baseline: "top" });
    doc.setFont("courier", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(hex.toUpperCase(), x, rowTop + swatch + 21, { baseline: "top" });
  });
  y = rowTop + swatch + 34;

  // ── Typography ──
  sectionHeader("Typography");
  text(`Família:  ${report.typography.family}`, margin, { size: 11, bold: true });
  y += 18;
  text(`Pesos:  ${report.typography.weights.join(", ")}`, margin, { size: 10, color: MUTED });
  y += 18;
  text("Escala:", margin, { size: 9, bold: true, color: MUTED });
  y += 14;
  report.typography.scale.forEach((step) => {
    ensure(14);
    text(step.label, margin + 8, { size: 9, mono: true, color: MUTED });
    text(`${step.px}px`, margin + 90, { size: 9, mono: true });
    y += 13;
  });

  // ── Spacing / Radius ──
  sectionHeader("Spacing & Radius");
  text(`Spacing (px):  ${report.spacing.join("  ·  ")}`, margin, { size: 10 });
  y += 18;
  text(`Radius (px):  ${report.radius.map((r) => (r >= 9999 ? "full" : r)).join("  ·  ")}`, margin, { size: 10 });
  y += 16;

  // ── Shadows ──
  sectionHeader("Shadows");
  if (report.shadows.length === 0) {
    text("Nenhuma sombra explícita detectada.", margin, { size: 10, color: MUTED });
    y += 16;
  } else {
    report.shadows.forEach((s) => {
      ensure(16);
      text(s.label.toUpperCase(), margin, { size: 9, bold: true });
      const valLines = doc.splitTextToSize(s.value, contentW - 60);
      doc.setFont("courier", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(...MUTED);
      doc.text(valLines, margin + 50, y, { baseline: "top" });
      y += Math.max(13, 10 * valLines.length + 3);
    });
  }

  // ── Stack ──
  sectionHeader("Stack");
  const stackText = report.stack.length ? report.stack.join("  ·  ") : "Nenhuma tecnologia identificada.";
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...INK);
  const stackLines = doc.splitTextToSize(stackText, contentW);
  ensure(12 * stackLines.length);
  doc.text(stackLines, margin, y, { baseline: "top" });
  y += 12 * stackLines.length + 4;

  // ── Components ──
  sectionHeader("Components");
  const compText = report.components.length ? report.components.join("  ·  ") : "Nenhum componente detectado.";
  const compLines = doc.splitTextToSize(compText, contentW);
  ensure(12 * compLines.length);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...INK);
  doc.text(compLines, margin, y, { baseline: "top" });
  y += 12 * compLines.length + 4;

  // ── Structure ──
  sectionHeader("Structure");
  const structText = report.structure.join("   →   ");
  const structLines = doc.splitTextToSize(structText, contentW);
  ensure(12 * structLines.length);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...INK);
  doc.text(structLines, margin, y, { baseline: "top" });
  y += 12 * structLines.length + 4;

  // ── Metrics ──
  sectionHeader("Metrics");
  const metrics: [string, number][] = [
    ["Links", report.metrics.links],
    ["Botões", report.metrics.buttons],
    ["Inputs", report.metrics.inputs],
    ["Scripts", report.metrics.scripts],
    ["SVGs", report.metrics.svgs],
    ["Imagens", report.metrics.images],
  ];
  const mCols = 3;
  const mColW = contentW / mCols;
  ensure(Math.ceil(metrics.length / mCols) * 24);
  metrics.forEach(([label, value], i) => {
    const col = i % mCols;
    const row = Math.floor(i / mCols);
    const x = margin + col * mColW;
    const yy = y + row * 24;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(...INK);
    doc.text(String(value), x, yy, { baseline: "top" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.text(label, x + 30, yy + 4, { baseline: "top" });
  });
  y += Math.ceil(metrics.length / mCols) * 24;

  // ── Rodapé em todas as páginas ──
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...HAIR);
    doc.setLineWidth(0.5);
    doc.line(margin, pageH - margin + 8, pageW - margin, pageH - margin + 8);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(`Gerado com SiteScope · ${report.site.domain}`, margin, pageH - margin + 16, { baseline: "top" });
    doc.text(`${p} / ${pages}`, pageW - margin, pageH - margin + 16, { baseline: "top", align: "right" });
  }

  doc.save(`${report.site.domain}-design-doc.pdf`);
}
