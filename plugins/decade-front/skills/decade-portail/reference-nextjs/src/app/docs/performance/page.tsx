// Performance : mesures Lighthouse du site construit, lues dans qa/perf.json (écrit par /qa).
// Une ligne par page et par appareil ; le mobile fait foi. Une ligne sans « appareil » (ancienne mesure) est une mesure ordinateur.
import { Hero } from "@/docs/Hero";
import { readJson } from "@/docs/read";

type Row = { page: string; appareil?: "mobile" | "ordinateur"; score: number; lcpMs: number; cls: number; tbtMs: number; jsKo: number; imagesKo: number; ok: boolean };
const ORDRE = { mobile: 0, ordinateur: 1 } as const;

export default function Performance() {
  const rows = readJson<Row[]>("qa/perf.json", [])
    .map((r) => ({ ...r, appareil: r.appareil ?? "ordinateur" }))
    .sort((a, b) => a.page.localeCompare(b.page) || ORDRE[a.appareil] - ORDRE[b.appareil]);
  return (
    <>
      <Hero kicker="Qualité" title="Performance" lead="Lighthouse sur le site construit, médiane de 3 passages, par page. Le mobile fait foi (4G lente, processeur ralenti) ; l’ordinateur est donné à titre d’information." />
      {rows.length === 0 ? <p>Aucune mesure pour l’instant : lancer /decade-front:qa all.</p> : (
        <div className="doc-table" role="region" tabIndex={0} aria-label="Mesures de performance">
          <table><thead><tr><th scope="col">Page</th><th scope="col">Appareil</th><th scope="col">Score</th><th scope="col">LCP</th><th scope="col">CLS</th><th scope="col">TBT</th><th scope="col">JS</th><th scope="col">Images</th><th scope="col">Statut</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={`${r.page}-${r.appareil}`}><td>{r.page}</td><td>{r.appareil === "mobile" ? "Mobile" : "Ordinateur"}</td><td>{r.score}</td><td>{r.lcpMs} ms</td><td>{r.cls}</td><td>{r.tbtMs} ms</td><td>{r.jsKo} Ko</td><td>{r.imagesKo} Ko</td><td><span className="doc-pill">{r.ok ? "VERT" : "ROUGE"}</span></td></tr>
            ))}</tbody></table>
        </div>
      )}
    </>
  );
}
