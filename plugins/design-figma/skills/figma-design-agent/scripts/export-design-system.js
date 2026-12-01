// export-design-system.js : export en LECTURE SEULE du design system d'un fichier Figma.
//
// Usage : charger d'abord le skill figma-use, puis passer ce code à `use_figma` (une seule page à la
// fois : celle des composants). Le retour JSON est à enregistrer tel quel dans
// <dossier projet>/design-system/figma-export.json, puis à transformer avec :
//   python3 scripts/build-ds-kit.py <dossier projet>/design-system/figma-export.json
//
// Exporte : collections, modes, variables (valeurs par mode, alias, scopes, code syntax, description),
// styles de texte et d'effet, composants et jeux de variantes de la page indiquée (propriétés, options,
// description, variables utilisées).
// Gros fichier : relancer avec `include` réduit (par exemple { variables: true }) puis
// { components: true }, et fusionner les deux JSON.

const CONFIG = {
  componentsPage: "Components",
  include: { variables: true, styles: true, components: true },
  maxComponents: 400,
};

const out = {
  format: "decade-figma-export",
  version: 1,
  exportedAt: new Date().toISOString(),
  file: { name: figma.root.name },
  collections: [],
  variables: [],
  textStyles: [],
  effectStyles: [],
  components: [],
  warnings: [],
};

const rgba = (c) => (c && typeof c === "object" && "r" in c ? { r: c.r, g: c.g, b: c.b, a: "a" in c ? c.a : 1 } : c);

if (CONFIG.include.variables) {
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  out.collections = collections.map((c) => ({
    id: c.id,
    name: c.name,
    defaultModeId: c.defaultModeId,
    modes: c.modes.map((m) => ({ id: m.modeId, name: m.name })),
    hiddenFromPublishing: !!c.hiddenFromPublishing,
  }));
  const ids = collections.flatMap((c) => c.variableIds);
  const vars = await Promise.all(ids.map((id) => figma.variables.getVariableByIdAsync(id)));
  for (const v of vars) {
    if (!v) continue;
    const valuesByMode = {};
    for (const [modeId, val] of Object.entries(v.valuesByMode)) {
      if (val && typeof val === "object" && val.type === "VARIABLE_ALIAS") valuesByMode[modeId] = { alias: val.id };
      else if (v.resolvedType === "COLOR") valuesByMode[modeId] = rgba(val);
      else valuesByMode[modeId] = val;
    }
    out.variables.push({
      id: v.id,
      name: v.name,
      collectionId: v.variableCollectionId,
      type: v.resolvedType,
      valuesByMode,
      scopes: v.scopes,
      codeSyntax: v.codeSyntax || {},
      description: v.description || "",
      hiddenFromPublishing: !!v.hiddenFromPublishing,
    });
  }
}

if (CONFIG.include.styles) {
  const texts = await figma.getLocalTextStylesAsync();
  out.textStyles = texts.map((s) => ({
    id: s.id,
    name: s.name,
    description: s.description || "",
    fontFamily: s.fontName.family,
    fontStyle: s.fontName.style,
    fontSize: s.fontSize,
    lineHeight: s.lineHeight,
    letterSpacing: s.letterSpacing,
    textCase: s.textCase,
    boundVariables: s.boundVariables ? Object.keys(s.boundVariables) : [],
  }));
  const effects = await figma.getLocalEffectStylesAsync();
  out.effectStyles = effects.map((s) => ({
    id: s.id,
    name: s.name,
    description: s.description || "",
    effects: s.effects.map((e) => ({
      type: e.type,
      color: e.color ? rgba(e.color) : null,
      offset: e.offset || null,
      radius: e.radius,
      spread: e.spread || 0,
      visible: e.visible !== false,
    })),
  }));
}

if (CONFIG.include.components) {
  const page = figma.root.children.find((p) => p.name === CONFIG.componentsPage);
  if (!page) {
    out.warnings.push(`Page "${CONFIG.componentsPage}" introuvable : composants non exportés`);
  } else {
    await figma.setCurrentPageAsync(page);
    const nodes = page.findAll((n) => n.type === "COMPONENT_SET" || (n.type === "COMPONENT" && (!n.parent || n.parent.type !== "COMPONENT_SET")));
    if (nodes.length > CONFIG.maxComponents) out.warnings.push(`${nodes.length} composants : seuls les ${CONFIG.maxComponents} premiers sont exportés`);
    for (const n of nodes.slice(0, CONFIG.maxComponents)) {
      const defs = n.componentPropertyDefinitions || {};
      const properties = Object.entries(defs).map(([key, d]) => ({
        key,
        name: key.split("#")[0],
        type: d.type,
        defaultValue: d.defaultValue,
        options: d.variantOptions || null,
        preferredValues: d.preferredValues ? d.preferredValues.length : 0,
      }));
      // Variables utilisées par le composant (noms), pour relier composants et tokens.
      const usedVarIds = new Set();
      const scan = n.type === "COMPONENT_SET" ? (n.defaultVariant ? [n.defaultVariant] : []) : [n];
      for (const root of scan) {
        for (const d of [root, ...root.findAll(() => true)]) {
          const bv = d.boundVariables || {};
          for (const val of Object.values(bv)) {
            const arr = Array.isArray(val) ? val : [val];
            for (const a of arr) if (a && a.id) usedVarIds.add(a.id);
          }
          if ("fills" in d && Array.isArray(d.fills)) {
            for (const p of d.fills) if (p.boundVariables && p.boundVariables.color) usedVarIds.add(p.boundVariables.color.id);
          }
          if ("strokes" in d && Array.isArray(d.strokes)) {
            for (const p of d.strokes) if (p.boundVariables && p.boundVariables.color) usedVarIds.add(p.boundVariables.color.id);
          }
        }
      }
      // Anatomie : calques nommés de la variante par défaut (3 niveaux), qui deviennent éléments BEM,
      // classes de CSS Modules ou parties (slots) Tailwind.
      // Noms par défaut de Figma, avec majuscule (« Frame 12 ») : sensible à la casse, pour ne pas
      // confondre un calque nommé « star » ou « text » avec un calque par défaut.
      const anatomy = [], unnamed = [], dup = [], parentOf = {};
      const DEFAULT = /^(Frame|Group|Rectangle|Ellipse|Vector|Text|Line|Polygon|Star|Image|Auto layout)( \d+)?$/;
      const walk = (node, depth) => {
        if (!("children" in node) || depth > 3) return;
        for (const ch of node.children) {
          if (DEFAULT.test(ch.name)) { if (depth <= 2) unnamed.push(ch.name); }
          // Même nom sous le même parent = éléments répétés d'une liste (nav-item…) : ce n'est pas un doublon.
          else if (anatomy.includes(ch.name)) { if (parentOf[ch.name] !== node.id) dup.push(ch.name); }
          else { anatomy.push(ch.name); parentOf[ch.name] = node.id; }
          if (ch.type !== "INSTANCE") walk(ch, depth + 1);
        }
      };
      for (const root of scan) walk(root, 1);
      out.components.push({
        anatomy,
        unnamedLayers: unnamed.length,
        duplicateLayers: dup,
        id: n.id,
        key: n.key,
        name: n.name,
        type: n.type,
        description: n.description || "",
        variantCount: n.type === "COMPONENT_SET" ? n.children.length : 1,
        properties,
        usesVariableIds: [...usedVarIds],
        exportSettings: (n.exportSettings || []).map((e) => e.format),
        width: Math.round(n.width),
        height: Math.round(n.height),
      });
    }
  }
}

out.counts = {
  collections: out.collections.length,
  variables: out.variables.length,
  textStyles: out.textStyles.length,
  effectStyles: out.effectStyles.length,
  components: out.components.length,
};
return out;
