/* eslint-disable */ // Fichier de configuration Node (CommonJS), hors des règles du code du site : ne casse pas `npm run lint`.
// Lighthouse CI — profil MOBILE (référence : Google classe les sites sur leur version mobile). Seuils lus dans decade.config.json (performance.*).
// Copié à la racine du projet par /build-front, avec sa variante ordinateur lighthouserc.desktop.cjs (npm run perf:desktop).
// Outil : @lhci/cli, installé dans les devDependencies du projet (npm run perf = lhci autorun). Rapports gardés en local.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execSync } = require("child_process");

// Navigateur. Sous WSL (Ubuntu dans Windows), Lighthouse prendrait le Chrome de Windows, qui crée des dossiers
// « C:\Users\…\AppData\Local\lighthouse.xxxx » dans le projet. Sous Linux, on utilise donc le Chromium de
// Playwright (déjà installé par /build-front) quand CHROME_PATH n’est pas défini, sauf si un Chrome Linux existe hors WSL.
function chromePath() {
  if (process.env.CHROME_PATH || process.platform !== "linux") return undefined;
  const wsl = /microsoft/i.test(os.release());
  if (!wsl) {
    try { execSync("command -v google-chrome || command -v google-chrome-stable || command -v chromium || command -v chromium-browser", { stdio: "ignore", shell: "/bin/sh" }); return undefined; } catch {}
  }
  try {
    const p = require("@playwright/test").chromium.executablePath();
    if (fs.existsSync(p)) return p;
  } catch {}
  if (wsl) console.warn("⚠ WSL : Chromium Linux introuvable. Lance « npx playwright install chromium » puis « sudo npx playwright install-deps chromium », sinon Lighthouse utilisera le Chrome de Windows.");
  return undefined;
}

// Sous WSL, le lanceur de Lighthouse donne toujours au navigateur un dossier de profil au format Windows
// (« C:\Users\…\lighthouse.xxxx »), qu’un Chromium Linux crée comme un dossier du projet. On ajoute un second
// dossier de profil, Linux, dans le dossier temporaire : Chromium retient le dernier donné.
const isWsl = process.platform === "linux" && /microsoft/i.test(os.release());
const chromeFlags = isWsl ? `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), "decade-lighthouse-"))}` : undefined;

// Port du serveur de mesure : 4100, pour ne pas entrer en conflit avec `npm run dev` (3000), qui reste ouvert pendant les boucles.
const PORT = 4100;
const cfg = require("./decade.config.json");
const p = cfg.performance || {};
const level = p.bloquant ? "error" : "warn";
const stack = cfg.stack;

// Next.js en export statique (output: "export", ex. GitHub Pages) : `next start` ne marche pas, on sert out/ en local.
const nextConfig = ["next.config.ts", "next.config.mjs", "next.config.js"].map((f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "")).join("\n");
const nextExport = stack === "nextjs" && /output\s*:\s*["'`]export["'`]/.test(nextConfig);

// Chemins mesurés : performance.urls s’il est rempli (ex. ["/", "/panier"]), sinon un chemin par page de la config.
// performance.routes donne le chemin d’une page qui ne vit pas sous /<page> (ex. { "compte-commandes": "/compte/commandes" }).
const ROUTES = p.routes || {};
const toPath = (slug) => ROUTES[slug] || (stack === "html" ? `/${slug}.html` : `/${slug}`);
let paths = Array.isArray(p.urls) && p.urls.length ? p.urls : (cfg.pages || []).map(toPath);
// Une seule page (boucle des pages) : `npm run perf:page -- <page>` (scripts/perf-page.mjs) remplit DECADE_PERF_PAGES.
const seules = (process.env.DECADE_PERF_PAGES || "").split(",").map((s) => s.trim()).filter(Boolean);
if (seules.length) {
  const choisis = paths.filter((u) => seules.some((slug) => u === toPath(slug) || u.replace(/\/$/, "").endsWith("/" + slug)));
  paths = choisis.length ? choisis : seules.map(toPath);
}

if (nextExport && !fs.existsSync("scripts/serve-static.mjs")) {
  throw new Error("scripts/serve-static.mjs manque (Next.js en export statique). Copie-le depuis perf/serve-static.mjs du skill decade-qa, puis relance.");
}

let collect;
if (stack === "html") collect = { staticDistDir: "./dist", url: paths };
else if (nextExport) collect = { startServerCommand: `node scripts/serve-static.mjs out ${PORT}`, startServerReadyPattern: "prêt", url: paths.map((u) => `http://localhost:${PORT}` + u) };
else if (stack === "nextjs") collect = { startServerCommand: `npm run start -- -p ${PORT}`, url: paths.map((u) => `http://localhost:${PORT}` + u) };
else collect = { startServerCommand: "npm run preview", url: paths.map((u) => "http://localhost:4173" + u) };

module.exports = {
  ci: {
    collect: { numberOfRuns: 3, settings: chromeFlags ? { chromeFlags } : {}, ...(chromePath() ? { chromePath: chromePath() } : {}), ...collect }, // pas de preset : profil mobile de Lighthouse (4G lente, processeur ralenti)
    assert: {
      aggregationMethod: "median-run", // seuils vérifiés sur le passage médian (et non sur le meilleur, réglage par défaut de Lighthouse CI)
      assertions: {
        "categories:performance": [level, { minScore: (p.scoreMin ?? 85) / 100 }],
        "largest-contentful-paint": [level, { maxNumericValue: p.lcpMs ?? 2500 }],
        "cumulative-layout-shift": [level, { maxNumericValue: p.cls ?? 0.1 }],
        "total-blocking-time": [level, { maxNumericValue: p.tbtMs ?? 300 }],
        "resource-summary:script:size": [level, { maxNumericValue: (p.jsKo ?? 300) * 1024 }],
        "resource-summary:image:size": [level, { maxNumericValue: (p.imagesKo ?? 200) * 1024 }],
      },
    },
    upload: { target: "filesystem", outputDir: "./qa/lighthouse/mobile" }, // jamais « temporary-public-storage »
  },
};
