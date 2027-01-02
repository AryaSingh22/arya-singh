// Use the Vercel-provided client path when available; legacy intake is supported too.
// Restrict the script to this production domain; preview and local visits are excluded.
const productionHost = "arya-singh-phi.vercel.app";
const legacyScript = "/_vercel/insights/script.js";
const safePath = (value, fallback) =>
  typeof value === "string" && /^\/[a-zA-Z0-9_/-]+\/script\.js$/.test(value) &&
  !value.startsWith("//") && !value.includes("//") ? value : fallback;

export function analyticsBootstrap(env = process.env) {
  if (env.VERCEL_ENV !== "production") return "// Analytics disabled outside production.\n";
  let config = {};
  try {
    config = JSON.parse(env.VERCEL_OBSERVABILITY_CLIENT_CONFIG || "{}")?.analytics || {};
  } catch {
    // Older deployments use Vercel's documented legacy intake.
  }
  const src = safePath(config.scriptSrc, legacyScript);
  return `(() => {
  if (location.protocol !== "https:" || location.hostname !== ${JSON.stringify(productionHost)}) return;
  if (document.querySelector("script[data-portfolio-analytics]")) return;
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  const script = document.createElement("script");
  script.defer = true;
  script.src = ${JSON.stringify(src)};
  script.dataset.portfolioAnalytics = "true";
  document.head.appendChild(script);
})();\n`;
}
