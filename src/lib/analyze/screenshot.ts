import { chromium, type Browser } from "playwright";
import { toSafeUrl, isPrivateHost } from "./fetch";

/**
 * Captura de screenshots com Playwright (self-hosted). Um browser é
 * compartilhado entre requests (lançado sob demanda) e um semáforo limita a
 * concorrência — nada de subir um Chromium por request. Reusa o guard de SSRF
 * do fetch para validar a URL e abortar requests para hosts privados.
 */

export type Viewport = "desktop" | "tablet" | "mobile";

const VIEWPORTS: Record<Viewport, { width: number; height: number; mobile: boolean }> = {
  desktop: { width: 1440, height: 900, mobile: false },
  tablet: { width: 834, height: 1112, mobile: true },
  mobile: { width: 390, height: 844, mobile: true },
};

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 SiteScope/1.0";
const NAV_TIMEOUT_MS = 15_000;
const MAX_CONCURRENCY = 2;

export function isValidViewport(vp: string): vp is Viewport {
  return vp === "desktop" || vp === "tablet" || vp === "mobile";
}

// ── Browser compartilhado (lazy) ──────────────────────────────────────────────
let browserPromise: Promise<Browser> | null = null;

async function getBrowser(): Promise<Browser> {
  if (!browserPromise) {
    browserPromise = chromium.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-dev-shm-usage"],
    });
    // Se o launch falhar, zera para permitir nova tentativa no próximo request.
    browserPromise.catch(() => {
      browserPromise = null;
    });
  }
  return browserPromise;
}

// ── Semáforo de concorrência ──────────────────────────────────────────────────
let active = 0;
const waiters: (() => void)[] = [];

function acquire(): Promise<void> {
  if (active < MAX_CONCURRENCY) {
    active++;
    return Promise.resolve();
  }
  return new Promise((resolve) => waiters.push(resolve));
}

function release(): void {
  active--;
  const next = waiters.shift();
  if (next) {
    active++;
    next();
  }
}

/**
 * Tira um screenshot (JPEG, só o viewport) da URL no viewport pedido.
 * Lança AnalyzeError se a URL for inválida/privada.
 */
export async function captureScreenshot(rawUrl: string, vp: Viewport): Promise<Buffer> {
  const url = toSafeUrl(rawUrl); // valida + bloqueia hosts locais/privados
  const { width, height, mobile } = VIEWPORTS[vp];

  await acquire();
  let context;
  try {
    const browser = await getBrowser();
    context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 1,
      isMobile: mobile,
      hasTouch: mobile,
      userAgent: USER_AGENT,
      ignoreHTTPSErrors: true,
      serviceWorkers: "block",
    });
    const page = await context.newPage();

    // Hardening: aborta qualquer request para host privado (redirect grosseiro).
    await page.route("**/*", (route) => {
      try {
        if (isPrivateHost(new URL(route.request().url()).hostname)) {
          return route.abort();
        }
      } catch {
        /* URL malformada — deixa o browser decidir */
      }
      return route.continue();
    });

    await page.goto(url.toString(), { waitUntil: "domcontentloaded", timeout: NAV_TIMEOUT_MS });
    // Dá um tempo pro layout/webfonts assentarem, sem travar em sites com polling.
    await page.waitForLoadState("networkidle", { timeout: 5_000 }).catch(() => {});
    await page.waitForTimeout(500);

    return await page.screenshot({
      type: "jpeg",
      quality: 72,
      clip: { x: 0, y: 0, width, height },
    });
  } finally {
    if (context) await context.close().catch(() => {});
    release();
  }
}
