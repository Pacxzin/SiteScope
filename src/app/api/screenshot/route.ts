import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { captureScreenshot, isValidViewport } from "@/lib/analyze/screenshot";
import { AnalyzeError } from "@/lib/analyze/errors";

// Runtime Node (Playwright é nativo); nunca cacheado pelo Next (temos cache próprio).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const CACHE_DIR = join(tmpdir(), "sitescope-shots");
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24h

function imageResponse(body: Buffer, status = 200): Response {
  return new Response(new Uint8Array(body), {
    status,
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=86400",
    },
  });
}

/**
 * GET /api/screenshot?url=<site>&vp=desktop|tablet|mobile
 * Captura sob demanda com Playwright, cacheando em disco por hash(url+vp).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const target = searchParams.get("url");
  const vp = searchParams.get("vp") ?? "desktop";

  if (!target) return new Response("missing url", { status: 400 });
  if (!isValidViewport(vp)) return new Response("invalid viewport", { status: 400 });

  const key = createHash("sha256").update(`${target}::${vp}`).digest("hex");
  const file = join(CACHE_DIR, `${key}.jpg`);

  // Cache hit válido?
  try {
    const info = await stat(file);
    if (Date.now() - info.mtimeMs < CACHE_TTL_MS) {
      return imageResponse(await readFile(file));
    }
  } catch {
    /* cache miss — segue para capturar */
  }

  try {
    const buffer = await captureScreenshot(target, vp);
    await mkdir(CACHE_DIR, { recursive: true });
    await writeFile(file, buffer).catch(() => {
      /* falha de cache não impede a resposta */
    });
    return imageResponse(buffer);
  } catch (error) {
    const status = error instanceof AnalyzeError ? error.status : 502;
    return new Response("screenshot indisponível", { status });
  }
}
