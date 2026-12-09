#!/usr/bin/env python3
"""
build-ds-kit.py : transforme l'export Figma (export-design-system.js) en KIT DESIGN SYSTEM prêt pour le code.

Inspiré du format « Design System » de Claude Design : une seule source par valeur, une note d'usage
par token, des README de composants écrits pour l'agent ou le développeur qui les consomme.

Usage :
  python3 build-ds-kit.py <figma-export.json> [--out <dossier>] [--title "Gamme Verte"]
                          [--file-url <url Figma>] [--profile bem-itcss|tailwind|css-modules|css]

Produit dans <dossier> (par défaut, le dossier de l'export) :
  tokens.json            source des tokens, format Claude Design System (listes {name, value, usage})
  tokens.css             variables CSS générées (thème clair par défaut, [data-theme="dark"], mouvement réduit)
  typography.css         une classe par style de texte (.ds-text-<nom>)
  tailwind.preset.js     OPTION « tailwind » : preset Tailwind (v3, ou v4 via @config), tout en var(--token)
  _tokens.scss           OPTION « scss » : variables Sass qui pointent vers les variables CSS, plus les breakpoints
  tokens.dtcg.json       OPTION « dtcg » (par défaut) : format W3C DTCG (Style Dictionary, Tokens Studio)
  components.json        contrat composants : nœud Figma, propriétés, états, tokens utilisés, emplacement code
  components/index.d.ts  types TypeScript des props, déduits des propriétés Figma
  components/<Comp>/README.md  fiche composant (bloc auto régénéré, texte humain conservé)
  icons.json             icônes Lucide (icon/<nom>) et leur composant lucide-react
  README.md              règles d'usage (créé s'il n'existe pas, jamais écrasé)
  sync-report.md         rapport : ajouts, changements, suppressions, manques, contrastes

--profile (brief, tour 7b « Styles ») fixe les sorties et les squelettes de code :
  bem-itcss    scss/ en couches ITCSS (settings régénéré ; tools, generic, elements, objects, utilities
               et un _components.<bloc>.scss BEM par composant, créés une fois) + main.scss
  tailwind     tailwind.preset.js + components/<Comp>/<comp>.variants.ts (squelette cva)
  css-modules  components/<Comp>/<Comp>.module.css (.root, parties, data-attributes)
  css          variables CSS seules (par défaut)
--targets ajoute des sorties : tailwind, scss, itcss, cssmodules, dtcg (dtcg inclus dans tous les profils).
Convention de nommage contrôlée : section « Nommage non conforme » du rapport.

Re-synchronisation : relancer sur un nouvel export. Les notes d'usage existantes et le texte humain
des README sont conservés. Les tokens disparus sont listés dans le rapport, jamais supprimés en silence.
"""
import argparse
import datetime as dt
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try:
    import importlib.util
    _spec = importlib.util.spec_from_file_location("palette", os.path.join(os.path.dirname(os.path.abspath(__file__)), "palette.py"))
    palette = importlib.util.module_from_spec(_spec)
    _spec.loader.exec_module(palette)
except Exception:  # le contrôle de contraste est optionnel
    palette = None

BREAKPOINTS = [("mobile-s", 320), ("mobile-m", 375), ("mobile-l", 425), ("tablet", 768),
               ("laptop", 1024), ("laptop-l", 1440), ("4k", 2560)]
TW_SCREENS = {"xs": 375, "sm": 425, "md": 768, "lg": 1024, "xl": 1440, "2xl": 2560}
WEIGHTS = {"thin": 100, "hairline": 100, "extralight": 200, "ultralight": 200, "light": 300, "regular": 400,
           "normal": 400, "book": 400, "medium": 500, "semibold": 600, "demibold": 600, "bold": 700,
           "extrabold": 800, "ultrabold": 800, "black": 900, "heavy": 900}
EASING_KEYWORDS = {"LINEAR": "linear", "EASE_IN": "cubic-bezier(0.42, 0, 1, 1)", "EASE_OUT": "cubic-bezier(0, 0, 0.58, 1)",
                   "EASE_IN_AND_OUT": "cubic-bezier(0.42, 0, 0.58, 1)"}
NAME_RE = re.compile(r"[^A-Za-z0-9_.-]+")


# ---------- utilitaires ----------

def slug(s):
    s = re.sub(r"[\s/]+", "-", s.strip()).lower()
    s = NAME_RE.sub("-", s).strip("-")
    return re.sub(r"-{2,}", "-", s)[:64] or "token"


def pascal(s):
    parts = re.split(r"[^A-Za-z0-9]+", s)
    out = "".join(p[:1].upper() + p[1:] for p in parts if p)
    return out if out and out[0].isalpha() else "C" + out


def camel(s):
    p = pascal(s)
    return p[:1].lower() + p[1:]


def to_hex(c):
    r, g, b = (max(0, min(255, round(c[k] * 255))) for k in "rgb")
    a = c.get("a", 1)
    h = f"#{r:02x}{g:02x}{b:02x}"
    return h if a >= 0.999 else h + f"{max(0, min(255, round(a * 255))):02x}"


def px(v):
    v = round(float(v), 3)
    return f"{int(v) if v == int(v) else v}px"


def code_name(var):
    web = (var.get("codeSyntax") or {}).get("WEB", "")
    m = re.match(r"^\s*var\(\s*--([A-Za-z0-9_.-]+)\s*(?:,[^)]*)?\)\s*$", web)
    if m:
        return m.group(1), True
    m = re.match(r"^\s*--([A-Za-z0-9_.-]+)\s*$", web)
    if m:
        return m.group(1), True
    return slug(var["name"]), False


def family_of(var, coll_name):
    t, n, sc = var["type"], var["name"].lower(), set(var.get("scopes") or [])
    cn = coll_name.lower()
    if t == "COLOR":
        return "color"
    if t in ("TIMING",):
        return "motion"
    if t in ("EASING",):
        return "motion"
    if t == "STRING":
        if "FONT_FAMILY" in sc or "font" in n and "family" in n or cn.startswith("typo") and "family" in n:
            return "font"
        if "ease" in n or "easing" in n or "motion" in cn:
            return "motion"
        return None
    if t == "FLOAT":
        if "motion" in cn or "duration" in n or "delay" in n:
            return "motion"
        if "breakpoint" in n or "breakpoint" in cn:
            return "breakpoint"
        if n.startswith("z/") or n.startswith("z-index") or "z-index" in cn or "zindex" in cn:
            return "zindex"
        if "CORNER_RADIUS" in sc or "radius" in n or "radius" in cn or "rounded" in n:
            return "radius"
        if sc & {"GAP"} or any(k in n for k in ("space", "spacing", "gap", "pad", "inset", "margin")) or "spacing" in cn:
            return "spacing"
        if sc & {"FONT_SIZE", "LINE_HEIGHT", "LETTER_SPACING", "FONT_WEIGHT"} or cn.startswith("typo"):
            return "typescale"
        if "OPACITY" in sc or "opacity" in n:
            return "opacity"
        if sc & {"WIDTH_HEIGHT"} or "size" in n:
            return "size"
        return "dimension"
    return None


def easing_css(v):
    if isinstance(v, str):
        return v
    if isinstance(v, dict):
        b = v.get("easingFunctionCubicBezier")
        if b:
            return f"cubic-bezier({b['x1']}, {b['y1']}, {b['x2']}, {b['y2']})"
        if v.get("type") in EASING_KEYWORDS:
            return EASING_KEYWORDS[v["type"]]
        if v.get("easingFunctionSpring"):
            return None  # ressort : non exprimable en CSS simple
    return None


# ---------- construction ----------

def build(export, args, previous):
    colls = {c["id"]: c for c in export.get("collections", [])}
    vars_ = export.get("variables", [])
    by_id = {v["id"]: v for v in vars_}
    report = {"derivedNames": [], "collisions": [], "allScopes": [], "skipped": [], "noUsage": [],
              "springs": [], "contrast": []}

    # Nommage unique
    names, used = {}, {}
    for v in vars_:
        n, from_code = code_name(v)
        if not from_code:
            report["derivedNames"].append(f"{v['name']} → {n}")
        if n in used:
            report["collisions"].append(f"{n} : {used[n]} et {v['name']}")
            n = f"{n}-{len([k for k in used if k.startswith(n)]) + 1}"
        used[n] = v["name"]
        names[v["id"]] = n
        if "ALL_SCOPES" in (v.get("scopes") or []) and v.get("type") not in ("TIMING", "EASING"):
            report["allScopes"].append(v["name"])

    # Thèmes : modes de la (ou des) collection(s) de couleurs sémantiques (plus d'un mode)
    theme_modes = {}
    for c in colls.values():
        if len(c["modes"]) > 1:
            for m in c["modes"]:
                tid = slug(m["name"]) or "default"
                theme_modes.setdefault(tid, m["name"])
    themes = [{"id": tid, "name": nm} for tid, nm in theme_modes.items()] or [{"id": "light", "name": "Light"}]
    if themes and themes[0]["id"] not in ("light", "default", "clair"):
        lights = [t for t in themes if t["id"] in ("light", "clair")]
        if lights:
            themes = lights + [t for t in themes if t not in lights]
    first_theme = themes[0]["id"]

    def mode_theme(coll, mode_id):
        for m in coll["modes"]:
            if m["id"] == mode_id:
                return slug(m["name"]) if len(coll["modes"]) > 1 else None
        return None

    def resolve(var_id, mode_hint=None, depth=0):
        """Valeur littérale d'une variable (suit les alias)."""
        v = by_id.get(var_id)
        if not v or depth > 10:
            return None
        c = colls.get(v["collectionId"], {"modes": [], "defaultModeId": None})
        vals = v["valuesByMode"]
        mode = None
        if mode_hint:
            for m in c.get("modes", []):
                if slug(m["name"]) == mode_hint and m["id"] in vals:
                    mode = m["id"]
        mode = mode or c.get("defaultModeId") or next(iter(vals), None)
        val = vals.get(mode)
        if isinstance(val, dict) and "alias" in val:
            return resolve(val["alias"], mode_hint, depth + 1)
        return val

    prev_usage = {}
    for fam in ("color", "spacing", "radius", "shadow", "motion", "breakpoint", "zindex", "dimension", "size", "opacity", "typescale"):
        for t in (previous.get(fam) or {}).get("tokens", []):
            if t.get("usage"):
                prev_usage[t["name"]] = t["usage"]

    font_vars = {}
    fams = {k: [] for k in ("color", "spacing", "radius", "shadow", "motion", "breakpoint", "zindex", "typescale", "size", "opacity", "dimension")}
    font_families = {}
    css_light, css_themes = [], {t["id"]: [] for t in themes[1:]}

    for v in vars_:
        c = colls.get(v["collectionId"], {"name": "", "modes": [], "defaultModeId": None})
        fam = family_of(v, c.get("name", ""))
        name = names[v["id"]]
        usage = prev_usage.get(name) or (v.get("description") or "").strip()
        if fam is None:
            report["skipped"].append(f"{v['name']} ({v['type']})")
            continue
        if fam == "color":
            value = {}
            for mode_id, val in v["valuesByMode"].items():
                th = mode_theme(c, mode_id) or first_theme
                if isinstance(val, dict) and "alias" in val:
                    target = names.get(val["alias"])
                    value[th] = "{" + target + "}" if target else None
                else:
                    value[th] = to_hex(val)
            value = {k: x for k, x in value.items() if x}
            if not value:
                report["skipped"].append(v["name"])
                continue
            entry_value = value[first_theme] if list(value) == [first_theme] else value
            if isinstance(entry_value, dict) and first_theme not in entry_value:
                entry_value = {first_theme: next(iter(entry_value.values())), **entry_value}
            fams["color"].append({"name": name, "value": entry_value, "usage": usage, "figma": v["name"],
                                  "hiddenFromPicker": not v.get("scopes")})
            for th, x in (value.items() if isinstance(value, dict) else []):
                css_val = f"var(--{x[1:-1]})" if x.startswith("{") else x
                (css_light if th == first_theme else css_themes.setdefault(th, [])).append(f"  --{name}: {css_val};")
            if not usage:
                report["noUsage"].append(name)
            continue
        raw = resolve(v["id"])
        if fam == "font":
            key = strip(name, "font-family-", "font-")
            font_families[key] = raw
            font_vars[key] = name
            css_light.append(f'  --{name}: "{raw}", system-ui, sans-serif;')
            continue
        if fam == "motion":
            if v["type"] == "EASING" or isinstance(raw, dict) or (isinstance(raw, str) and "ease" in v["name"].lower()):
                ez = easing_css(raw)
                if ez is None:
                    report["springs"].append(v["name"])
                    continue
                val = ez
            else:
                ms = float(raw) * 1000 if v["type"] == "TIMING" else float(raw)
                val = f"{round(ms)}ms"
            fams["motion"].append({"name": name, "value": val, "usage": usage, "figma": v["name"]})
            css_light.append(f"  --{name}: {val};")
            continue
        if raw is None:
            report["skipped"].append(v["name"])
            continue
        if fam == "opacity":
            val = f"{round(float(raw), 3)}"
        elif fam == "zindex":
            val = f"{int(round(float(raw)))}"  # sans unité : z-index CSS
        else:
            val = px(raw)
        fams[fam].append({"name": name, "value": val, "usage": usage, "figma": v["name"]})
        css_light.append(f"  --{name}: {val};")
        if not usage and fam in ("spacing", "radius"):
            report["noUsage"].append(name)

    # Breakpoints standard (7) si le fichier n'en définit pas
    if not fams["breakpoint"]:
        for n, w in BREAKPOINTS:
            fams["breakpoint"].append({"name": f"breakpoint-{n}", "value": f"{w}px",
                                       "usage": f"Préréglage {n} : largeur de frame Figma et seuil @media (min-width)."})
            css_light.append(f"  --breakpoint-{n}: {w}px;")

    # Ombres (styles d'effet)
    for s in export.get("effectStyles", []):
        parts = []
        for e in s["effects"]:
            if not e.get("visible", True) or e["type"] not in ("DROP_SHADOW", "INNER_SHADOW"):
                continue
            col = to_hex(e["color"]) if e.get("color") else "#00000026"
            o = e.get("offset") or {"x": 0, "y": 0}
            inset = "inset " if e["type"] == "INNER_SHADOW" else ""
            parts.append(f"{inset}{px(o['x'])} {px(o['y'])} {px(e.get('radius', 0))} {px(e.get('spread', 0))} {col}")
        if parts:
            n = slug(s["name"])
            n = n if n.startswith(("shadow", "elevation", "focus")) else f"shadow-{n}"
            fams["shadow"].append({"name": n, "value": ", ".join(parts), "usage": prev_usage.get(n) or s.get("description", ""), "figma": s["name"]})
            css_light.append(f"  --{n}: {', '.join(parts)};")

    # Typographie
    groups, typo_css = {}, []
    family_key = {v: k for k, v in font_families.items()}
    for s in export.get("textStyles", []):
        fam_key = family_key.get(s["fontFamily"]) or slug(s["fontFamily"])
        if fam_key not in font_families:
            font_families[fam_key] = s["fontFamily"]
            family_key[s["fontFamily"]] = fam_key
        style = s["fontStyle"].lower().replace(" ", "").replace("-", "")
        italic = "italic" in style
        weight = WEIGHTS.get(style.replace("italic", "") or "regular", 400)
        lh = s.get("lineHeight") or {}
        if lh.get("unit") == "PIXELS":
            lh_v = px(lh["value"])
        elif lh.get("unit") == "PERCENT":
            lh_v = f"{round(lh['value'] / 100, 3)}"
        else:
            lh_v = "normal"
        ls = s.get("letterSpacing") or {}
        ls_v = px(ls["value"]) if ls.get("unit") == "PIXELS" else (f"{round(ls.get('value', 0) / 100, 4)}em" if ls.get("value") else "0")
        path = s["name"].split("/")
        group = path[0].strip() if len(path) > 1 else "Text"
        sname = slug(s["name"])
        groups.setdefault(group, {"name": group, "family": fam_key, "styles": []})["styles"].append(
            {"name": sname, "fontSize": px(s["fontSize"]), "lineHeight": lh_v, "fontWeight": weight,
             "letterSpacing": ls_v, **({"fontStyle": "italic"} if italic else {}), "figma": s["name"],
             **({"usage": s["description"]} if s.get("description") else {})})
        typo_css.append(
            f".ds-text-{sname} {{\n  font-family: var(--{font_vars.get(fam_key, 'font-' + fam_key)});\n"
            f"  font-size: {px(s['fontSize'])};\n  line-height: {lh_v};\n  font-weight: {weight};\n"
            f"  letter-spacing: {ls_v};\n" + ("  font-style: italic;\n" if italic else "") + "}")
    for k, fam_name in font_families.items():
        if k not in font_vars:
            font_vars[k] = f"font-{k}"
            css_light.append(f'  --font-{k}: "{fam_name}", system-ui, sans-serif;')

    tokens = {
        "name": args.title or export.get("file", {}).get("name", "Design system"),
        "version": (previous.get("version") or 0) + 1,
        "meta": {"source": "figma", "file": args.file_url or "", "fileName": export.get("file", {}).get("name", ""),
                 "synced": dt.date.today().isoformat(), "exportedAt": export.get("exportedAt"),
                 "collections": [c["name"] for c in export.get("collections", [])],
                 "components": {pascal(c["name"]): c["id"] for c in export.get("components", []) if not c["name"].lower().startswith("icon")}},
        "color": {"themes": themes, "tokens": fams["color"]},
        "type": {"fonts": (previous.get("type") or {}).get("fonts", []),
                 "families": {k: f'"{v}", system-ui, sans-serif' for k, v in font_families.items()},
                 "cssVars": {k: f"--{font_vars[k]}" for k in font_families},
                 "groups": list(groups.values())},
    }
    for fam in ("spacing", "radius", "shadow", "motion", "breakpoint", "zindex", "typescale", "size", "opacity", "dimension"):
        if fams[fam]:
            tokens[fam] = {"tokens": fams[fam]}

    # Contrastes : une note d'usage qui cite un fond entre backticks (`surface`) est vérifiée dans chaque thème
    if palette:
        color_vals = {}
        for t in fams["color"]:
            color_vals[t["name"]] = t["value"]

        def lit(name, th, depth=0):
            v = color_vals.get(name)
            if v is None or depth > 10:
                return None
            x = v.get(th, v.get(first_theme)) if isinstance(v, dict) else v
            if isinstance(x, str) and x.startswith("{"):
                return lit(x[1:-1], th, depth + 1)
            return x
        for t in fams["color"]:
            usage = t.get("usage", "")
            # « … sur `fond` » : ce token est posé sur ce fond. « Porte `token` » : ce token est un fond
            # qui porte un texte ou une icône. Les fonds entre eux (bg, surface, subtle, survol…) ne sont pas vérifiés.
            is_ground = bool(re.search(r"(-bg-|-surface-|subtle|-overlay-|-selected$|-hover$|-pressed$|-scrim$)", t["name"]))
            grounds = [] if is_ground else re.findall(r"(?:sur|on)\s+`([A-Za-z0-9_.-]+)`", usage)
            carried = re.findall(r"(?:[Pp]orte|[Cc]arries)\s+`([A-Za-z0-9_.-]+)`", usage)
            is_text = any(k in t["name"] for k in ("text", "ink", "on-", "fg", "foreground", "content", "link", "price", "feedback", "stock", "accent"))
            need = 4.5 if is_text else 3.0
            for fg in carried:
                if fg in color_vals and fg != t["name"]:
                    for th in [x["id"] for x in themes]:
                        a, b = lit(fg, th), lit(t["name"], th)
                        if a and b and len(b) <= 7:
                            try:
                                r = palette.contrast(a, b)
                            except Exception:
                                continue
                            if r < 4.5:
                                report["contrast"].append(f"{fg} sur {t['name']} ({th}) : {r:.2f}:1 < 4.5:1")
            for g in grounds:
                if g not in color_vals or g == t["name"]:
                    continue
                for th in [x["id"] for x in themes]:
                    a, b = lit(t["name"], th), lit(g, th)
                    if not a or not b or len(b) > 7:
                        continue
                    try:
                        r = palette.contrast(a, b)
                    except Exception:
                        continue
                    if r < need:
                        report["contrast"].append(f"{t['name']} sur {g} ({th}) : {r:.2f}:1 < {need}:1")

    css = {"light": css_light, "themes": css_themes, "typo": typo_css}
    return tokens, css, report


def write_css(out, title, css, themes, motion_tokens):
    lines = [f"/* {title} — generated from tokens.json */",
             "/* Ne pas modifier à la main : changer la variable dans Figma, puis relancer build-ds-kit.py. */", "",
             ":root {", *css["light"], "}"]
    for th in themes[1:]:
        decl = css["themes"].get(th["id"], [])
        if decl:
            lines += ["", f'[data-theme="{th["id"]}"] {{', *decl, "}"]
            if th["id"] in ("dark", "sombre"):
                lines += ["", "@media (prefers-color-scheme: dark) {", '  :root:not([data-theme="light"]) {',
                          *["  " + d for d in decl], "  }", "}"]
    durations = [t for t in motion_tokens if t["value"].endswith("ms")]
    if durations:
        lines += ["", "@media (prefers-reduced-motion: reduce) {", "  :root {",
                  *[f"    --{t['name']}: 0ms;" for t in durations], "  }", "}"]
    open(os.path.join(out, "tokens.css"), "w", encoding="utf-8").write("\n".join(lines) + "\n")
    open(os.path.join(out, "typography.css"), "w", encoding="utf-8").write(
        f"/* {title} — generated from tokens.json : styles de texte */\n\n" + "\n\n".join(css["typo"]) + "\n")


def strip(name, *prefixes):
    for p in prefixes:
        if name.startswith(p):
            return name[len(p):]
    return name


def write_tailwind(out, tokens):
    def block(entries):
        return "{\n" + ",\n".join(f"        {json.dumps(k)}: {json.dumps(v)}" for k, v in entries) + "\n      }"
    # Seuls les tokens sémantiques (visibles dans Figma) deviennent des classes : les primitives restent internes.
    colors = [(strip(t["name"], "color-"), f"var(--{t['name']})") for t in tokens["color"]["tokens"] if not t.get("hiddenFromPicker")]
    spacing = [(strip(t["name"], "spacing-", "space-"), f"var(--{t['name']})") for t in tokens.get("spacing", {}).get("tokens", [])]
    radius = [(strip(t["name"], "radius-", "rounded-"), f"var(--{t['name']})") for t in tokens.get("radius", {}).get("tokens", [])]
    shadow = [(strip(t["name"], "shadow-", "elevation-"), f"var(--{t['name']})") for t in tokens.get("shadow", {}).get("tokens", [])]
    mot = tokens.get("motion", {}).get("tokens", [])
    dur = [(strip(t["name"], "motion-duration-", "duration-", "motion-"), f"var(--{t['name']})") for t in mot if t["value"].endswith("ms")]
    ease = [(strip(t["name"], "motion-easing-", "motion-ease-", "easing-", "ease-", "motion-"), f"var(--{t['name']})") for t in mot if not t["value"].endswith("ms")]
    fonts = [(k, [f"var({tokens['type'].get('cssVars', {}).get(k, '--font-' + k)})", "system-ui", "sans-serif"]) for k in tokens["type"]["families"]]
    screens = [(k, f"{v}px") for k, v in TW_SCREENS.items()]
    js = f"""// {tokens['name']} — generated from tokens.json
// Preset Tailwind : v3 (`presets: [require('./tailwind.preset.js')]`) ou v4 (`@config "./tailwind.preset.js";`).
// Les valeurs pointent vers les variables de tokens.css : importer tokens.css une fois, à la racine de l'app.
/** @type {{import('tailwindcss').Config}} */
module.exports = {{
  theme: {{
    screens: {block(screens)},
    extend: {{
      colors: {block(colors)},
      spacing: {block(spacing)},
      borderRadius: {block(radius)},
      boxShadow: {block(shadow)},
      fontFamily: {block(fonts)},
      transitionDuration: {block(dur)},
      transitionTimingFunction: {block(ease)}
    }}
  }}
}};
"""
    open(os.path.join(out, "tailwind.preset.js"), "w", encoding="utf-8").write(js)


def write_scss(out, tokens):
    lines = [f"// {tokens['name']} — generated from tokens.json",
             "// Variables Sass pointant vers les variables CSS de tokens.css (à importer aussi).", ""]
    for fam, v in tokens.items():
        if isinstance(v, dict) and "tokens" in v:
            for t in v["tokens"]:
                if t.get("hiddenFromPicker") or t.get("usage", "").startswith("[À SUPPRIMER"):
                    continue
                lines.append(f"${t['name']}: var(--{t['name']});")
    lines += ["", "// Breakpoints (mobile-first, min-width)", "$breakpoints: ("]
    lines += [f"  \"{n}\": {w}px," for n, w in BREAKPOINTS] + [");", "",
              "@mixin from($bp) { @media (min-width: map-get($breakpoints, $bp)) { @content; } }"]
    open(os.path.join(out, "_tokens.scss"), "w", encoding="utf-8").write("\n".join(lines) + "\n")


def write_dtcg(out, tokens, export):
    root = {}

    def put(path, node):
        cur = root
        parts = [p.strip() for p in path.split("/") if p.strip()]
        for p in parts[:-1]:
            cur = cur.setdefault(p, {})
            if "$value" in cur:  # collision groupe / token
                cur = cur.setdefault("_", {})
        cur[parts[-1] if parts else "token"] = node
    name_to_path = {t["name"]: t.get("figma", t["name"]).replace("/", ".") for fam in tokens.values() if isinstance(fam, dict) and "tokens" in fam for t in fam["tokens"]}
    first = tokens["color"]["themes"][0]["id"]
    for t in tokens["color"]["tokens"]:
        v = t["value"]
        main = v.get(first) if isinstance(v, dict) else v
        conv = (lambda x: "{" + name_to_path.get(x[1:-1], x[1:-1]) + "}" if isinstance(x, str) and x.startswith("{") else x)
        node = {"$type": "color", "$value": conv(main)}
        if t.get("usage"):
            node["$description"] = t["usage"]
        if isinstance(v, dict) and len(v) > 1:
            node["$extensions"] = {"modes": {k: conv(x) for k, x in v.items()}}
        put(t.get("figma", t["name"]), node)
    types = {"spacing": "dimension", "radius": "dimension", "breakpoint": "dimension", "size": "dimension",
             "dimension": "dimension", "typescale": "dimension", "opacity": "number", "zindex": "number", "shadow": "shadow"}
    for fam, ty in types.items():
        for t in tokens.get(fam, {}).get("tokens", []):
            node = {"$type": ty, "$value": t["value"]}
            if t.get("usage"):
                node["$description"] = t["usage"]
            put(t.get("figma", f"{fam}/{t['name']}"), node)
    for t in tokens.get("motion", {}).get("tokens", []):
        if t["value"].endswith("ms"):
            node = {"$type": "duration", "$value": t["value"]}
        else:
            m = re.match(r"cubic-bezier\(([^)]+)\)", t["value"])
            node = {"$type": "cubicBezier", "$value": [float(x) for x in m.group(1).split(",")]} if m else {"$type": "string", "$value": t["value"]}
        put(t.get("figma", f"motion/{t['name']}"), node)
    for g in tokens["type"]["groups"]:
        for s in g["styles"]:
            put("typography/" + s.get("figma", s["name"]), {"$type": "typography", "$value": {
                "fontFamily": tokens["type"]["families"].get(g["family"], g["family"]), "fontSize": s["fontSize"],
                "fontWeight": s["fontWeight"], "lineHeight": s["lineHeight"], "letterSpacing": s["letterSpacing"]}})
    open(os.path.join(out, "tokens.dtcg.json"), "w", encoding="utf-8").write(json.dumps(root, indent=2, ensure_ascii=False) + "\n")


STATE_PROPS = {"disabled": ("disabled", "boolean", "État désactivé (attribut natif disabled)."),
               "loading": ("loading", "boolean", "Action asynchrone en cours : désactive et affiche l'indicateur."),
               "error": ("invalid", "boolean", "Valeur invalide : aria-invalid et message d'erreur lié."),
               "invalid": ("invalid", "boolean", "Valeur invalide : aria-invalid et message d'erreur lié."),
               "readonly": ("readOnly", "boolean", "Lecture seule (distinct de disabled)."),
               "read-only": ("readOnly", "boolean", "Lecture seule (distinct de disabled)."),
               "selected": ("selected", "boolean", "Sélectionné (aria-selected / aria-pressed)."),
               "unavailable": ("unavailable", "boolean", "Option indisponible : non sélectionnable, annoncée (aria-disabled), pas seulement par la couleur."),
               "expanded": ("expanded", "boolean", "Déplié (aria-expanded sur le déclencheur)."),
               "checked": ("checked", "boolean", "Coché (aria-checked)."),
               "checked": ("checked", "boolean", "Coché."),
               "open": ("open", "boolean", "Ouvert (aria-expanded)."),
               "filled": (None, None, None)}
CSS_STATES = {"default": "", "hover": ":hover", "focus": ":focus-visible", "pressed": ":active", "active": ":active"}


def component_naming(comp, c):
    """Noms de code d'un composant pour les trois profils (convention Decade)."""
    block = "c-" + slug(re.sub(r"([a-z0-9])([A-Z])", r"\1-\2", comp))
    generic = re.compile(r"^(Frame|Group|Rectangle|Ellipse|Vector|Text|Line|Polygon|Star|Image|Auto layout)( \d+)?$")
    elements = [slug(a) for a in c.get("anatomy", []) if not re.match(r"^icon[/ -]", a, re.I) and not generic.match(a)]
    elements = list(dict.fromkeys(e for e in elements if e))
    modifiers, data_attrs, cva = [], [], {}
    for p in c.get("properties", []):
        if p["type"] != "VARIANT":
            continue
        pname = p["name"].strip().lower()
        if pname in ("state", "état", "etat", "status"):
            continue
        opts = [slug(o) for o in (p.get("options") or [])]
        default = slug(str(p.get("defaultValue", "")))
        key = camel(p["name"])
        cva[key] = {"options": opts, "default": default}
        for o in opts:
            if o == default:
                continue
            modifiers.append(f"{block}--{o}" if pname in ("variant", "variante", "type", "style") else f"{block}--{slug(pname)}-{o}")
            data_attrs.append(f'[data-{slug(pname)}="{o}"]')
    states = []
    for p in c.get("properties", []):
        if p["type"] == "VARIANT" and p["name"].strip().lower() in ("state", "état", "etat", "status"):
            states = [slug(o) for o in (p.get("options") or [])]
    return {"block": block, "elements": elements, "modifiers": modifiers, "dataAttributes": data_attrs,
            "states": states, "cva": cva, "cssModuleClasses": ["root"] + [camel(e) for e in elements]}


STATE_SELECTORS = {
    "hover": ("&:hover", ".root:hover", "hover:"),
    "focus": ("&:focus-visible", ".root:focus-visible", "focus-visible:"),
    "pressed": ("&:active", ".root:active", "active:"),
    "active": ("&:active", ".root:active", "active:"),
    "disabled": ("&:disabled,\n  &.is-disabled", ".root:disabled,\n.root[data-disabled]", "disabled:"),
    "loading": ("&.is-loading", ".root[data-loading]", "data-[loading]:"),
    "error": ("&.is-invalid,\n  &[aria-invalid=\"true\"]", ".root[aria-invalid=\"true\"]", "aria-invalid:"),
    "invalid": ("&.is-invalid,\n  &[aria-invalid=\"true\"]", ".root[aria-invalid=\"true\"]", "aria-invalid:"),
    "selected": ("&.is-selected,\n  &[aria-selected=\"true\"]", ".root[aria-selected=\"true\"]", "aria-selected:"),
    "open": ("&.is-open", ".root[data-state=\"open\"]", "data-[state=open]:"),
    "read-only": ("&.is-readonly,\n  &[readonly]", ".root[readonly]", "read-only:"),
    "filled": ("&.is-filled", ".root[data-filled]", "data-[filled]:"),
    "unavailable": ("&.is-unavailable,\n  &[aria-disabled=\"true\"]", ".root[aria-disabled=\"true\"]", "aria-disabled:"),
    "expanded": ("&.is-expanded,\n  &[aria-expanded=\"true\"]", ".root[aria-expanded=\"true\"]", "aria-expanded:"),
    "checked": ("&.is-checked,\n  &[aria-checked=\"true\"]", ".root[aria-checked=\"true\"]", "aria-checked:"),
}


def write_profile_skeletons(out, contract, tokens, targets, report):
    """Squelettes de code par profil. Créés s'ils n'existent pas, jamais écrasés (le code humain prime)."""
    created = []

    def create(path, text):
        if os.path.exists(path):
            return
        os.makedirs(os.path.dirname(path), exist_ok=True)
        open(path, "w", encoding="utf-8").write(text)
        created.append(os.path.relpath(path, out))

    for c in contract:
        n = c["naming"]
        head = f"{c['name']} — Figma {c['figma']['id']} · squelette généré par build-ds-kit.py, à compléter (jamais écrasé)"
        toks = ", ".join(c["tokens"]) or "—"
        if "cssmodules" in targets:
            L = [f"/* {head} */", f"/* Tokens utilisés dans Figma : {toks} */", "", ".root {", "}"]
            for st in n["states"]:
                if st in STATE_SELECTORS and st != "default":
                    sel = STATE_SELECTORS[st][1]
                    L += ["", f"{sel} {{"]
                    if st == "focus":
                        L += ["  outline: 2px solid var(--color-focus-ring, currentColor);", "  outline-offset: 2px;"]
                    L += ["}"]
            for da in n["dataAttributes"]:
                L += ["", f".root{da} {{", "}"]
            for cls in n["cssModuleClasses"][1:]:
                L += ["", f".{cls} {{", "}"]
            L += ["", "@media (prefers-reduced-motion: no-preference) {", "  .root {",
                  "    /* transitions : var(--motion-duration-fast) var(--motion-easing-out) */", "  }", "}"]
            create(os.path.join(out, "components", c["name"], f"{c['name']}.module.css"), "\n".join(L) + "\n")
        if "tailwind" in targets:
            var_lines = []
            for k, v in n["cva"].items():
                opts = ", ".join(f"'{o}': ''" for o in v["options"])
                var_lines.append(f"    {k}: {{ {opts} }},")
            defaults = ", ".join(f"{k}: '{v['default']}'" for k, v in n["cva"].items() if v["default"])
            st = [STATE_SELECTORS[x][2] for x in n["states"] if x in STATE_SELECTORS]
            slots = ", ".join(f"{camel(e)}: ''" for e in n["elements"])
            ts = [f"// {head}",
                  "// Classes Tailwind issues du preset du kit uniquement (tokens sémantiques), jamais de valeur arbitraire.",
                  f"// États à couvrir : {' '.join(st) or '—'}  ·  animations sous motion-safe:",
                  "import { cva, type VariantProps } from 'class-variance-authority';", "",
                  f"export const {camel(c['name'])} = cva('', {{", "  variants: {", *var_lines, "  },",
                  f"  defaultVariants: {{ {defaults} }},", "});", "",
                  f"export type {c['name']}Variants = VariantProps<typeof {camel(c['name'])}>;", "",
                  f"/** Parties du composant (calques nommés dans Figma). */",
                  f"export const {camel(c['name'])}Slots = {{ {slots} }} as const;", ""]
            create(os.path.join(out, "components", c["name"], f"{camel(c['name'])}.variants.ts"), "\n".join(ts))

    if "itcss" in targets:
        root = os.path.join(out, "scss")
        L = [f"// {tokens['name']} — generated from tokens.json (régénéré à chaque synchronisation)",
             "// ITCSS 1-settings : variables Sass vers les variables CSS de tokens.css.", ""]
        for fam, v in tokens.items():
            if isinstance(v, dict) and "tokens" in v:
                for t in v["tokens"]:
                    if t.get("hiddenFromPicker") or t.get("usage", "").startswith("[À SUPPRIMER"):
                        continue
                    L.append(f"${t['name']}: var(--{t['name']});")
        L += ["", "$breakpoints: ("] + [f"  \"{nm}\": {w}px," for nm, w in BREAKPOINTS] + [");", ""]
        os.makedirs(os.path.join(root, "1-settings"), exist_ok=True)
        open(os.path.join(root, "1-settings", "_settings.tokens.scss"), "w", encoding="utf-8").write("\n".join(L))
        focus = next((t["name"] for t in tokens["color"]["tokens"] if t["name"].startswith("color-focus")), None)
        focus_val = f"var(--{focus})" if focus else "currentColor"
        create(os.path.join(root, "2-tools", "_tools.mixins.scss"), "\n".join([
            "// ITCSS 2-tools : mixins (aucune sortie CSS).", '@use "sass:map";', '@use "../1-settings/settings.tokens" as *;', "",
            "@mixin mq-from($bp) {", "  @media (min-width: map.get($breakpoints, $bp)) { @content; }", "}", "",
            "@mixin focus-ring {", f"  outline: 2px solid {focus_val};", "  outline-offset: 2px;", "}", "",
            "@mixin visually-hidden {", "  position: absolute !important;", "  width: 1px;", "  height: 1px;", "  overflow: hidden;",
            "  clip: rect(0 0 0 0);", "  clip-path: inset(50%);", "  white-space: nowrap;", "}", "",
            "@mixin motion-safe {", "  @media (prefers-reduced-motion: no-preference) { @content; }", "}", ""]))
        create(os.path.join(root, "3-generic", "_generic.box-sizing.scss"), "\n".join([
            "// ITCSS 3-generic", "*,", "*::before,", "*::after {", "  box-sizing: border-box;", "}", "",
            "@media (prefers-reduced-motion: reduce) {", "  *,", "  *::before,", "  *::after {",
            "    animation-duration: 0.01ms !important;", "    animation-iteration-count: 1 !important;",
            "    transition-duration: 0.01ms !important;", "    scroll-behavior: auto !important;", "  }", "}", ""]))
        styles = {s["name"]: s for g in tokens["type"]["groups"] for s in g["styles"]}
        fam_of = {s["name"]: g["family"] for g in tokens["type"]["groups"] for s in g["styles"]}
        cssvar = tokens["type"].get("cssVars", {})

        def decl(sname, indent="  "):
            st = styles[sname]
            fv = cssvar.get(fam_of[sname], "--font-" + fam_of[sname])
            return [f"{indent}font-family: var({fv});", f"{indent}font-size: {st['fontSize']};", f"{indent}line-height: {st['lineHeight']};",
                    f"{indent}font-weight: {st['fontWeight']};", f"{indent}letter-spacing: {st['letterSpacing']};"]
        E = ["// ITCSS 4-elements : éléments HTML nus, branchés sur les styles de texte.", "",
             "body {", "  background: var(--color-bg-default, Canvas);", "  color: var(--color-text-primary, CanvasText);"]
        body = next((n for n in styles if n in ("body-m", "body-md", "body")), next((n for n in styles if n.startswith("body")), None))
        if body:
            E += decl(body)
        E += ["}"]
        for i in range(1, 5):
            h = next((n for n in styles if n in (f"heading-h{i}", f"h{i}", f"heading-{i}")), None)
            if h:
                E += ["", f"h{i} {{", *decl(h), "}"]
        create(os.path.join(root, "4-elements", "_elements.typography.scss"), "\n".join(E) + "\n")
        container = next((t["name"] for t in tokens.get("size", {}).get("tokens", []) if "container" in t["name"]), None)
        gutter = next((t["name"] for t in tokens.get("spacing", {}).get("tokens", []) if t["name"].endswith(("-md", "md"))), None)
        create(os.path.join(root, "5-objects", "_objects.layout.scss"), "\n".join([
            "// ITCSS 5-objects : structures de mise en page, sans décor.", "",
            ".o-container {", "  width: 100%;",
            f"  max-width: var(--{container});" if container else "  max-width: 1440px; // TODO : token size/container/max",
            "  margin-inline: auto;", f"  padding-inline: var(--{gutter});" if gutter else "  padding-inline: 16px; // TODO : token spacing", "}", "",
            ".o-stack > * + * {", f"  margin-block-start: var(--o-stack-space, var(--{gutter}));" if gutter else "  margin-block-start: var(--o-stack-space, 16px);", "}", ""]))
        U = ["// ITCSS 7-utilities : une responsabilité, !important assumé.", '@use "../2-tools/tools.mixins" as *;', "",
             ".u-visually-hidden {", "  @include visually-hidden;", "}"]
        for sname in styles:
            U += ["", f".u-text-{sname} {{", *[l.replace(";", " !important;") for l in decl(sname)], "}"]
        create(os.path.join(root, "7-utilities", "_utilities.text.scss"), "\n".join(U) + "\n")
        for c in contract:
            n = c["naming"]
            C = [f"// {c['name']} — Figma {c['figma']['id']} · squelette BEM généré, à compléter (jamais écrasé)",
                 f"// Tokens utilisés dans Figma : {', '.join(c['tokens']) or '—'}",
                 '@use "../2-tools/tools.mixins" as *;', "", f".{n['block']} {{", "  // styles de base (valeurs en var(--token) uniquement)"]
            for st in n["states"]:
                if st in STATE_SELECTORS:
                    sel = STATE_SELECTORS[st][0]
                    C += ["", f"  {sel} {{"] + (["    @include focus-ring;"] if st == "focus" else []) + ["  }"]
            for e in n["elements"]:
                C += ["", f"  &__{e} {{", "  }"]
            for m in n["modifiers"]:
                C += ["", f"  &{m[len(n['block']):]} {{", "  }"]
            C += ["", "  @include motion-safe {", "    // transitions : var(--motion-duration-fast) var(--motion-easing-out)", "  }", "}", ""]
            create(os.path.join(root, "6-components", f"_components.{n['block'][2:]}.scss"), "\n".join(C))
        parts = ["1-settings/settings.tokens", "2-tools/tools.mixins", "3-generic/generic.box-sizing", "4-elements/elements.typography",
                 "5-objects/objects.layout"]
        comps = sorted(f[1:-5] for f in os.listdir(os.path.join(root, "6-components")) if f.endswith(".scss")) if os.path.isdir(os.path.join(root, "6-components")) else []
        parts += [f"6-components/{x}" for x in comps] + ["7-utilities/utilities.text"]
        open(os.path.join(root, "main.scss"), "w", encoding="utf-8").write(
            f"// {tokens['name']} — point d'entrée ITCSS (régénéré). Importer aussi tokens.css avant.\n"
            + "".join(f'@use "{x}" as {x.split("/")[0][2:]}-{x.split(".", 1)[1]};\n' for x in parts))
    report["skeletons"] = created
    return created


DS_FAMILIES = {"color", "spacing", "radius", "size", "opacity", "font", "motion", "breakpoint", "typography", "shadow", "elevation", "z", "border"}
COLOR_ROLES = {"bg", "surface", "text", "icon", "border", "action", "feedback", "focus", "overlay", "commerce", "link", "brand"}
STATES = {"hover", "pressed", "focus", "disabled", "selected", "visited", "active"}
HUES = {"red", "green", "blue", "yellow", "orange", "purple", "pink", "violet", "teal", "cyan", "gray", "grey", "black", "white", "brown", "beige", "gold"}
SEG = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


def lint_names(export):
    issues = []
    colls = {c["id"]: c for c in export.get("collections", [])}
    for v in export.get("variables", []):
        nm = v["name"]
        segs = [x.strip() for x in nm.split("/")]
        primitive = (not v.get("scopes")) and ("primitive" in colls.get(v["collectionId"], {}).get("name", "").lower() or (len(segs) == 2 and segs[1].isdigit()))
        if len(segs) > 4:
            issues.append(f"`{nm}` : plus de 4 niveaux")
        bad = [x for x in segs if not SEG.match(x)]
        if bad:
            issues.append(f"`{nm}` : majuscules, espaces ou caractères interdits ({', '.join(bad)})")
        if primitive or (len(segs) == 1 and segs[0] in ("white", "black", "transparent")):
            if not ((len(segs) == 2 and segs[1].isdigit()) or (len(segs) == 1 and segs[0] in ("white", "black", "transparent"))):
                issues.append(f"`{nm}` : primitive attendue en teinte/palier (ex. brand/500)")
            continue
        fam = segs[0]
        if fam not in DS_FAMILIES:
            issues.append(f"`{nm}` : famille « {fam} » inconnue (attendu : {', '.join(sorted(DS_FAMILIES))})")
            continue
        if any(x.isdigit() for x in segs[1:]):
            issues.append(f"`{nm}` : valeur dans le nom (utiliser un nom de rôle ou de taille)")
        if fam == "color" and len(segs) > 1:
            role = segs[1][3:] if segs[1].startswith("on-") else segs[1]
            if role in HUES or any(x in HUES for x in segs[1:]):
                issues.append(f"`{nm}` : nom de teinte au niveau sémantique (nommer le rôle)")
            elif role not in COLOR_ROLES:
                issues.append(f"`{nm}` : rôle « {segs[1]} » inconnu (attendu : {', '.join(sorted(COLOR_ROLES))}, ou on-<rôle>)")
        st_pos = [i for i, x in enumerate(segs) if x in STATES and i >= 2]
        if st_pos and st_pos[-1] != len(segs) - 1:
            issues.append(f"`{nm}` : l'état doit être le dernier niveau")
    for c in export.get("components", []):
        if re.match(r"^icons?[/ -]", c["name"], re.I):
            if not re.match(r"^icon/[a-z0-9]+(-[a-z0-9]+)*$", c["name"]):
                issues.append(f"Icône `{c['name']}` : attendu icon/<nom-lucide>")
            continue
        if c.get("unnamedLayers"):
            issues.append(f"Composant `{c['name']}` : {c['unnamedLayers']} calque(s) non nommé(s) (Frame N…) dans l'anatomie")
        if c.get("duplicateLayers"):
            issues.append(f"Composant `{c['name']}` : calques en double {', '.join(sorted(set(c['duplicateLayers'])))}")
        for a in c.get("anatomy", []):
            if not re.match(r"^(icon/)?[a-z0-9]+(-[a-z0-9]+)*$", a) and not re.match(r"^[A-Z][A-Za-z0-9 ]*$", a):
                issues.append(f"Composant `{c['name']}` : calque « {a} » à nommer en kebab-case")
    for s in export.get("textStyles", []):
        g = s["name"].split("/")[0].strip()
        if g not in ("Display", "Heading", "Body", "Label", "Caption", "Overline", "Code"):
            issues.append(f"Style de texte `{s['name']}` : groupe attendu Display, Heading, Body, Label ou Caption")
    return issues


def write_components(out, export, tokens, file_url):
    comps_dir = os.path.join(out, "components")
    os.makedirs(comps_dir, exist_ok=True)
    var_names = {}
    for v in export.get("variables", []):
        n, _ = code_name(v)
        var_names[v["id"]] = n
    contract, dts, icons = [], [
        f"// {tokens['name']} — generated from tokens.json / figma-export.json",
        "// Contrat de props déduit des propriétés des composants Figma. Les états d'interaction",
        "// (hover, focus, pressed) sont des états CSS, pas des props.",
        "import type { ReactNode } from 'react';",
        "import type { LucideIcon } from 'lucide-react';", ""], []
    link = (lambda nid: f"{file_url.split('?')[0]}?node-id={nid.replace(':', '-')}" if file_url else "")
    for c in export.get("components", []):
        nm = c["name"].strip()
        if re.match(r"^icons?[/ -]", nm, re.I):
            lucide = re.sub(r"^icons?[/ -]+", "", nm, flags=re.I)
            icons.append({"figma": nm, "id": c["id"], "lucide": lucide, "react": pascal(lucide),
                          "import": f"import {{ {pascal(lucide)} }} from 'lucide-react'"})
            continue
        comp = pascal(nm.split("/")[-1])
        props, states, css_states = [], [], []
        for p in c.get("properties", []):
            pname = p["name"].strip()
            if p["type"] == "VARIANT" and pname.lower() in ("state", "état", "etat", "status"):
                for o in p.get("options") or []:
                    key = o.strip().lower()
                    states.append(o)
                    if key in STATE_PROPS and STATE_PROPS[key][0]:
                        pr = STATE_PROPS[key]
                        props.append({"name": pr[0], "ts": pr[1], "doc": pr[2], "default": "false", "from": f"State={o}"})
                    elif key in CSS_STATES:
                        css_states.append({"figma": o, "css": CSS_STATES[key] or "(repos)"})
                continue
            if p["type"] == "VARIANT":
                opts = [slug(o) for o in (p.get("options") or [])]
                props.append({"name": camel(pname), "ts": " | ".join(json.dumps(o) for o in opts) or "string",
                              "doc": f"Variante Figma « {pname} ».", "default": json.dumps(slug(str(p.get('defaultValue', ''))))})
            elif p["type"] == "BOOLEAN":
                props.append({"name": camel(pname), "ts": "boolean", "doc": f"Propriété Figma « {pname} ».", "default": json.dumps(p.get("defaultValue"))})
            elif p["type"] == "TEXT":
                props.append({"name": camel(pname) if camel(pname) != "label" else "children", "ts": "ReactNode",
                              "doc": f"Texte Figma « {pname} » (défaut : {p.get('defaultValue', '')!r}).", "default": None})
            elif p["type"] == "INSTANCE_SWAP":
                props.append({"name": camel(pname), "ts": "LucideIcon", "doc": f"Icône interchangeable « {pname} » (Lucide).", "default": None})
        seen, uniq = set(), []
        for p in props:
            if p["name"] not in seen:
                seen.add(p["name"])
                uniq.append(p)
        props = uniq
        used = sorted({var_names[i] for i in c.get("usesVariableIds", []) if i in var_names})
        entry = {"name": comp, "figma": {"name": nm, "id": c["id"], "key": c.get("key"), "type": c["type"],
                                         "variants": c.get("variantCount", 1), "link": link(c["id"])},
                 "description": c.get("description", ""), "props": [{k: p[k] for k in ("name", "ts", "default") if p.get(k) is not None} for p in props],
                 "states": states, "cssStates": css_states, "tokens": used,
                 "anatomy": c.get("anatomy", []),
                 "naming": component_naming(comp, c),
                 "code": {"path": None, "import": None, "baseUI": None, "codeConnect": False}}
        contract.append(entry)
        dts.append(f"/** {c.get('description') or nm} — Figma {c['id']} */")
        dts.append(f"export interface {comp}Props {{")
        for p in props:
            dts.append(f"  /** {p['doc']} */")
            dts.append(f"  {p['name']}?: {p['ts']};")
        dts.append("  className?: string;")
        dts.append("}")
        dts.append("")
        # README de composant : bloc auto régénéré, le reste est conservé
        d = os.path.join(comps_dir, comp)
        os.makedirs(d, exist_ok=True)
        rp = os.path.join(d, "README.md")
        auto = ["<!-- auto:start (régénéré par build-ds-kit.py, ne pas modifier) -->",
                f"**Figma** : `{nm}` · nœud `{c['id']}`" + (f" · [ouvrir]({link(c['id'])})" if link(c['id']) else "") + f" · {c.get('variantCount', 1)} variante(s)",
                "", "| Prop | Type | Défaut |", "|---|---|---|",
                *[f"| `{p['name']}` | `{p['ts']}` | {('`' + p['default'] + '`') if p.get('default') else '—'} |" for p in props],
                "", "**États d'interaction (CSS)** : " + (", ".join(f"{s['figma']} → `{s['css']}`" for s in css_states) or "—"),
                "", "**Tokens utilisés** : " + (", ".join(f"`{u}`" for u in used) or "—"),
                "<!-- auto:end -->"]
        auto_txt = "\n".join(auto)
        if os.path.exists(rp):
            txt = open(rp, encoding="utf-8").read()
            txt = re.sub(r"<!-- auto:start.*?<!-- auto:end -->", lambda _: auto_txt, txt, flags=re.S) if "<!-- auto:start" in txt else txt + "\n\n" + auto_txt + "\n"
        else:
            first = (c.get("description") or "").strip() or f"TODO : une phrase qui résume le rôle de {comp}."
            txt = (f"# {comp}\n\n{first}\n\n## Quand l'utiliser\n\nTODO\n\n## Ce que fournit le consommateur\n\n"
                   f"TODO : props, contenu (children), conteneur, données.\n\n## À faire / à éviter\n\n- TODO\n\n"
                   f"## Accessibilité\n\nTODO : rôle, nom accessible, clavier, états annoncés.\n\n## Contrat\n\n{auto_txt}\n")
        open(rp, "w", encoding="utf-8").write(txt)
    if icons:
        dts += ["/** Icônes du design system : utiliser le composant lucide-react du même nom. */",
                "export type DSIcon = " + " | ".join(json.dumps(i["lucide"]) for i in icons) + ";", ""]
    open(os.path.join(comps_dir, "index.d.ts"), "w", encoding="utf-8").write("\n".join(dts) + "\n")
    open(os.path.join(out, "components.json"), "w", encoding="utf-8").write(json.dumps({"components": contract}, indent=2, ensure_ascii=False) + "\n")
    open(os.path.join(out, "icons.json"), "w", encoding="utf-8").write(json.dumps({"library": "lucide", "icons": icons}, indent=2, ensure_ascii=False) + "\n")
    return contract, icons


def write_readme(out, tokens):
    p = os.path.join(out, "README.md")
    if os.path.exists(p):
        return False
    colors = tokens["color"]["tokens"]
    sem = [t for t in colors if not t.get("hiddenFromPicker")]
    lines = [
        "Règles d'usage du design system, écrites pour l'agent ou le développeur qui le consomme.",
        "Chaque règle nomme ses tokens. Compléter les TODO.", "",
        "## Rédaction", "", "- TODO : tutoiement ou vouvoiement, casse des titres et des boutons (verbe d'action), ton (voir le brief §4).", "",
        "## Couleur", "",
        *[f"- `{t['name']}` : {t['usage'] or 'TODO : où et sur quel fond (citer le fond entre backticks).'}" for t in sem[:40]],
        "", "## Typographie", "",
        *[f"- `{s['name']}` : {s.get('usage') or 'TODO usage.'}" for g in tokens["type"]["groups"] for s in g["styles"]],
        "", "## Espace, rayons, élévation", "",
        *[f"- `{t['name']}` ({t['value']}) : {t['usage'] or 'TODO'}" for fam in ("spacing", "radius", "shadow") for t in tokens.get(fam, {}).get("tokens", [])],
        "", "## Mouvement", "",
        *[f"- `{t['name']}` ({t['value']}) : {t['usage'] or 'TODO'}" for t in tokens.get("motion", {}).get("tokens", [])],
        "- Toujours respecter `prefers-reduced-motion` : tokens.css ramène les durées à 0 ms.", "",
        "## Iconographie", "", "- Lucide uniquement (`lucide-react`), trait de 2, tailles 16 / 20 / 24. Voir icons.json.", "",
        "## Breakpoints", "",
        "- Mobile S 320 · Mobile M 375 · Mobile L 425 · Tablet 768 · Laptop 1024 · Laptop L 1440 · 4K 2560 (mobile-first, `min-width`).", "",
        "## Consommer le kit", "",
        "1. Importer `tokens.css` puis `typography.css` une fois, à la racine de l'application.",
        "2. Selon la stack : Tailwind → `tailwind.preset.js` (`presets` en v3, `@config` en v4) ; Sass → `_tokens.scss` ; sinon les variables CSS suffisent.",
        "3. Typer les composants avec `components/index.d.ts` ; leur fiche est dans `components/<Composant>/README.md`.",
        "4. Ne jamais écrire une valeur en dur qui existe en token. Une valeur manquante se demande au design, elle ne s'invente pas.", "",
        "## Non synchronisé", "", "- TODO : polices (fichiers), modes non exportés, ce qui n'a pas pu être importé (voir sync-report.md).", ""]
    open(p, "w", encoding="utf-8").write("\n".join(lines))
    return True


def export_claude_ds(out, tokens, contract, target):
    """Prépare <target>/project/ au format de l'artefact Design System (claude.ai) : tokens.json réduit
    aux champs que la page lit (name, value, usage ; pas de famille motion), README et fiches composants.
    L'index project/design-system.json et la couverture restent à écrire selon le SKILL.md du type."""
    proj = os.path.join(target, "project")
    os.makedirs(os.path.join(proj, "components"), exist_ok=True)
    clean = lambda lst: [{"name": t["name"], "value": t["value"], "usage": t.get("usage", "")} for t in lst
                         if not t.get("usage", "").startswith("[À SUPPRIMER")]
    ds = {"name": tokens["name"], "version": tokens["version"], "meta": tokens["meta"],
          "color": {"themes": tokens["color"]["themes"], "tokens": clean(tokens["color"]["tokens"])},
          "type": {"fonts": tokens["type"].get("fonts", []), "families": tokens["type"]["families"],
                   "groups": [{"name": g["name"], "family": g["family"],
                               "styles": [{k: s[k] for k in ("name", "fontSize", "lineHeight", "fontWeight", "letterSpacing", "fontStyle") if k in s}
                                          for s in g["styles"]]} for g in tokens["type"]["groups"]]}}
    for fam in ("spacing", "radius", "shadow", "breakpoint"):
        if tokens.get(fam):
            ds[fam] = {"tokens": clean(tokens[fam]["tokens"])}
    json.dump(ds, open(os.path.join(proj, "tokens.json"), "w", encoding="utf-8"), indent=2, ensure_ascii=False)
    readme = os.path.join(out, "README.md")
    if os.path.exists(readme):
        open(os.path.join(proj, "README.md"), "w", encoding="utf-8").write(open(readme, encoding="utf-8").read())
    for c in contract:
        src = os.path.join(out, "components", c["name"], "README.md")
        if os.path.exists(src):
            d = os.path.join(proj, "components", c["name"])
            os.makedirs(d, exist_ok=True)
            open(os.path.join(d, "README.md"), "w", encoding="utf-8").write(open(src, encoding="utf-8").read())
    print(f"Dossier Design System claude.ai préparé : {proj} (reste : index et couverture, voir le SKILL.md du type).")


def diff(prev, cur):
    def flat(t):
        out = {}
        for fam, v in t.items():
            if isinstance(v, dict) and "tokens" in v:
                for x in v["tokens"]:
                    out[x["name"]] = json.dumps(x["value"], sort_keys=True)
        return out
    a, b = flat(prev), flat(cur)
    return ([k for k in b if k not in a], [k for k in b if k in a and a[k] != b[k]], [k for k in a if k not in b])


PROFILES = {"bem-itcss": "css,itcss,dtcg", "tailwind": "css,tailwind,dtcg", "css-modules": "css,cssmodules,dtcg", "css": "css,dtcg"}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("export")
    ap.add_argument("--out")
    ap.add_argument("--title")
    ap.add_argument("--file-url", dest="file_url")
    ap.add_argument("--profile", choices=sorted(PROFILES), default="css",
                    help="architecture CSS du projet (brief, tour 7b) : bem-itcss, tailwind, css-modules, css")
    ap.add_argument("--targets", default="",
                    help="sorties en plus du profil : tailwind, scss, itcss, cssmodules, dtcg")
    ap.add_argument("--claude-ds", dest="claude_ds",
                    help="dossier où préparer project/ pour un artefact Design System claude.ai (optionnel)")
    args = ap.parse_args()
    export = json.load(open(args.export, encoding="utf-8"))
    # Figma renvoie les descriptions échappées en HTML (« d&#39;achat ») : on les décode.
    import html as _html
    def _unescape(o):
        if isinstance(o, dict):
            return {k: (_html.unescape(v) if k == "description" and isinstance(v, str) else _unescape(v)) for k, v in o.items()}
        if isinstance(o, list):
            return [_unescape(x) for x in o]
        return o
    export = _unescape(export)
    # Composants de documentation des planches (`Doc / Header`, `Doc / Swatch`) : jamais dans le kit.
    export["components"] = [c for c in export.get("components", []) if not re.match(r"^Doc ?/", c.get("name", ""))]
    out = args.out or os.path.dirname(os.path.abspath(args.export))
    os.makedirs(out, exist_ok=True)
    tp = os.path.join(out, "tokens.json")
    previous = json.load(open(tp, encoding="utf-8")) if os.path.exists(tp) else {}
    if previous and not args.file_url:
        args.file_url = (previous.get("meta") or {}).get("file", "")
    tokens, css, report = build(export, args, previous)
    added, changed, removed = diff(previous, tokens) if previous else ([], [], [])
    # Les tokens supprimés dans Figma sont conservés (marqués) jusqu'à décision humaine
    for fam, v in previous.items():
        if isinstance(v, dict) and "tokens" in v:
            for t in v["tokens"]:
                if t["name"] in removed:
                    t2 = dict(t)
                    if not t2.get("usage", "").startswith("[À SUPPRIMER"):
                        t2["usage"] = ("[À SUPPRIMER ? absent de Figma] " + t2.get("usage", "")).strip()
                    tokens.setdefault(fam, {"tokens": []})["tokens"].append(t2)
    json.dump(tokens, open(tp, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
    write_css(out, tokens["name"], css, tokens["color"]["themes"], tokens.get("motion", {}).get("tokens", []))
    targets = {t.strip().lower() for t in (PROFILES[args.profile] + "," + args.targets).split(",") if t.strip()} | {"css"}
    if "tailwind" in targets:
        write_tailwind(out, tokens)
    if "scss" in targets:
        write_scss(out, tokens)
    if "dtcg" in targets:
        write_dtcg(out, tokens, export)
    tokens["meta"]["targets"] = sorted(targets)
    tokens["meta"]["profile"] = args.profile
    json.dump(tokens, open(tp, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
    contract, icons = write_components(out, export, tokens, args.file_url or "")
    json.dump({"profile": args.profile, "components": contract}, open(os.path.join(out, "components.json"), "w", encoding="utf-8"), indent=2, ensure_ascii=False)
    skeletons = write_profile_skeletons(out, contract, tokens, targets, report)
    naming_issues = lint_names(export)
    created_readme = write_readme(out, tokens)
    n_tok = sum(len(v["tokens"]) for v in tokens.values() if isinstance(v, dict) and "tokens" in v)
    rep = [f"# Rapport de synchronisation : {tokens['name']} v{tokens['version']}", "",
           f"- Source : Figma « {tokens['meta']['fileName']} » {tokens['meta']['file']}, exporté le {tokens['meta']['exportedAt']}",
           f"- {n_tok} tokens, {sum(len(g['styles']) for g in tokens['type']['groups'])} styles de texte, {len(contract)} composants, {len(icons)} icônes",
           f"- Thèmes : {', '.join(t['id'] for t in tokens['color']['themes'])}",
           "", "## Changements depuis la version précédente", "",
           f"- Ajoutés ({len(added)}) : " + (", ".join(f"`{x}`" for x in added) or "—"),
           f"- Modifiés ({len(changed)}) : " + (", ".join(f"`{x}`" for x in changed) or "—"),
           f"- **Absents de Figma, conservés et marqués** ({len(removed)}) : " + (", ".join(f"`{x}`" for x in removed) or "—"),
           "", "## À corriger dans Figma (P1 du contrat de handoff)", "",
           f"- Variables sans code syntax WEB (nom déduit) : {len(report['derivedNames'])}" + ("".join(f"\n  - {x}" for x in report['derivedNames'][:30])),
           f"- Variables en ALL_SCOPES : {len(report['allScopes'])}" + ("".join(f"\n  - {x}" for x in report['allScopes'][:30])),
           f"- Collisions de noms : {len(report['collisions'])}" + ("".join(f"\n  - {x}" for x in report['collisions'])),
           "", "## Nommage non conforme (convention Decade, P2 ; P1 si la correspondance code casse)", "",
           *([f"- {x}" for x in naming_issues[:60]] or ["- Aucun écart."]),
           "", f"## Squelettes de code (profil {args.profile})", "",
           *([f"- créé : `{x}`" for x in skeletons] or ["- Aucun nouveau fichier (les fichiers existants ne sont jamais écrasés)."]),
           "", "## À compléter", "",
           f"- Tokens sans note d'usage : {len(report['noUsage'])}" + ("".join(f"\n  - `{x}`" for x in report['noUsage'][:40])),
           f"- Composants sans description : " + (", ".join(c['name'] for c in contract if not c['description']) or "—"),
           f"- README.md {'créé : compléter les TODO' if created_readme else 'existant : conservé, vérifier qu’il reste à jour'}",
           "", "## Contrastes (notes d'usage qui citent un fond)", "",
           *([f"- ❌ {x}" for x in report["contrast"]] or ["- Aucun échec détecté (seules les paires citées dans les notes sont vérifiées)."]),
           "", "## Non exporté", "",
           f"- Variables ignorées : " + (", ".join(report['skipped']) or "—"),
           f"- Easings à ressort (non exprimables en CSS) : " + (", ".join(report['springs']) or "—"),
           "- Fichiers de police : à ajouter dans `fonts/` et dans `tokens.json` `type.fonts`."]
    open(os.path.join(out, "sync-report.md"), "w", encoding="utf-8").write("\n".join(rep) + "\n")
    if args.claude_ds:
        export_claude_ds(out, tokens, contract, args.claude_ds)
    print(f"Kit écrit dans {out} : {n_tok} tokens, {len(contract)} composants, {len(icons)} icônes. Voir sync-report.md.")


if __name__ == "__main__":
    main()
