#!/usr/bin/env python3
"""
palette.py : gammes OKLCH, neutres teintés et contrastes WCAG pour le plugin design-figma.

Bibliothèque standard uniquement (Python 3.8+).

Usage :
  python3 palette.py ramp <hex> [--name brand] [--json]
      Gamme 50→950 en OKLCH à partir d'une couleur de marque (teinte et chroma conservées,
      luminosité régulière, chroma ramenée dans le gamut sRGB).
  python3 palette.py neutral <hex-ou-teinte> [--chroma 0.01] [--name neutral] [--json]
      Gamme de neutres teintés dans la teinte donnée (hex de marque ou angle en degrés).
  python3 palette.py contrast <fg> <bg> [--usage text|large|non-text]
      Ratio de contraste WCAG 2.x. fg peut être #RRGGBBAA : il est alors composé sur bg
      (utile pour les voiles et les textes semi-transparents).
  python3 palette.py check <paires.json> [--json]
      Vérifie un lot de paires. Format :
      [{"label": "Corps sur fond", "fg": "#1F2933", "bg": "#FFFFFF", "usage": "text"}, ...]
      usage : text (4,5:1), large (3:1), non-text (3:1). Code de sortie 1 si une paire échoue.
  python3 palette.py convert <hex>
      Affiche OKLCH, RGB 0–1 (format Figma) et luminance relative.

Avec --json, les gammes sont émises avec le RGB 0–1 attendu par la Plugin API Figma.
"""
import json
import math
import sys

STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
# Luminosité OKLCH cible par palier : pas réguliers, extrémités utilisables pour les fonds et le texte.
LIGHTNESS = [0.975, 0.935, 0.875, 0.795, 0.705, 0.620, 0.535, 0.455, 0.380, 0.300, 0.230]
THRESHOLDS = {"text": 4.5, "large": 3.0, "non-text": 3.0}


# ---------- conversions ----------

def parse_hex(h):
    h = h.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) not in (6, 8):
        raise ValueError(f"Couleur hex invalide : #{h}")
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    a = int(h[6:8], 16) / 255 if len(h) == 8 else 1.0
    return (r, g, b), a


def to_hex(rgb):
    return "#" + "".join(f"{round(max(0.0, min(1.0, c)) * 255):02X}" for c in rgb)


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def linear_to_srgb(c):
    return 12.92 * c if c <= 0.0031308 else 1.055 * (c ** (1 / 2.4)) - 0.055


def rgb_to_oklab(rgb):
    r, g, b = (srgb_to_linear(c) for c in rgb)
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l_, m_, s_ = (math.copysign(abs(v) ** (1 / 3), v) for v in (l, m, s))
    return (
        0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
        1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
        0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_,
    )


def oklab_to_linear(lab):
    L, a, b = lab
    l_ = L + 0.3963377774 * a + 0.2158037573 * b
    m_ = L - 0.1055613458 * a - 0.0638541728 * b
    s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l, m, s = l_ ** 3, m_ ** 3, s_ ** 3
    return (
        4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
    )


def rgb_to_oklch(rgb):
    L, a, b = rgb_to_oklab(rgb)
    C = math.hypot(a, b)
    H = math.degrees(math.atan2(b, a)) % 360
    return L, C, H


def oklch_to_linear(L, C, H):
    h = math.radians(H)
    return oklab_to_linear((L, C * math.cos(h), C * math.sin(h)))


def in_gamut(lin, eps=1e-6):
    return all(-eps <= c <= 1 + eps for c in lin)


def oklch_to_rgb(L, C, H):
    """Convertit en sRGB en réduisant la chroma jusqu'à entrer dans le gamut (teinte et luminosité gardées)."""
    lin = oklch_to_linear(L, C, H)
    if not in_gamut(lin):
        lo, hi = 0.0, C
        for _ in range(40):
            mid = (lo + hi) / 2
            if in_gamut(oklch_to_linear(L, mid, H)):
                lo = mid
            else:
                hi = mid
        C = lo
        lin = oklch_to_linear(L, C, H)
    rgb = tuple(linear_to_srgb(max(0.0, min(1.0, c))) for c in lin)
    return rgb, C


# ---------- WCAG ----------

def luminance(rgb):
    r, g, b = (srgb_to_linear(c) for c in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def composite(fg, alpha, bg):
    return tuple(alpha * f + (1 - alpha) * b for f, b in zip(fg, bg))


def contrast(fg_hex, bg_hex):
    fg, a = parse_hex(fg_hex)
    bg, bg_a = parse_hex(bg_hex)
    if bg_a < 1:
        raise ValueError("Le fond doit être opaque : composez-le d'abord sur son propre fond.")
    if a < 1:
        fg = composite(fg, a, bg)
    l1, l2 = sorted((luminance(fg), luminance(bg)), reverse=True)
    return (l1 + 0.05) / (l2 + 0.05)


# ---------- gammes ----------

def chroma_curve(i, n):
    """Chroma pleine au centre de la gamme, atténuée vers les extrémités claires et foncées."""
    x = i / (n - 1)
    return 0.35 + 0.65 * math.sin(math.pi * x) ** 0.6


def build_ramp(H, C_peak, name):
    out = []
    for i, (step, L) in enumerate(zip(STEPS, LIGHTNESS)):
        target_c = C_peak * chroma_curve(i, len(STEPS))
        rgb, c = oklch_to_rgb(L, target_c, H)
        hx = to_hex(rgb)
        out.append({
            "token": f"{name}/{step}",
            "hex": hx,
            "oklch": f"oklch({L * 100:.1f}% {c:.3f} {H:.1f})",
            "figma_rgb": {k: round(v, 4) for k, v in zip("rgb", parse_hex(hx)[0])},
            "on_white": round(contrast(hx, "#FFFFFF"), 2),
            "on_black": round(contrast(hx, "#000000"), 2),
        })
    return out


def print_ramp(ramp, as_json, note=None):
    if as_json:
        print(json.dumps(ramp, indent=2, ensure_ascii=False))
        return
    if note:
        print(note)
    print(f"{'token':<16}{'hex':<10}{'oklch':<28}{'/blanc':>8}{'/noir':>8}")
    for r in ramp:
        print(f"{r['token']:<16}{r['hex']:<10}{r['oklch']:<28}{r['on_white']:>8}{r['on_black']:>8}")
    print("\nRepères : texte ≥ 4,5 sur son fond ; éléments non textuels et texte large ≥ 3.")


# ---------- CLI ----------

def opt(args, flag, default=None):
    if flag in args:
        i = args.index(flag)
        return args[i + 1]
    return default


def main(argv):
    if len(argv) < 2 or argv[1] in ("-h", "--help"):
        print(__doc__)
        return 0
    cmd, args = argv[1], argv[2:]
    as_json = "--json" in args

    if cmd == "ramp":
        L, C, H = rgb_to_oklch(parse_hex(args[0])[0])
        name = opt(args, "--name", "brand")
        ramp = build_ramp(H, max(C, 0.02), name)
        closest = min(ramp, key=lambda r: abs(float(r["oklch"].split("(")[1].split("%")[0]) / 100 - L))
        note = (f"Couleur source {args[0].upper()} = oklch({L * 100:.1f}% {C:.3f} {H:.1f}) ; "
                f"palier le plus proche : {closest['token']}. Pour garder la couleur exacte de la "
                f"charte, remplacez ce palier par la valeur source.\n")
        print_ramp(ramp, as_json, note)
        return 0

    if cmd == "neutral":
        src = args[0]
        if src.startswith("#"):
            _, _, H = rgb_to_oklch(parse_hex(src)[0])
        else:
            H = float(src)
        chroma = float(opt(args, "--chroma", "0.01"))
        name = opt(args, "--name", "neutral")
        ramp = []
        for step, L in zip(STEPS, LIGHTNESS):
            rgb, c = oklch_to_rgb(L, chroma, H)
            hx = to_hex(rgb)
            ramp.append({
                "token": f"{name}/{step}", "hex": hx,
                "oklch": f"oklch({L * 100:.1f}% {c:.3f} {H:.1f})",
                "figma_rgb": {k: round(v, 4) for k, v in zip("rgb", parse_hex(hx)[0])},
                "on_white": round(contrast(hx, "#FFFFFF"), 2),
                "on_black": round(contrast(hx, "#000000"), 2),
            })
        print_ramp(ramp, as_json, f"Neutres teintés : teinte {H:.1f}°, chroma {chroma}.\n")
        return 0

    if cmd == "contrast":
        fg, bg = args[0], args[1]
        usage = opt(args, "--usage", "text")
        ratio = contrast(fg, bg)
        need = THRESHOLDS[usage]
        ok = ratio >= need
        print(f"{fg} sur {bg} : {ratio:.2f}:1 ; seuil {usage} {need}:1 → {'OK' if ok else 'ÉCHEC'}")
        if usage == "text":
            print(f"  texte large (3:1) : {'OK' if ratio >= 3 else 'ÉCHEC'} ; AAA (7:1) : {'OK' if ratio >= 7 else 'non'}")
        return 0 if ok else 1

    if cmd == "check":
        with open(args[0], encoding="utf-8") as f:
            pairs = json.load(f)
        results, failed = [], 0
        for p in pairs:
            usage = p.get("usage", "text")
            ratio = contrast(p["fg"], p["bg"])
            ok = ratio >= THRESHOLDS[usage]
            failed += 0 if ok else 1
            results.append({**p, "usage": usage, "ratio": round(ratio, 2),
                            "threshold": THRESHOLDS[usage], "ok": ok})
        if as_json:
            print(json.dumps(results, indent=2, ensure_ascii=False))
        else:
            print("| Paire | Texte | Fond | Usage | Ratio | Seuil | OK |")
            print("|---|---|---|---|---|---|---|")
            for r in results:
                print(f"| {r.get('label', '')} | {r['fg']} | {r['bg']} | {r['usage']} | "
                      f"{r['ratio']}:1 | {r['threshold']}:1 | {'✅' if r['ok'] else '❌'} |")
            print(f"\n{len(results) - failed}/{len(results)} paires conformes.")
        return 0 if failed == 0 else 1

    if cmd == "convert":
        rgb, a = parse_hex(args[0])
        L, C, H = rgb_to_oklch(rgb)
        print(f"{args[0].upper()} → oklch({L * 100:.1f}% {C:.3f} {H:.1f})")
        print(f"Figma RGB 0–1 : r={rgb[0]:.4f} g={rgb[1]:.4f} b={rgb[2]:.4f}" + (f" a={a:.3f}" if a < 1 else ""))
        print(f"Luminance relative : {luminance(rgb):.4f}")
        return 0

    print(f"Commande inconnue : {cmd}\n")
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
