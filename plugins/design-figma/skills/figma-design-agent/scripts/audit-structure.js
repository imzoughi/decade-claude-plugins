// audit-structure.js : contrôle en LECTURE SEULE de la structure native du fichier Figma
// (norme de references/file-structure.md). Ne modifie rien.
//
// Usage : charger d'abord le skill figma-use, puis passer ce code tel quel à `use_figma`.
// Renvoie un rapport JSON : `ok` vaut true quand la liste `issues` est vide. Point 15 du contrat de handoff.

const CONFIG = {
  // Ordre attendu des pages ; "---" = séparateur natif ; "Composants · *" = toutes les pages de famille.
  order: ["Couverture", "---", "Directions", "Fondations", "Composants · *", "Icônes", "---", "Écrans", "Motifs", "---", "Prototype", "Handoff", "_Assets"],
  optional: ["Directions", "Motifs", "_Assets"],
  familyPrefix: "Composants · ",
  screensPage: "Écrans",
  // Calques de navigation à liens interdits (sommaire, barres « ← Sommaire », index…)
  navLayerName: /^_nav|^_index$|^_parcours|^sommaire$/i,
  linksAllowedOn: ["Handoff"],   // la page Handoff peut lister des liens vers les frames pour le développement
  sampleSize: 15,
};

const pages = figma.root.children;
const issues = [];
const push = (code, msg, extra) => issues.push(Object.assign({ code, msg }, extra || {}));

// 1. Ordre des pages et séparateurs
const names = pages.map((p) => (p.isPageDivider ? "---" : p.name));
const collapsed = []; for (const n of names) { const k = n.startsWith(CONFIG.familyPrefix) ? "Composants · *" : n; if (collapsed[collapsed.length - 1] !== k || k === "---") collapsed.push(k); }
const expected = CONFIG.order.filter((n) => !CONFIG.optional.includes(n) || collapsed.includes(n));
if (JSON.stringify(collapsed) !== JSON.stringify(expected)) push("page-order", "Ordre des pages non conforme", { found: collapsed, expected });
for (const p of pages) if (p.isPageDivider && p.children.length) push("divider-content", `Séparateur « ${p.name} » avec du contenu`);
const families = pages.filter((p) => p.name.startsWith(CONFIG.familyPrefix));
if (!families.length) push("no-family-pages", "Aucune page « Composants · <Famille> »");

// 2. Pages de famille : chaque composant dans une section à son nom ; pas de composant ailleurs
const stray = [];
for (const p of pages) {
  if (p.isPageDivider) continue;
  await p.loadAsync();
  const comps = p.findAll((n) => n.type === "COMPONENT_SET" || (n.type === "COMPONENT" && n.parent.type !== "COMPONENT_SET"));
  for (const c of comps) {
    const isIcon = c.name.startsWith("icon/");
    if (isIcon) { if (p.name !== "Icônes") stray.push({ id: c.id, name: c.name, page: p.name, why: "icône hors page Icônes" }); continue; }
    if (!p.name.startsWith(CONFIG.familyPrefix)) { stray.push({ id: c.id, name: c.name, page: p.name, why: "composant hors page de famille" }); continue; }
    if (!c.parent || c.parent.type !== "SECTION") stray.push({ id: c.id, name: c.name, page: p.name, why: "hors section" });
    else if (c.parent.name !== c.name) stray.push({ id: c.id, name: c.name, page: p.name, why: `section nommée « ${c.parent.name} »` });
  }
  // 3. Calques de navigation à liens
  const nav = CONFIG.linksAllowedOn.includes(p.name) ? [] : p.findAll((n) => CONFIG.navLayerName.test(n.name) || (n.type === "TEXT" && n.hyperlink && n.hyperlink.type === "NODE"));
  if (nav.length) push("link-nav", `Calques de navigation à liens sur « ${p.name} » (navigation native uniquement)`, { samples: nav.slice(0, CONFIG.sampleSize).map((n) => ({ id: n.id, name: n.name })) });
}
if (stray.length) push("components-placement", `${stray.length} composant(s) mal rangé(s)`, { samples: stray.slice(0, CONFIG.sampleSize) });

// 4. Écrans : chaque frame dans la section de son parcours
const SP = pages.find((p) => p.name === CONFIG.screensPage);
if (!SP) push("no-screens-page", `Page « ${CONFIG.screensPage} » introuvable`);
else {
  const loose = SP.children.filter((n) => n.type !== "SECTION");
  if (loose.length) push("screens-outside-sections", `${loose.length} calque(s) hors section sur « ${CONFIG.screensPage} »`, { samples: loose.slice(0, CONFIG.sampleSize).map((n) => ({ id: n.id, name: n.name })) });
  const sections = SP.children.filter((n) => n.type === "SECTION");
  for (const s of sections) if (!/^[A-Z] · .+/.test(s.name)) push("section-name", `Section « ${s.name} » : nom attendu « <Lettre> · <Parcours> »`, { id: s.id });
}

// 5. Couverture
const cover = pages[0];
if (!cover || cover.name !== "Couverture" || !cover.children.some((n) => n.type === "FRAME")) push("cover", "Page « Couverture » en tête avec un cadre de couverture attendue (puis clic droit > Définir comme vignette)");

return { ok: issues.length === 0, pages: names, families: families.map((p) => p.name.slice(CONFIG.familyPrefix.length)), issues };
