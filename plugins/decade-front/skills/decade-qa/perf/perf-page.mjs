// Decade : mesure Lighthouse d’une ou plusieurs pages seulement (boucle des pages).
// Copié dans scripts/ par /build-front ; script npm « perf:page ».
//   npm run perf:page -- liste-produits            mobile (référence)
//   npm run perf:page -- liste-produits --desktop  ordinateur
//   Windows PowerShell : node scripts/perf-page.mjs liste-produits
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const desktop = args.includes("--desktop");
const pages = args.filter((a) => !a.startsWith("--"));
if (!pages.length) {
  console.error("Indique la page à mesurer, par exemple : npm run perf:page -- liste-produits");
  process.exit(2);
}
const config = desktop ? "./lighthouserc.desktop.cjs" : "./lighthouserc.cjs";
const r = spawnSync("npx", ["--no-install", "lhci", "autorun", `--config=${config}`], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, DECADE_PERF_PAGES: pages.join(",") },
});
process.exit(r.status ?? 1);
