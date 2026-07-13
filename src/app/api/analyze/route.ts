import { NextRequest, NextResponse } from "next/server";
import { generateMockReport } from "@/lib/mock";

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(request: NextRequest) {
  let url: unknown;

  try {
    const body = await request.json();
    url = body?.url;
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  if (typeof url !== "string" || !url.trim()) {
    return NextResponse.json({ error: "Informe uma URL para analisar." }, { status: 400 });
  }

  try {
    const report = generateMockReport(url);
    await delay(800);
    return NextResponse.json(report);
  } catch {
    return NextResponse.json({ error: "URL inválida. Verifique e tente novamente." }, { status: 400 });
  }
}
