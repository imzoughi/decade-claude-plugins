// audit-handoff.js : audit structurel en LECTURE SEULE pour le plugin design-figma.
//
// Usage : charger d'abord le skill figma-use, puis passer ce code tel quel dans le paramètre `code`
// de `use_figma` (une page par appel). Fichier hors pipeline : renseigner `CONFIG.pageId` (les noms de
// frames sans « / <breakpoint> » sortent alors en `unknownBreakpointNames`, écart au contrat et non P0). Le script ne modifie rien : il lit la page et renvoie un
// rapport JSON qui alimente les points 2, 3, 4, 6 à 9 et 11 du contrat de handoff.
//
// Contrôles de structure (0.9.0) : Groups dans la mise en page (groupsInLayout), calques masqués
// (hiddenLayers), rectangles ou frames vides utilisés comme espacement (possibleSpacers), captures
// d'interface collées en image (possibleUiScreenshots), espacements et rayons non liés à une variable
// (unboundSpacing, unboundRadius), ombres hors style d'effet (unboundShadows), interlignage « Auto » (autoLineHeight) et styles de texte surchargés
// (textStyleOverrides). Les catégories « possible… » sont des soupçons : confirmer sur capture.
//
// Ne contrôle PAS : les instances détachées (vérification visuelle et get_metadata), les contrastes
// (scripts/palette.py), les annotations (vérification manuelle) et le prototype (lecture des réactions).
// Mesure l'adoption du design system (part des calques visibles qui viennent d'une instance ou de tokens)
// et repère les instances probablement détachées.

const CONFIG = {
  pageId: "",            // fichier hors pipeline : ID de la page à auditer (prioritaire sur pageName)
  pageName: "Écrans",    // page à auditer (structure native : sections par parcours)
  legacyPageNames: ["Screens"],
  sampleSize: 15,        // nombre d'exemples renvoyés par catégorie
  minTarget: 24,         // WCAG 2.5.8
  touchTarget: 44,       // recommandation pour le tactile (frames dont le nom contient "Mobile")
  // 7 breakpoints standard : suffixe du nom de frame → largeur attendue
  breakpoints: { "Mobile S": 320, "Mobile M": 375, "Mobile L": 425, "Tablet": 768, "Laptop": 1024, "Laptop L": 1440, "4K": 2560 },
  retinaFactor: 2,
  // Noms des composants du design system (components.json → name et figma.name) : un frame qui porte
  // l'un de ces noms, hors instance, est probablement une instance détachée.
  componentNames: [],       // résolution source attendue = taille affichée × 2 (× 1 dans le frame 4K)
  checkImageResolution: true,
};

const page = (CONFIG.pageId ? await figma.getNodeByIdAsync(CONFIG.pageId) : null)
  || figma.root.children.find((p) => p.name === CONFIG.pageName)
  || figma.root.children.find((p) => CONFIG.legacyPageNames.includes(p.name));
if (!page) {
  return { error: `Page "${CONFIG.pageName}" introuvable`, pages: figma.root.children.map((p) => p.name) };
}
await page.loadAsync();
await figma.setCurrentPageAsync(page);

const DEFAULT_NAME = /^(Frame|Group|Rectangle|Ellipse|Vector|Text|Line|Polygon|Star|Image|Section|Component|Instance)( \d+)?$/;
const ASSET_NAME = /^(img|image|logo|icon|illustration|picto)[-_/]/i;
const INTERACTIVE = /button|bouton|link|lien|input|field|champ|select|checkbox|radio|toggle|switch|tab|chip|icon-button/i;
const LOREM = /lorem ipsum|dolor sit amet|consectetur adipiscing/i;

const report = {
  page: page.name,
  counts: {},
  samples: {},
};
function add(key, node, extra) {
  report.counts[key] = (report.counts[key] || 0) + 1;
  report.samples[key] = report.samples[key] || [];
  if (report.samples[key].length < CONFIG.sampleSize) {
    report.samples[key].push(Object.assign({ id: node.id, name: node.name }, extra || {}));
  }
}
// Les nœuds internes à une instance (id commençant par "I") héritent du composant : on ne les juge pas.
const insideInstance = (n) => n.id.startsWith("I");
const inMobileFrame = (n) => {
  let p = n.parent;
  while (p && p.type !== "PAGE") {
    if (/mobile/i.test(p.name)) return true;
    p = p.parent;
  }
  return false;
};
function exportOwner(n) {
  let p = n;
  while (p && p.type !== "PAGE") {
    if (p.exportSettings && p.exportSettings.length > 0) return p;
    p = p.parent;
  }
  return null;
}
const hasExport = (n) => !!exportOwner(n);
const hasScale = (owner, s) => owner.exportSettings.some((e) => e.constraint && e.constraint.type === "SCALE" && e.constraint.value >= s);
const in4K = (n) => {
  let p = n.parent;
  while (p && p.type !== "PAGE") {
    if (/\/ ?4K$/i.test(p.name)) return true;
    p = p.parent;
  }
  return false;
};
const imageSizeCache = {};
function unboundSolidFill(n) {
  if (!("fills" in n) || n.fills === figma.mixed || !Array.isArray(n.fills)) return false;
  if (n.fillStyleId && n.fillStyleId !== figma.mixed && n.fillStyleId !== "") return false;
  const nodeBound = n.boundVariables && n.boundVariables.fills && n.boundVariables.fills.length > 0;
  if (nodeBound) return false;
  return n.fills.some((p) => p.visible !== false && p.type === "SOLID" && !(p.boundVariables && p.boundVariables.color));
}

// --- Contrôles de structure (0.9.0) ---
const SPACING_FIELDS = ["itemSpacing", "counterAxisSpacing", "paddingLeft", "paddingRight", "paddingTop", "paddingBottom"];
const RADIUS_FIELDS = ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"];
// Un Group qui ne contient que des formes (icône, illustration) est toléré ; dès qu'il contient du texte,
// un frame ou une instance, c'est de la mise en page sans Auto Layout.
const SHAPE_TYPES = new Set(["VECTOR", "BOOLEAN_OPERATION", "ELLIPSE", "POLYGON", "STAR", "LINE", "RECTANGLE"]);
const UI_IMAGE_NAME = /screen|capture|screenshot|maquette|mockup|\bui\b|interface|bandeau|banner|header|footer|\bnav|menu|bouton|button/i;
const hasVisiblePaint = (arr) => Array.isArray(arr) && arr.some((p) => p.visible !== false && (p.opacity === undefined || p.opacity > 0));
function isSpacer(n) {
  const empty = n.type === "RECTANGLE" || (n.type === "FRAME" && (!n.children || n.children.length === 0));
  if (!empty) return false;
  if (!n.parent || !("layoutMode" in n.parent) || n.parent.layoutMode === "NONE") return false;
  if (n.layoutPositioning === "ABSOLUTE") return false;
  if (hasVisiblePaint(n.fills) || hasVisiblePaint(n.strokes)) return false;
  if (Array.isArray(n.effects) && n.effects.some((e) => e.visible !== false)) return false;
  return true;
}
function unboundFields(n, fields) {
  const bv = n.boundVariables || {};
  return fields.filter((f) => typeof n[f] === "number" && n[f] > 0 && !bv[f]);
}
// Frame d'écran qui contient le nœud (enfant direct de la page ou d'une section).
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

const nodes = page.findAll(() => true);
report.totalNodes = nodes.length;
const VARIANT_NAME = /^[^=,]+=[^=,]+(, ?[^=,]+=[^=,]+)*$/;
const compNames = new Set(CONFIG.componentNames.map((x) => x.toLowerCase()));
let visual = 0, fromDS = 0;
const VISUAL_TYPES = new Set(["RECTANGLE", "ELLIPSE", "VECTOR", "TEXT", "FRAME", "POLYGON", "STAR", "LINE", "BOOLEAN_OPERATION"]);

for (const n of nodes) {
  const own = !insideInstance(n);

  if (own && DEFAULT_NAME.test(n.name)) add("defaultNames", n, { type: n.type });

  // Adoption du design system : un calque visible compte s'il vient d'une instance, ou si sa couleur
  // et son texte sont liés à des tokens / styles.
  const paints = "fills" in n && Array.isArray(n.fills) ? n.fills.filter((p) => p.visible !== false) : [];
  if (VISUAL_TYPES.has(n.type) && (paints.length || n.type === "TEXT") && n.visible !== false) {
    visual++;
    const textOk = n.type !== "TEXT" || (n.textStyleId && n.textStyleId !== "");
    if (!own || n.type === "INSTANCE" || (!unboundSolidFill(n) && textOk)) fromDS++;
  }
  if (own && (n.type === "FRAME" || n.type === "GROUP") && (VARIANT_NAME.test(n.name) || compNames.has(n.name.toLowerCase()))) {
    add("possibleDetachedInstances", n);
  }

  if (own && n.layoutPositioning === "ABSOLUTE" && !n.name.startsWith("overlay-")) add("absoluteNotOverlay", n);

  if (own && n.type === "FRAME" && n.layoutMode === "NONE" && n.children && n.children.length > 1) add("noAutoLayout", n);

  // Groups utilisés pour la mise en page (P1-1).
  if (own && n.type === "GROUP" && n.children.some((c) => !SHAPE_TYPES.has(c.type))) add("groupsInLayout", n);

  // Calques masqués (P1-6) : on ne signale que le plus haut calque masqué d'une branche.
  if (own && n.visible === false && n.parent && n.parent.visible !== false) add("hiddenLayers", n, { type: n.type });

  // Rectangles ou frames vides servant d'espacement dans un Auto Layout (P1-2).
  if (own && isSpacer(n)) add("possibleSpacers", n, { w: Math.round(n.width), h: Math.round(n.height) });

  // Espacements et rayons non liés à une variable (P1-9).
  if (own && (n.type === "FRAME" || n.type === "COMPONENT") && n.layoutMode && n.layoutMode !== "NONE") {
    const loose = unboundFields(n, SPACING_FIELDS);
    if (loose.length) add("unboundSpacing", n, { fields: loose.map((f) => `${f}=${n[f]}`) });
  }
  if (own && (n.type === "FRAME" || n.type === "RECTANGLE" || n.type === "COMPONENT") && "topLeftRadius" in n) {
    const loose = unboundFields(n, RADIUS_FIELDS);
    if (loose.length) add("unboundRadius", n, { radius: n.cornerRadius === figma.mixed ? "mixed" : n.cornerRadius });
  }
  // Ombre saisie à la main au lieu d'un style d'effet `Elevation/*`.
  if (own && Array.isArray(n.effects) && n.effects.some((e) => e.visible !== false && /SHADOW/.test(e.type)) && !n.effectStyleId) add("unboundShadows", n);

  if (own && n.type !== "TEXT" && unboundSolidFill(n)) add("unboundFills", n, { type: n.type });

  if (n.type === "TEXT") {
    if (own) {
      if (n.textStyleId === "") add("textWithoutStyle", n);
      else if (n.textStyleId === figma.mixed) add("textMixedStyles", n);
      if (unboundSolidFill(n)) add("unboundTextFills", n);
      if (n.textAutoResize === "NONE" || n.textAutoResize === "TRUNCATE") add("fixedHeightText", n, { textAutoResize: n.textAutoResize });
      // Interlignage « Auto » : pas d'équivalent exact en CSS (P1-16).
      if (n.lineHeight !== figma.mixed && n.lineHeight.unit === "AUTO") add("autoLineHeight", n);
      // Style de texte appliqué puis surchargé à la main (P1-16).
      const diff = await textStyleDiff(n);
      if (diff.length) add("textStyleOverrides", n, { diff });
    }
    if (LOREM.test(n.characters)) add("loremIpsum", n);
  }

  const imagePaints = "fills" in n && Array.isArray(n.fills) ? n.fills.filter((p) => p.type === "IMAGE" && p.visible !== false) : [];
  const hasImageFill = imagePaints.length > 0;
  if ((ASSET_NAME.test(n.name) || hasImageFill) && !hasExport(n)) add("assetsWithoutExport", n, { imageFill: hasImageFill });

  // Captures d'interface collées en image (P1-18) : nom évocateur, ou image en bandeau pleine largeur
  // et peu haute, typique d'un header, d'une barre de navigation ou d'un bandeau promo.
  if (own && hasImageFill) {
    const screen = screenFrame(n);
    const banner = screen !== n && n.width >= screen.width * 0.9 && n.height <= 120;
    if (UI_IMAGE_NAME.test(n.name) || banner) add("possibleUiScreenshots", n, { reason: banner ? "bandeau pleine largeur" : "nom", w: Math.round(n.width), h: Math.round(n.height) });
  }

  // Retina : images matricielles exportées au moins en @2x, source assez grande.
  if (hasImageFill && own) {
    const owner = exportOwner(n);
    const isScreenFrame = owner && owner.parent && owner.parent.type === "PAGE";
    if (owner && !isScreenFrame && !owner.exportSettings.some((e) => e.format === "SVG") && !hasScale(owner, 2)) {
      add("rasterWithoutRetina", n, { exportOn: owner.name });
    }
    if (CONFIG.checkImageResolution) {
      for (const p of imagePaints) {
        if (!p.imageHash) continue;
        if (!imageSizeCache[p.imageHash]) {
          const img = figma.getImageByHash(p.imageHash);
          imageSizeCache[p.imageHash] = img ? await img.getSizeAsync() : null;
        }
        const size = imageSizeCache[p.imageHash];
        if (!size) continue;
        const factor = in4K(n) ? 1 : CONFIG.retinaFactor;
        const needW = Math.round(n.width * factor), needH = Math.round(n.height * factor);
        if (size.width < needW && size.height < needH) {
          add("lowResImages", n, { source: `${size.width}×${size.height}`, needed: `≥ ${needW}×${needH}` });
        }
      }
    }
  }

  if (n.type === "INSTANCE" && own) {
    const main = await n.getMainComponentAsync();
    const label = main ? (main.parent && main.parent.type === "COMPONENT_SET" ? main.parent.name : main.name) : n.name;
    if (INTERACTIVE.test(label) || INTERACTIVE.test(n.name)) {
      const w = Math.round(n.width), h = Math.round(n.height);
      if (w < CONFIG.minTarget || h < CONFIG.minTarget) add("smallTargets", n, { component: label, w, h });
      else if (inMobileFrame(n) && (w < CONFIG.touchTarget || h < CONFIG.touchTarget)) add("smallTouchTargets", n, { component: label, w, h });
    }
  }
}

// Variables locales : code syntax WEB et scopes.
const vars = await figma.variables.getLocalVariablesAsync();
report.variables = { total: vars.length };
for (const v of vars) {
  const node = { id: v.id, name: v.name };
  if (!v.codeSyntax || !v.codeSyntax.WEB) add("variablesWithoutCodeSyntax", node);
  else if (!/^var\(--/.test(v.codeSyntax.WEB)) add("codeSyntaxWithoutVarWrapper", node, { web: v.codeSyntax.WEB });
  // Les variables TIMING et EASING (mouvement) n'acceptent pas de scopes : Figma renvoie ALL_SCOPES.
  if (v.scopes && v.scopes.includes("ALL_SCOPES") && v.resolvedType !== "TIMING" && v.resolvedType !== "EASING") add("variablesAllScopes", node);
}

// Frames de premier niveau : 7 breakpoints par écran, largeurs, états, export PNG @2x.
const topNodes = page.children.filter((c) => c.type === "FRAME" || c.type === "SECTION" || c.type === "COMPONENT");
report.topLevelFrames = topNodes.map((c) => c.name);
const screens = {};
const bpNames = Object.keys(CONFIG.breakpoints).sort((a, b) => b.length - a.length); // "Mobile S" avant "Mobile"
for (const f of topNodes) {
  if (/\/ ?States ?\//i.test(f.name)) {
    report.statesFrames = (report.statesFrames || 0) + 1;
    if (!(f.exportSettings || []).some((e) => e.format === "PNG")) add("screensWithoutExport", f);
    continue;
  }
  const m = f.name.match(/^(.*?) ?\/ ?(.+)$/);
  if (!m) continue;
  const bp = bpNames.find((b) => m[2].trim().toLowerCase() === b.toLowerCase());
  if (!bp) { add("unknownBreakpointNames", f); continue; }
  screens[m[1].trim()] = screens[m[1].trim()] || [];
  screens[m[1].trim()].push(bp);
  if (Math.round(f.width) !== CONFIG.breakpoints[bp]) add("wrongBreakpointWidth", f, { expected: CONFIG.breakpoints[bp], actual: Math.round(f.width) });
  const scale = bp === "4K" ? 1 : 2;
  if (!(f.exportSettings || []).some((e) => e.format === "PNG" && e.constraint && e.constraint.value >= scale)) add("screensWithoutExport", f, { expected: `PNG @${scale}x` });
}
report.breakpoints = {};
for (const [screen, found] of Object.entries(screens)) {
  const missing = Object.keys(CONFIG.breakpoints).filter((b) => !found.includes(b));
  report.breakpoints[screen] = missing.length ? { missing } : "7/7";
  if (missing.length) add("missingBreakpoints", { id: "-", name: screen }, { missing });
}

report.designSystemAdoption = visual ? Math.round((fromDS / visual) * 100) + " %" : "n/a";
report.verdict = Object.keys(report.counts).length === 0 ? "Aucun écart structurel détecté" : "Écarts détectés : voir counts et samples";
return report;
