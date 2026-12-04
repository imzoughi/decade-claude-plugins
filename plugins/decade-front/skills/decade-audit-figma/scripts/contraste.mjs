#!/usr/bin/env node
// contraste.mjs : ratio de contraste WCAG 2.x entre deux couleurs, ou pour une liste de paires.
//
//   node contraste.mjs "#6B6B6B" "#FFFFFF"            → une paire
//   node contraste.mjs paires.json                    → [{ "nom": "texte secondaire / fond", "texte": "#6B6B6B", "fond": "#FFFFFF", "type": "texte|grand-texte|non-texte" }]
//
// Seuils : texte 4,5:1 · grand texte (≥ 24 px, ou ≥ 18,66 px en gras) 3:1 · non-texte (icône, bordure de
// champ, anneau de focus) 3:1. Sortie : une ligne par paire, puis un JSON récapitulatif. Code de sortie 1
// si une paire échoue. Les couleurs avec transparence (#RRGGBBAA) sont composées sur le fond.

import fs from "node:fs";

const SEUILS = { texte: 4.5, "grand-texte": 3, "non-texte": 3 };

function rgba(hex) {
  const h = String(hex).trim().replace(/^#/, "");
  const full = h.length === 3 || h.length === 4 ? [...h].map((c) => c + c).join("") : h;
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(full)) throw new Error(`Couleur invalide : ${hex}`);
  const n = (i) => parseInt(full.slice(i, i + 2), 16);
  return { r: n(0), g: n(2), b: n(4), a: full.length === 8 ? n(6) / 255 : 1 };
}
const over = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
function lum({ r, g, b }) {
  const c = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b);
}
export function ratio(texte, fond) {
  const bg = rgba(fond);
  const fg = over(rgba(texte), bg);
  const [l1, l2] = [lum(fg), lum(bg)].sort((a, b) => b - a);
  return (l1 + 0.05) / (l2 + 0.05);
}

const args = process.argv.slice(2);
let paires;
if (args.length === 1 && fs.existsSync(args[0])) paires = JSON.parse(fs.readFileSync(args[0], "utf8"));
else if (args.length >= 2) paires = [{ nom: `${args[0]} sur ${args[1]}`, texte: args[0], fond: args[1], type: args[2] || "texte" }];
else {
  console.error('Usage : node contraste.mjs "#texte" "#fond" [texte|grand-texte|non-texte]  ou  node contraste.mjs paires.json');
  process.exit(2);
}

const resultats = paires.map((p) => {
  const type = p.type || "texte";
  const r = ratio(p.texte, p.fond);
  const seuil = SEUILS[type] ?? 4.5;
  const ok = r >= seuil;
  console.log(`${ok ? "OK   " : "ÉCHEC"} ${r.toFixed(2)}:1 (seuil ${seuil}:1, ${type}) — ${p.nom || `${p.texte} / ${p.fond}`}`);
  return { ...p, type, ratio: Math.round(r * 100) / 100, seuil, ok };
});
const echecs = resultats.filter((r) => !r.ok).length;
console.log(JSON.stringify({ paires: resultats.length, echecs, resultats }));
process.exit(echecs ? 1 : 0);
