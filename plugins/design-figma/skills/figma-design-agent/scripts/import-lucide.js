// import-lucide.js : crée dans Figma des composants d'icônes Lucide à partir du JSON de `lucide.py bundle`.
//
// Usage :
//   1. python3 lucide.py bundle shopping-cart,search,x,menu --out icons.json
//   2. Charger le skill figma-use, puis passer ce code à use_figma en remplaçant ICONS par le contenu
//      de icons.json. Prévoir un appel par lot de 30 icônes au maximum.
//   3. Relancer le script est sans risque : les composants qui existent déjà sont ignorés.
//
// Résultat : composants `icon/<nom-lucide>` (24×24, trait de 2, extrémités et jonctions arrondies),
// couleur du trait liée à la variable `color/icon/default` si elle existe, export SVG, et une
// description qui indique la licence et le composant lucide-react correspondant.

const ICONS = { /* "shopping-cart": "<svg …>", … */ };

const CONFIG = {
  pageName: "Icônes",          // structure native du fichier (references/file-structure.md)
  legacyPageNames: ["Components"],
  sectionName: "Icônes",
  containerName: "icons",
  colorVariableName: "color/icon/default",
  strokeWeight: 2,      // standard Lucide ; ne pas modifier sans décision de direction artistique
};

const pascal = (n) => n.split(/[-_]/).map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("");

let page = figma.root.children.find((p) => p.name === CONFIG.pageName)
  || figma.root.children.find((p) => CONFIG.legacyPageNames.includes(p.name));
if (!page) { page = figma.createPage(); page.name = CONFIG.pageName; }
await page.loadAsync();
await figma.setCurrentPageAsync(page);

const colorVars = await figma.variables.getLocalVariablesAsync("COLOR");
const colorVar = colorVars.find((v) => v.name === CONFIG.colorVariableName) || null;

let container = page.findOne((n) => n.type === "FRAME" && n.name === CONFIG.containerName);
if (!container) {
  container = figma.createFrame();
  container.name = CONFIG.containerName;
  container.layoutMode = "HORIZONTAL";
  container.layoutWrap = "WRAP";
  container.itemSpacing = 32;
  container.counterAxisSpacing = 32;
  container.paddingTop = container.paddingBottom = container.paddingLeft = container.paddingRight = 32;
  container.resize(960, 100);
  container.primaryAxisSizingMode = "FIXED";
  container.counterAxisSizingMode = "AUTO";
  container.fills = [];
  // Norme : les icônes vivent dans une section « Icônes » de la page Icônes.
  let section = page.findOne((n) => n.type === "SECTION" && n.name.startsWith(CONFIG.sectionName));
  if (!section) { section = figma.createSection(); section.name = CONFIG.sectionName; page.appendChild(section); section.x = 0; section.y = 0; section.resizeWithoutConstraints(1120, 400); }
  section.appendChild(container); container.x = 80; container.y = 120;
}

const created = [];
const skipped = [];
const failed = [];

for (const [name, svg] of Object.entries(ICONS)) {
  const compName = `icon/${name}`;
  const existing = page.findOne((n) => n.type === "COMPONENT" && n.name === compName);
  if (existing) { skipped.push({ name: compName, id: existing.id }); continue; }
  try {
    const frame = figma.createNodeFromSvg(svg);
    const comp = figma.createComponentFromNode(frame);
    comp.name = compName;
    comp.fills = [];
    comp.clipsContent = false;
    comp.exportSettings = [{ format: "SVG" }];
    comp.description = `Lucide « ${name} » (licence ISC, lucide.dev). Code : import { ${pascal(name)} } from 'lucide-react'.`;
    const strokeNodes = comp.findAll((n) => "strokes" in n && Array.isArray(n.strokes) && n.strokes.length > 0);
    for (const v of strokeNodes) {
      v.strokeWeight = CONFIG.strokeWeight;
      if ("strokeCap" in v) v.strokeCap = "ROUND";
      if ("strokeJoin" in v) v.strokeJoin = "ROUND";
      if ("constraints" in v) v.constraints = { horizontal: "SCALE", vertical: "SCALE" };
      if (colorVar) {
        v.strokes = v.strokes.map((p) => (p.type === "SOLID" ? figma.variables.setBoundVariableForPaint(p, "color", colorVar) : p));
      }
    }
    container.appendChild(comp);
    created.push({ name: compName, id: comp.id, vectors: strokeNodes.length });
  } catch (e) {
    failed.push({ name: compName, error: String(e) });
  }
}

return {
  containerId: container.id,
  colorVariableBound: !!colorVar,
  created,
  skipped,
  failed,
  note: colorVar ? "Traits liés à " + CONFIG.colorVariableName : "Variable " + CONFIG.colorVariableName + " absente : traits en noir, à lier ensuite",
};
