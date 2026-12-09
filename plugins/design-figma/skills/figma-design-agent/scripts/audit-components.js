// audit-components.js : contrôle en LECTURE SEULE de la qualité des composants (API des props,
// états, documentation) pour le plugin design-figma. Ne modifie rien.
//
// Usage : charger d'abord le skill figma-use, puis passer ce code à `use_figma` (une page par appel).
// - Fichier du pipeline : laisser `pageName` vide pour auditer toutes les pages « Composants · * »
//   (une page par appel : renseigner `pageName` avec le nom de la famille).
// - Fichier hors pipeline (agence, client) : renseigner `pageId` (get_metadata sans nodeId liste les
//   pages) ; le script audite tous les composants de cette page.
//
// Ce que le script relève (constats proposés, à confirmer en revue) :
// - genericPropertyNames : propriété `Property 1`, `Property 2`… (P2 ; P1 si le composant est
//   interactif, car le nom devient une prop devinée dans le code) ;
// - genericVariantValues : option `Frame 2087330761`, `Variant3`, `Tags8`… (P1 : valeur de prop
//   inutilisable dans le code) ;
// - propertyNamedAfterComponent : propriété qui porte le nom du composant (`D-Cart_Product=Promo`)
//   au lieu d'un rôle (`Variant`, `State`, `Tone`) (P2) ;
// - caseDuplicateProperties : deux propriétés qui ne diffèrent que par la casse (`Tag-New` et
//   `Tag-new`) (P1 : collision de props) ;
// - duplicateComponentNames : plusieurs composants ou jeux de variantes au même nom (P1 : collision
//   de composants dans le code et dans le panneau Assets) ;
// - devicePrefixedComponents : composants dédoublés par appareil (`D-Header`, `M-Header`). À
//   remplacer par une propriété `Viewport=Mobile|Desktop` quand l'anatomie diffère, ou par un seul
//   composant responsive quand elle est identique (P2) ;
// - interactiveWithoutState : composant interactif sans propriété `State` (P1) ;
// - interactiveWithoutFocus : propriété `State` sans option Focus (P0 : WCAG 2.4.7) ;
// - missingDescriptions : composant sans description d'usage ni note d'accessibilité (P2) ;
// - tooManyVariants : plus de 30 variantes (P2 : à découper en propriétés booléennes ou en slots) ;
// - smallTextStyles : styles de texte locaux de moins de 12 px (P2 : lisibilité ; vérifier le
//   contraste et le zoom à 200 %, WCAG 1.4.4).

const CONFIG = {
  pageId: "",                 // prioritaire si renseigné (fichier hors pipeline)
  pageName: "",               // ex. "Composants · Produit" ; vide = première page « Composants · * »
  familyPrefix: "Composants · ",
  sampleSize: 15,
  maxVariants: 30,
  minFontSize: 12,
  interactive: /button|bouton|cta|link|lien|input|field|champ|select|dropdown|checkbox|radio|toggle|switch|tab|chip|pill|selector|stepper|quick-?atc|quick-?add|swatch|pager|pagination/i,
  devicePrefix: /^(D|M|T)[-_ ]/,
  genericProp: /^Property \d+$/i,
  genericValue: /^(Frame|Variant|Group|Component|Rectangle)\s?\d+$|^[A-Za-z]{3,}\d{1,2}$/,
  focusValue: /focus/i,
};

let page = null;
if (CONFIG.pageId) page = await figma.getNodeByIdAsync(CONFIG.pageId);
else if (CONFIG.pageName) page = figma.root.children.find((p) => p.name === CONFIG.pageName);
else page = figma.root.children.find((p) => p.name.startsWith(CONFIG.familyPrefix));
if (!page || page.type !== "PAGE") {
  return { error: "Page introuvable : renseigner CONFIG.pageId ou CONFIG.pageName", pages: figma.root.children.map((p) => ({ id: p.id, name: p.name })) };
}
await figma.setCurrentPageAsync(page);

const report = { page: page.name, counts: {}, samples: {} };
function add(key, item) {
  report.counts[key] = (report.counts[key] || 0) + 1;
  report.samples[key] = report.samples[key] || [];
  if (report.samples[key].length < CONFIG.sampleSize) report.samples[key].push(item);
}

// Propriétaire des propriétés : le jeu de variantes, ou le composant seul (jamais une variante).
const owners = page.findAllWithCriteria({ types: ["COMPONENT_SET", "COMPONENT"] })
  .filter((n) => n.type === "COMPONENT_SET" || n.parent.type !== "COMPONENT_SET");
report.components = owners.length;

const byName = {};
for (const c of owners) {
  const base = { id: c.id, name: c.name };
  byName[c.name.trim().toLowerCase()] = (byName[c.name.trim().toLowerCase()] || []).concat(c.id);

  let defs = {};
  try { defs = c.componentPropertyDefinitions; } catch (e) { add("unreadableProperties", Object.assign({ error: String(e) }, base)); continue; }
  const props = Object.entries(defs).map(([k, d]) => ({ name: k.split("#")[0], type: d.type, options: d.variantOptions || [] }));

  const lower = {};
  for (const p of props) {
    if (CONFIG.genericProp.test(p.name)) add("genericPropertyNames", Object.assign({ property: p.name }, base));
    if (p.name.trim().toLowerCase() === c.name.trim().toLowerCase()) add("propertyNamedAfterComponent", Object.assign({ property: p.name }, base));
    const k = p.name.trim().toLowerCase();
    if (lower[k] && lower[k] !== p.name) add("caseDuplicateProperties", Object.assign({ properties: [lower[k], p.name] }, base));
    lower[k] = p.name;
    const bad = p.options.filter((o) => CONFIG.genericValue.test(o.trim()));
    if (bad.length) add("genericVariantValues", Object.assign({ property: p.name, values: bad.slice(0, 6) }, base));
  }

  if (CONFIG.devicePrefix.test(c.name)) add("devicePrefixedComponents", base);
  if (!c.description || !c.description.trim()) add("missingDescriptions", base);
  if (c.type === "COMPONENT_SET" && c.children.length > CONFIG.maxVariants) add("tooManyVariants", Object.assign({ variants: c.children.length }, base));

  if (CONFIG.interactive.test(c.name)) {
    const state = props.find((p) => p.type === "VARIANT" && /^(state|statut|état|etat)$/i.test(p.name.trim()));
    if (!state) add("interactiveWithoutState", Object.assign({ properties: props.map((p) => p.name) }, base));
    else if (!state.options.some((o) => CONFIG.focusValue.test(o))) add("interactiveWithoutFocus", Object.assign({ options: state.options }, base));
  }
}
for (const [name, ids] of Object.entries(byName)) if (ids.length > 1) add("duplicateComponentNames", { name, ids });

// Styles de texte locaux trop petits.
const styles = await figma.getLocalTextStylesAsync();
report.textStyles = styles.length;
for (const s of styles) if (s.fontSize < CONFIG.minFontSize) add("smallTextStyles", { id: s.id, name: s.name, fontSize: s.fontSize });

report.verdict = Object.keys(report.counts).length === 0 ? "Aucun écart détecté sur les composants" : "Écarts détectés : voir counts et samples";
return report;
