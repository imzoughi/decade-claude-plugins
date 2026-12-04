export const meta = {
  name: 'design-build',
  description: "Construit des écrans Figma un par un (UI Designer), fait relire chacun par un QA indépendant, corrige jusqu'à 2 fois, puis prototype les parcours",
  whenToUse: "Phases 3 à 3b du skill design-team, une fois le brief, la recherche et le design system validés par le pilote. Jamais deux écritures Figma en même temps.",
  phases: [
    { title: 'Écrans', detail: 'un écran à la fois : construire, relire, corriger (2 boucles au plus)' },
    { title: 'Prototype', detail: 'parcours navigables et animations' },
  ],
}

// args : { workdir, fileKey, sessionId, breakpoints, screens: [{ name, section, brief }], flows: [string] }
//   screens : liste issue de l'inventaire 01-ux-research.md §6, ex. { name: "H · Détail de commande", section: "H · Espace client", brief: "statut en tête, suivi, articles, retour" }
const A = args || {}
const CTX = `Fichier Figma ${A.fileKey} (sessionId ${A.sessionId}). Dossier de travail ${A.workdir} (lis design-state.md, 00-brief.md, 01-ux-research.md, 02-design-system.md).
Breakpoints : ${(A.breakpoints || [375, 768, 1024, 1440]).join(', ')}. Charge figma-use avant tout use_figma.`
const REVIEW = {
  type: 'object',
  properties: {
    pass: { type: 'boolean' },
    findings: { type: 'array', items: { type: 'object', properties: { severity: { type: 'string', enum: ['P0', 'P1', 'P2', 'P3'] }, nodeId: { type: 'string' }, issue: { type: 'string' }, fix: { type: 'string' }, owner: { type: 'string', enum: ['system', 'screens', 'motion'] } }, required: ['severity', 'issue', 'fix', 'owner'] } },
  },
  required: ['pass', 'findings'],
}
const screens = A.screens || []
if (!screens.length) { log('Aucun écran fourni dans args.screens : rien à construire.'); return { built: [] } }

phase('Écrans')
const built = []
// Écritures Figma strictement séquentielles : chaque étape est attendue avant la suivante.
for (const s of screens) {
  let summary = await agent(`${CTX}\n\nConstruis l'écran « ${s.name} » dans la section « ${s.section} », à tous les breakpoints, avec ses états (inventaire §6). Consignes : ${s.brief || '(voir inventaire)'}.`,
    { label: `construire:${s.name}`.slice(0, 60), phase: 'Écrans', agentType: 'design-figma:design-ui-designer' })
  let review = null
  for (let round = 1; round <= 3; round++) {
    review = await agent(`${CTX}\n\nRelis UNIQUEMENT l'écran « ${s.name} » (section « ${s.section} »), toutes largeurs, en lecture seule. pass=true s'il n'y a ni P0 ni P1. Résumé du designer : ${summary}`,
      { label: `relire:${s.name}:${round}`.slice(0, 60), phase: 'Écrans', schema: REVIEW, agentType: 'design-figma:design-qa' })
    if (!review || review.pass || round === 3) break
    const todo = review.findings.filter(f => ['P0', 'P1'].includes(f.severity))
    const sys = todo.filter(f => f.owner === 'system'), scr = todo.filter(f => f.owner !== 'system')
    if (sys.length) await agent(`${CTX}\n\nCorrige dans le design system uniquement ces constats : ${JSON.stringify(sys)}`, { label: `ds:${s.name}`.slice(0, 60), phase: 'Écrans', agentType: 'design-figma:design-ds-architect' })
    if (scr.length) summary = await agent(`${CTX}\n\nCorrige dans l'écran « ${s.name} » uniquement ces constats : ${JSON.stringify(scr)}`, { label: `corriger:${s.name}:${round}`.slice(0, 60), phase: 'Écrans', agentType: 'design-figma:design-ui-designer' })
  }
  const left = review ? review.findings.filter(f => ['P0', 'P1'].includes(f.severity)) : []
  if (left.length) log(`« ${s.name} » : ${left.length} constat(s) P0/P1 restant(s) après 2 boucles, à arbitrer par le pilote`)
  built.push({ screen: s.name, pass: !!(review && review.pass), remaining: left })
}

phase('Prototype')
const proto = (A.flows && A.flows.length) ? await agent(`${CTX}\n\nPrototype ces parcours (navigation native, points de départ desktop et mobile, variante en mouvement réduit) : ${A.flows.join(' ; ')}. Écrans construits : ${built.map(b => b.screen).join(', ')}.`,
  { label: 'prototype', phase: 'Prototype', agentType: 'design-figma:design-motion-designer' }) : 'Aucun parcours demandé.'

return { built, prototype: proto }
