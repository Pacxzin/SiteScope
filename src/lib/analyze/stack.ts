export interface StackResult {
  framework: string;
  stack: string[];
}

/** Conta ocorrências de classes utilitárias típicas do Tailwind no HTML. */
function looksLikeTailwind(html: string): boolean {
  const util =
    /class="[^"]*\b(?:flex|grid|hidden|items-center|justify-center|(?:px|py|mx|my|gap|pt|pb|pl|pr|mt|mb)-\d|text-(?:xs|sm|base|lg|xl|\d?xl)|bg-\w+-\d{2,3}|rounded(?:-\w+)?|w-\d|h-\d|space-[xy]-\d)\b/gi;
  const matches = html.match(util);
  return (matches?.length ?? 0) >= 8;
}

function detectFramework(html: string, generator: string): string {
  const h = html;
  if (/\/_next\/|__NEXT_DATA__|id="__next"/.test(h)) return "Next.js";
  if (/__NUXT__|\/_nuxt\//.test(h)) return "Nuxt";
  if (/__sveltekit|\/_app\/immutable\//.test(h)) return "SvelteKit";
  if (/astro-island|data-astro-/.test(h)) return "Astro";
  if (/__remixContext|window\.__remix/.test(h)) return "Remix";
  if (/___gatsby|id="___gatsby"/.test(h)) return "Gatsby";
  if (/data-wf-page|data-wf-site/.test(h)) return "Webflow";
  if (/framerusercontent|data-framer-name/.test(h)) return "Framer";

  const gen = generator.toLowerCase();
  if (gen.includes("wordpress")) return "WordPress";
  if (gen.includes("wix")) return "Wix";
  if (gen.includes("squarespace")) return "Squarespace";
  if (gen.includes("shopify")) return "Shopify";
  if (gen.includes("hugo")) return "Hugo";
  if (gen.includes("gatsby")) return "Gatsby";
  if (gen.includes("astro")) return "Astro";

  // Vite/CRA típico: raiz #root com bundle hasheado em /assets.
  if (/id="root"/.test(h) && /\/assets\/[\w-]+\.(?:js|mjs)/.test(h)) return "React (Vite)";
  return "Static HTML";
}

export function detectStack(
  html: string,
  headers: Record<string, string>,
  generator: string,
  cssUsesTailwind: boolean,
): StackResult {
  const h = html;
  const server = (headers["server"] ?? "").toLowerCase();
  const stack = new Set<string>();

  const framework = detectFramework(html, generator);

  // React (direto ou implícito por meta-frameworks React).
  if (
    /data-reactroot|__NEXT_DATA__|\/_next\//.test(h) ||
    ["Next.js", "Remix", "Gatsby", "React (Vite)"].includes(framework)
  ) {
    stack.add("React");
  }
  if (framework === "Next.js") stack.add("Next.js");
  if (framework === "Nuxt") { stack.add("Vue.js"); stack.add("Nuxt"); }
  if (framework === "SvelteKit") stack.add("Svelte");
  if (framework === "Astro") stack.add("Astro");
  if (["WordPress", "Wix", "Squarespace", "Shopify", "Webflow", "Framer"].includes(framework)) {
    stack.add(framework);
  }

  // Tailwind (custom properties no CSS ou classes utilitárias no HTML).
  if (cssUsesTailwind || looksLikeTailwind(html)) stack.add("Tailwind CSS");

  // Hospedagem / CDN via headers.
  if (server.includes("vercel") || "x-vercel-id" in headers) stack.add("Vercel");
  if (server.includes("cloudflare") || "cf-ray" in headers) stack.add("Cloudflare");
  if (server.includes("netlify") || "x-nf-request-id" in headers) stack.add("Netlify");

  // Analytics / scripts de terceiros.
  if (/googletagmanager\.com\/gtag|google-analytics\.com|gtag\(/.test(h)) stack.add("Google Analytics");
  if (/googletagmanager\.com\/gtm|dataLayer\.push/.test(h)) stack.add("Google Tag Manager");
  if (/js\.stripe\.com/.test(h)) stack.add("Stripe");
  if (/cdn\.segment\.com|analytics\.js/.test(h)) stack.add("Segment");
  if (/js\.hs-scripts\.com|hsubspot/.test(h)) stack.add("HubSpot");

  return { framework, stack: [...stack] };
}
