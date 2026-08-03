import { NextResponse } from "next/server";
import { analyzeSite, AnalyzeError } from "@/lib/analyze";

// Precisa do runtime Node (fetch de sites arbitrários + parsing) e nunca é cacheado.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(request: Request) {
  let url: unknown;

  try {
    const body = await request.json();
    url = (body as { url?: unknown })?.url;
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  if (typeof url !== "string" || !url.trim()) {
    return NextResponse.json({ error: "Informe uma URL para analisar." }, { status: 400 });
  }

  try {
    const report = await analyzeSite(url);
    return NextResponse.json(report);
  } catch (error) {
    if (error instanceof AnalyzeError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[analyze] erro inesperado:", error);
    return NextResponse.json(
      { error: "Não foi possível analisar o site. Tente novamente." },
      { status: 500 },
    );
  }
}
