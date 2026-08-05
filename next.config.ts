import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Playwright é nativo e traz o Chromium por fora — não deve ser empacotado
  // pelo bundler; roda a partir do node_modules em runtime Node.
  serverExternalPackages: ["playwright", "playwright-core"],
};

export default nextConfig;
