import { AnalyzeError } from "./errors";

/** User-Agent de um browser real — muitos sites bloqueiam clientes sem UA. */
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 SiteScope/1.0";

const HTML_TIMEOUT_MS = 15_000;
const CSS_TIMEOUT_MS = 6_000;
const MAX_HTML_BYTES = 3_000_000; // ~3MB
const MAX_CSS_BYTES = 800_000; // por stylesheet
const MAX_STYLESHEETS = 8;

export interface FetchedSite {
  /** URL final após redirects. */
  finalUrl: string;
  /** HTML bruto da página. */
  html: string;
  /** Headers da resposta, com chaves em minúsculo. */
  headers: Record<string, string>;
}

/**
 * True se o host é local/privado/link-local (inclui metadata de cloud).
 * Cobre nomes reservados e literais de IPv4 privados — não resolve DNS
 * (rebind fica como limitação conhecida).
 */
export function isPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "0.0.0.0" ||
    host === "::1"
  ) {
    return true;
  }

  // Literais de IP em faixas privadas / link-local / metadata de cloud.
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    return (
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) || // link-local (inclui 169.254.169.254)
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    );
  }

  return false;
}

/** Bloqueia hosts locais/privados para reduzir superfície de SSRF. */
function assertPublicHost(hostname: string): void {
  if (isPrivateHost(hostname)) {
    throw new AnalyzeError("Não é possível analisar endereços locais ou privados.", 400);
  }
}

/** Normaliza a URL (adiciona https:// se faltar) e valida o formato/host. */
export function toSafeUrl(rawUrl: string): URL {
  const trimmed = rawUrl.trim();
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let url: URL;
  try {
    url = new URL(withProto);
  } catch {
    throw new AnalyzeError('URL inválida. Tente algo como "stripe.com".', 400);
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new AnalyzeError("Apenas URLs http(s) são suportadas.", 400);
  }
  if (!url.hostname.includes(".")) {
    throw new AnalyzeError('URL inválida. Tente algo como "stripe.com".', 400);
  }

  assertPublicHost(url.hostname);
  return url;
}

/** Lê o corpo como texto respeitando um limite de bytes. */
async function readCapped(response: Response, maxBytes: number): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return await response.text();

  const decoder = new TextDecoder("utf-8", { fatal: false });
  let received = 0;
  let text = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    text += decoder.decode(value, { stream: true });
    if (received >= maxBytes) {
      await reader.cancel();
      break;
    }
  }
  text += decoder.decode();
  return text;
}

/** Busca o HTML da página com timeout, redirects e validações. */
export async function fetchSite(rawUrl: string): Promise<FetchedSite> {
  const url = toSafeUrl(rawUrl);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), HTML_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9,pt-BR;q=0.8",
      },
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new AnalyzeError("O site demorou demais para responder.", 504);
    }
    throw new AnalyzeError("Não foi possível acessar o site. Verifique a URL.", 502);
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    throw new AnalyzeError(
      `O site respondeu com status ${response.status}.`,
      response.status >= 500 ? 502 : 400,
    );
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("html")) {
    throw new AnalyzeError("A URL não aponta para uma página HTML.", 415);
  }

  const html = await readCapped(response, MAX_HTML_BYTES);

  const headers: Record<string, string> = {};
  response.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value;
  });

  return { finalUrl: response.url || url.toString(), html, headers };
}

/** Busca um stylesheet externo, tolerante a falhas (retorna "" em erro). */
async function fetchStylesheet(href: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CSS_TIMEOUT_MS);
  try {
    const response = await fetch(href, {
      signal: controller.signal,
      redirect: "follow",
      headers: { "User-Agent": USER_AGENT, Accept: "text/css,*/*;q=0.1" },
    });
    if (!response.ok) return "";
    const type = response.headers.get("content-type") ?? "";
    if (type && !type.includes("css") && !type.includes("text")) return "";
    return await readCapped(response, MAX_CSS_BYTES);
  } catch {
    return "";
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Busca até MAX_STYLESHEETS folhas de estilo externas em paralelo.
 * URLs já devem vir absolutas e deduplicadas.
 */
export async function fetchStylesheets(hrefs: string[]): Promise<string> {
  const capped = hrefs.slice(0, MAX_STYLESHEETS);
  const results = await Promise.allSettled(capped.map(fetchStylesheet));
  return results
    .map((r) => (r.status === "fulfilled" ? r.value : ""))
    .join("\n");
}
