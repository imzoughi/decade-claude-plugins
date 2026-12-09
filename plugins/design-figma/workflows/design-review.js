export const meta = {
  name: 'design-review',
  description: "Revue design indépendante d'un fichier Figma : 6 dimensions en parallèle, vérification contradictoire des constats graves, rapport 05-review.md",
  whenToUse: "Phase 4 du skill design-team, ou relecture complète d'un fichier Figma avant livraison. Lecture seule : aucun agent n'écrit dans Figma.",
  phases: [
    { title: 'Relire', detail: 'un Design QA par dimension, en parallèle (lecture seule)' },
    { title: 'Vérifier', detail: 'deux contradicteurs par constat P0 ou P1' },
    { title: 'Rapport', detail: 'synthèse, score sur 40 et 05-review.md' },
  ],
}

// args : { workdir, fileKey, sessionId, scope, contract, playbook }
//   workdir  : chemin absolu du dossier design-team/<slug>/
//   scope    : ce qu'il faut relire (pages, sections ou node IDs), ex. "section H · Espace client, 1440 et 375"
//   contract : chemin absolu de references/handoff-contract.md
const A = args || {}
const CTX = `Fichier Figma ${A.fileKey} (sessionId ${A.sessionId}). Dossier de travail ${A.workdir}. Périmètre : ${A.scope || 'tout le fichier'}.
Contrat de handoff : ${A.contract || '(non fourni)'}. Référentiel e-commerce : ${A.playbook || '(non fourni)'}.
Lecture seule : aucun nœud créé, modifié ou supprimé. Charge figma-use avant tout use_figma.`

const FINDINGS = {
  type: 'object',
  properties: {
    strengths: { type: 'array', items: { type: 'string' } },
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          severity: { type: 'string', enum: ['P0', 'P1', 'P2', 'P3'] },
          dimension: { type: 'string' },
          nodeId: { type: 'string' },
          location: { type: 'string' },
          issue: { type: 'string' },
          evidence: { type: 'string' },
          fix: { type: 'string' },
          effort: { type: 'string', enum: ['S', 'M', 'L'] },
          owner: { type: 'string', enum: ['system', 'screens', 'motion'] },
          occurrences: { type: 'number' },
        },
        required: ['severity', 'dimension', 'location', 'issue', 'evidence', 'fix', 'effort', 'owner'],
      },
    },
  },
  required: ['strengths', 'findings'],
}
const VERDICT = { type: 'object', properties: { refuted: { type: 'boolean' }, reason: { type: 'string' } }, required: ['refuted', 'reason'] }

const DIMENSIONS = [
  { key: 'ux', prompt: "Dimension UX : heuristiques de Nielsen, charge cognitive, une action principale par zone, états (vide, chargement, erreur, succès, validation), vrai texte, parcours de l'inventaire 01-ux-research.md." },
  { key: 'visuel', prompt: "Dimension visuelle : hiérarchie (tests du plissement d'yeux, des 3 secondes, du gris), alignements, espacements de l'échelle, cohérence des cartes (hauteur égale par rangée, pas de colonnes libellé / valeur), tailles de texte, rayons, icônes." },
  { key: 'a11y', prompt: "Dimension accessibilité WCAG 2.2 AA / RGAA : contrastes mesurés (texte 4,5:1, UI 3:1), cibles ≥ 44 px, information jamais portée par la seule couleur, libellés de champs, erreurs, ordre de lecture, annotations a11y, mouvement réduit." },
  { key: 'ds', prompt: "Dimension conformité design system : lance audit-handoff.js, audit-structure.js et audit-components.js (scripts du skill figma-design-agent) en lecture seule ; API des composants (propriétés génériques, collisions, doublons D- / M-, état Focus) ; variables non liées, textes sans style ou surchargés, composants détachés, blocs refaits à la main au lieu d'instances, structure native du fichier." },
  { key: 'handoff', prompt: "Dimension handoff et prototype : les 17 points du contrat de handoff, points de départ du prototype, liens morts, boutons désactivés sans réaction, version nommée, page Handoff." },
  { key: 'conformite', prompt: "Dimension conformité légale : checklist § 6 de privacy-and-fonts.md (polices sous licence web et auto-hébergées, bandeau cookies avec « Tout refuser » de même niveau, préférences désactivées par défaut, substituts des contenus tiers, consentements distincts et décochés, mentions d'information, « Mes données » dans l'espace client, aucune interface trompeuse, aucune donnée réelle) et § 5 de ecommerce-playbook.md (Omnibus, bouton de commande, rétractation). Un manquement est au moins P1." },
]

const verified = await pipeline(
  DIMENSIONS,
  d => agent(`${CTX}\n\nTu relis UNE seule dimension. ${d.prompt}\nRends tes constats au format demandé, avec node IDs et preuves. N'écris aucun fichier.`,
    { label: `relire:${d.key}`, phase: 'Relire', schema: FINDINGS, agentType: 'design-figma:design-qa' }),
  (res, d) => res ? parallel(res.findings.map(f => async () => {
    if (!['P0', 'P1'].includes(f.severity)) return { ...f, kept: true }
    const votes = await parallel([0, 1].map(i => () => agent(
      `${CTX}\n\nContradicteur ${i + 1}. Essaie de RÉFUTER ce constat en vérifiant le fichier (captures, propriétés, scripts) : ${JSON.stringify(f)}.\nRéfuté si le défaut n'existe pas, s'il est mal localisé ou si la gravité est exagérée de plus d'un cran. Par défaut, refuted=false seulement si tu as vu le défaut toi-même.`,
      { label: `vérifier:${d.key}:${f.nodeId || f.location}`.slice(0, 60), phase: 'Vérifier', schema: VERDICT, agentType: 'design-figma:design-qa' })))
    const refutes = votes.filter(Boolean).filter(v => v.refuted).length
    return { ...f, kept: refutes < 2, refutes }
  })).then(list => ({ key: d.key, strengths: res.strengths, findings: list.filter(Boolean) })) : null,
)

const dims = verified.filter(Boolean)
const kept = dims.flatMap(d => d.findings.filter(f => f.kept))
const dropped = dims.flatMap(d => d.findings.filter(f => !f.kept))
log(`${kept.length} constats retenus, ${dropped.length} écartés par les contradicteurs`)

phase('Rapport')
const report = await agent(`${CTX}\n\nRédige ${A.workdir}/05-review.md à partir de ces constats vérifiés (JSON) : ${JSON.stringify({ strengths: dims.flatMap(d => d.strengths), findings: kept })}.
Règles : regroupe un même défaut répété en un constat systémique (nombre d'occurrences) ; trie P0 → P3 ; au moins 3 points forts ; note sur 40 (rubrique review-rubric.md) ; seuil de livraison (aucun P0, aucun P1 d'accessibilité, ≥ 30/40) atteint ou non ; liste des corrections par rôle (system, screens, motion) avec node IDs.
Rends un résumé de 8 lignes au plus.`, { label: 'rapport', phase: 'Rapport', agentType: 'design-figma:design-qa' })

return { report, kept: kept.length, dropped: dropped.length, bySeverity: ['P0', 'P1', 'P2', 'P3'].map(s => `${s}: ${kept.filter(f => f.severity === s).length}`).join(', '), corrections: ['system', 'screens', 'motion'].map(o => ({ owner: o, items: kept.filter(f => f.owner === o && ['P0', 'P1', 'P2'].includes(f.severity)) })) }
