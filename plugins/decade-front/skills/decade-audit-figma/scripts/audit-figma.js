// audit-figma.js : contrôle outillé d'un Figma d'AGENCE, en LECTURE SEULE (decade-front, skill decade-audit-figma).
//
// Usage : charger d'abord le skill figma-use, puis passer ce code dans le paramètre `code` de `use_figma`,
// après avoir rempli CONFIG (breakpoints de decade.config.json, pages à auditer). Le script ne modifie rien.
// Il renvoie un rapport JSON : `counts` (nombre d'écarts par catégorie) et `samples` (exemples avec node ID),
// qui servent de PREUVES pour les critères de la grille A (voir grilles.md, colonne « Contrôle outillé »).
//
// Les catégories « possible… » et « …ToReview » sont des soupçons : les confirmer sur capture avant de noter.
// Ne contrôle pas : les contrastes (scripts/contraste.mjs), le prototype, la qualité UI/UX (grille B).
// Fichier lourd : limiter CONFIG.pageNames, ou lancer une page par appel.

const CONFIG = {
  pageNames: [],            // pages à auditer ; vide = toutes, sauf celles qui correspondent à skipPages
  skipPages: /archive|old|ancien|wip|brouillon|draft|couverture|cover|^[-–—_\s]*$/i,
  breakpoints: [375, 768, 1024, 1440],   // decade.config.json → breakpoints
  widthTolerance: 2,        // px
  sampleSize: 10,           // exemples renvoyés par catégorie
  minTarget: 24,            // WCAG 2.5.8 (AA)
  touchTarget: 44,          // recommandé sur mobile (frames de largeur < 768)
  retinaFactor: 2,          // source photo ≥ 2 × taille affichée
  longFrameHeight: 3000,    // au-delà, un frame doit être découpé en sections
  longFrameMaxChildren: 15, // enfants directs tolérés dans un frame long
  maxNodes: 60000,          // garde-fou
};

const report = { pages: [], counts: {}, samples: {}, breakpoints: {}, annotations: { nodes: 0, categories: {} } };
function add(key, node, extra) {
  report.counts[key] = (report.counts[key] || 0) + 1;
  report.samples[key] = report.samples[key] || [];
  if (report.samples[key].length < CONFIG.sampleSize) {
    report.samples[key].push(Object.assign({ id: node.id, name: node.name }, extra || {}));
  }
}

const DEFAULT_NAME = /^(Frame|Group|Rectangle|Ellipse|Vector|Text|Line|Polygon|Star|Image|Section|Component|Instance)( \d+)?$/;
const VARIANT_NAME = /^[^=,]+=[^=,]+(, ?[^=,]+=[^=,]+)*$/;
const INTERACTIVE = /button|bouton|btn|cta|link|lien|input|field|champ|select|checkbox|radio|toggle|switch|tab|chip|icon-button|close|fermer|favori|wishlist|swatch|pastille|stepper|quantit/i;
const LOREM = /lorem ipsum|dolor sit amet|consectetur adipiscing/i;
const SHAPE_TYPES = new Set(["VECTOR", "BOOLEAN_OPERATION", "ELLIPSE", "POLYGON", "STAR", "LINE", "RECTANGLE"]);
const UI_IMAGE_NAME = /screen|capture|screenshot|maquette|mockup|\bui\b|interface|bandeau|banner|header|footer|\bnav|menu|bouton|button/i;
const VARIANT_PROP_BAD = /^property ?\d+$/i;
const SPACING_FIELDS = ["itemSpacing", "counterAxisSpacing", "paddingLeft", "paddingRight", "paddingTop", "paddingBottom"];
const RADIUS_FIELDS = ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"];
const BP_WORDS = /\b(mobile|tablet|tablette|desktop|laptop|xs|sm|md|lg|xl|\d{3,4}(px)?)\b/gi;

const insideInstance = (n) => n.id.startsWith("I");
const hasVisiblePaint = (arr) => Array.isArray(arr) && arr.some((p) => p.visible !== false && (p.opacity === undefined || p.opacity > 0));
function unboundSolidFill(n) {
  if (!("fills" in n) || n.fills === figma.mixed || !Array.isArray(n.fills)) return false;
  if (n.fillStyleId && n.fillStyleId !== figma.mixed && n.fillStyleId !== "") return false;
  if (n.boundVariables && n.boundVariables.fills && n.boundVariables.fills.length > 0) return false;
  return n.fills.some((p) => p.visible !== false && p.type === "SOLID" && !(p.boundVariables && p.boundVariables.color));
}
function isSpacer(n) {
  const empty = n.type === "RECTANGLE" || (n.type === "FRAME" && (!n.children || n.children.length === 0));
  if (!empty || !n.parent || !("layoutMode" in n.parent) || n.parent.layoutMode === "NONE") return false;
  if (n.layoutPositioning === "ABSOLUTE") return false;
  if (hasVisiblePaint(n.fills) || hasVisiblePaint(n.strokes)) return false;
  return !(Array.isArray(n.effects) && n.effects.some((e) => e.visible !== false));
}
function unboundFields(n, fields) {
  const bv = n.boundVariables || {};
  return fields.filter((f) => typeof n[f] === "number" && n[f] > 0 && !bv[f]);
}
function screenFrame(n) {
  let p = n;
  while (p.parent && p.parent.type !== "PAGE" && p.parent.type !== "SECTION") p = p.parent;
  return p;
}
const styleCache = {};
async function textStyleDiff(n) {
  if (typeof n.textStyleId !== "string" || n.textStyleId === "") return [];
  if (!(n.textStyleId in styleCache)) styleCache[n.textStyleId] = await figma.getStyleByIdAsync(n.textStyleId);
  const s = styleCache[n.textStyleId];
  if (!s) return [];
  const diff = [];
  if (n.fontSize !== figma.mixed && n.fontSize !== s.fontSize) diff.push(`fontSize ${n.fontSize} ≠ ${s.fontSize}`);
  if (n.fontName !== figma.mixed && (n.fontName.family !== s.fontName.family || n.fontName.style !== s.fontName.style)) diff.push("fontName");
  if (n.lineHeight !== figma.mixed && JSON.stringify(n.lineHeight) !== JSON.stringify(s.lineHeight)) diff.push("lineHeight");
  if (n.letterSpacing !== figma.mixed && JSON.stringify(n.letterSpacing) !== JSON.stringify(s.letterSpacing)) diff.push("letterSpacing");
  return diff;
}
const usedVariableIds = new Set();
function collectVarIds(bv) {
  if (!bv) return;
  for (const v of Object.values(bv)) {
    for (const a of Array.isArray(v) ? v : [v]) if (a && a.id) usedVariableIds.add(a.id);
  }
}
const imageSizeCache = {};

// Pages
const pages = figma.root.children.filter((p) =>
  CONFIG.pageNames.length ? CONFIG.pageNames.includes(p.name) : !CONFIG.skipPages.test(p.name));
report.allPages = figma.root.children.map((p) => p.name);
report.handoffPage = figma.root.children.some((p) => /handoff|dev ?ready|ready for dev|livraison/i.test(p.name));
let total = 0, visual = 0, fromDS = 0;
const topFrames = [];

for (const page of pages) {
  await page.loadAsync();
  report.pages.push(page.name);
  for (const c of page.children) {
    if (c.type === "FRAME" || c.type === "COMPONENT") topFrames.push(c);
    if (c.type === "SECTION") for (const f of c.children) if (f.type === "FRAME") topFrames.push(f);
  }
  const nodes = page.findAll(() => true);
  for (const n of nodes) {
    if (++total > CONFIG.maxNodes) { report.truncated = true; break; }
    const own = !insideInstance(n);
    collectVarIds(n.boundVariables);
    if (Array.isArray(n.fills)) n.fills.forEach((p) => collectVarIds(p.boundVariables));

    if (own && DEFAULT_NAME.test(n.name)) add("defaultNames", n, { type: n.type });
    if (own && n.type === "FRAME" && n.layoutMode === "NONE" && n.children && n.children.length > 1) add("noAutoLayout", n);
    if (own && n.type === "GROUP" && n.children.some((c) => !SHAPE_TYPES.has(c.type))) add("groupsInLayout", n);
    if (own && n.visible === false && n.parent && n.parent.visible !== false) add("hiddenLayers", n, { type: n.type });
    if (own && isSpacer(n)) add("possibleSpacers", n, { w: Math.round(n.width), h: Math.round(n.height) });
    if (own && n.layoutPositioning === "ABSOLUTE") add("absoluteToReview", n, { parent: n.parent && n.parent.name });
    if (own && (n.type === "FRAME" || n.type === "GROUP") && VARIANT_NAME.test(n.name)) add("possibleDetachedInstances", n);

    // Tokens
    if (own && n.type !== "TEXT" && unboundSolidFill(n)) add("unboundFills", n, { type: n.type });
    if (own && (n.type === "FRAME" || n.type === "COMPONENT") && n.layoutMode && n.layoutMode !== "NONE") {
      const loose = unboundFields(n, SPACING_FIELDS);
      if (loose.length) add("unboundSpacing", n, { fields: loose.map((f) => `${f}=${n[f]}`) });
    }
    if (own && (n.type === "FRAME" || n.type === "RECTANGLE" || n.type === "COMPONENT") && "topLeftRadius" in n) {
      if (unboundFields(n, RADIUS_FIELDS).length) add("unboundRadius", n, { radius: n.cornerRadius === figma.mixed ? "mixed" : n.cornerRadius });
    }
    if (own && Array.isArray(n.effects) && n.effects.some((e) => e.visible !== false && /SHADOW/.test(e.type)) && !n.effectStyleId) add("unboundShadows", n);

    // Texte
    if (n.type === "TEXT") {
      if (own) {
        if (n.textStyleId === "") add("textWithoutStyle", n);
        if (unboundSolidFill(n)) add("unboundTextFills", n);
        if (n.textAutoResize === "NONE" || n.textAutoResize === "TRUNCATE") add("fixedHeightText", n, { textAutoResize: n.textAutoResize });
        if (n.lineHeight !== figma.mixed && n.lineHeight.unit === "AUTO") add("autoLineHeight", n);
        const diff = await textStyleDiff(n);
        if (diff.length) add("textStyleOverrides", n, { diff });
      }
      if (LOREM.test(n.characters)) add("loremIpsum", n);
    }

    // Images
    const imagePaints = Array.isArray(n.fills) ? n.fills.filter((p) => p.type === "IMAGE" && p.visible !== false) : [];
    if (own && imagePaints.length) {
      const screen = screenFrame(n);
      const banner = screen !== n && n.width >= screen.width * 0.9 && n.height <= 120;
      if (UI_IMAGE_NAME.test(n.name) || banner) add("possibleUiScreenshots", n, { reason: banner ? "bandeau pleine largeur" : "nom", w: Math.round(n.width), h: Math.round(n.height) });
      for (const p of imagePaints) {
        if (!p.imageHash) continue;
        if (!(p.imageHash in imageSizeCache)) {
          const img = figma.getImageByHash(p.imageHash);
          imageSizeCache[p.imageHash] = img ? await img.getSizeAsync() : null;
        }
        const size = imageSizeCache[p.imageHash];
        if (!size) continue;
        const needW = Math.round(n.width * CONFIG.retinaFactor), needH = Math.round(n.height * CONFIG.retinaFactor);
        if (size.width < needW && size.height < needH) add("lowResImages", n, { source: `${size.width}×${size.height}`, needed: `≥ ${needW}×${needH}` });
      }
    }

    // Composants et cibles
    if (n.type === "COMPONENT_SET") {
      const bad = Object.keys(n.componentPropertyDefinitions || {}).filter((k) => VARIANT_PROP_BAD.test(k.split("#")[0].trim()));
      if (bad.length) add("variantPropsNotCodeLike", n, { props: bad });
    }
    if (n.type === "INSTANCE" && own) {
      const main = await n.getMainComponentAsync();
      const label = main ? (main.parent && main.parent.type === "COMPONENT_SET" ? main.parent.name : main.name) : n.name;
      if (INTERACTIVE.test(label) || INTERACTIVE.test(n.name)) {
        const w = Math.round(n.width), h = Math.round(n.height);
        const mobile = screenFrame(n).width < 768;
        if (w < CONFIG.minTarget || h < CONFIG.minTarget) add("smallTargets", n, { component: label, w, h });
        else if (mobile && (w < CONFIG.touchTarget || h < CONFIG.touchTarget)) add("smallTouchTargets", n, { component: label, w, h });
      }
    }

    // Annotations Dev Mode (comportements, accessibilité, images dynamiques)
    if (Array.isArray(n.annotations) && n.annotations.length) {
      report.annotations.nodes++;
      for (const a of n.annotations) {
        const cat = a.categoryId || "sans catégorie";
        report.annotations.categories[cat] = (report.annotations.categories[cat] || 0) + 1;
      }
    }
  }
}
report.totalNodes = total;
report.designSystemAdoptionHint = "voir instances / calques visuels dans get_metadata";
if (report.annotations.nodes === 0) add("noAnnotations", { id: "-", name: "fichier" });
if (!report.handoffPage) add("noHandoffPage", { id: "-", name: "fichier" }, { pages: report.allPages });

// Catégories d'annotation : remplacer les ID par les libellés.
try {
  const cats = await figma.annotations.getAnnotationCategoriesAsync();
  const named = {};
  for (const [k, v] of Object.entries(report.annotations.categories)) {
    const c = cats.find((x) => x.id === k);
    named[c ? c.label : k] = v;
  }
  report.annotations.categories = named;
} catch (e) { /* API indisponible : on garde les ID */ }

// Variables locales ET variables de bibliothèque utilisées : code syntax WEB.
const local = await figma.variables.getLocalVariablesAsync();
const seen = new Set();
const vars = [...local];
for (const id of usedVariableIds) {
  if (local.some((v) => v.id === id)) continue;
  const v = await figma.variables.getVariableByIdAsync(id);
  if (v) vars.push(v);
}
report.variables = { local: local.length, used: usedVariableIds.size };
for (const v of vars) {
  if (seen.has(v.id)) continue;
  seen.add(v.id);
  const node = { id: v.id, name: v.name };
  if (!v.codeSyntax || !v.codeSyntax.WEB) add("variablesWithoutCodeSyntax", node);
}

// Breakpoints : largeurs des frames de premier niveau, frames longs non découpés, structure par breakpoint.
const near = (w) => CONFIG.breakpoints.find((b) => Math.abs(w - b) <= CONFIG.widthTolerance);
const byBp = {};
const stems = {};
for (const f of topFrames) {
  const bp = near(Math.round(f.width));
  if (f.height > CONFIG.longFrameHeight && f.children && f.children.length > CONFIG.longFrameMaxChildren) {
    add("longFramesNotSectioned", f, { h: Math.round(f.height), children: f.children.length });
  }
  if (!bp) continue;
  byBp[bp] = (byBp[bp] || 0) + 1;
  const stem = f.name.replace(BP_WORDS, "").replace(/[\/\-–—|_·()\[\]]+/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  stems[stem] = stems[stem] || {};
  stems[stem][bp] = (f.children || []).filter((c) => c.visible !== false).map((c) => c.name);
}
for (const b of CONFIG.breakpoints) report.breakpoints[b] = byBp[b] || 0;
const missing = CONFIG.breakpoints.filter((b) => !byBp[b]);
if (missing.length) add("missingBreakpoints", { id: "-", name: "fichier" }, { missing });
// Même structure sur tous les breakpoints : mêmes enfants directs, mêmes noms.
for (const [stem, perBp] of Object.entries(stems)) {
  const bps = Object.keys(perBp);
  if (bps.length < 2) continue;
  const ref = perBp[bps[bps.length - 1]];
  for (const b of bps) {
    const onlyHere = perBp[b].filter((x) => !ref.includes(x));
    const missingHere = ref.filter((x) => !perBp[b].includes(x));
    if (onlyHere.length || missingHere.length) {
      add("structureMismatch", { id: "-", name: stem }, { breakpoint: b, vs: bps[bps.length - 1], onlyHere: onlyHere.slice(0, 5), missingHere: missingHere.slice(0, 5) });
    }
  }
}

report.verdict = Object.keys(report.counts).length === 0 ? "Aucun écart structurel détecté" : "Écarts détectés : voir counts et samples";
return report;
