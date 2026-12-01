#!/usr/bin/env python3
"""
lucide.py : récupère les icônes Lucide (https://lucide.dev, licence ISC) pour les importer dans Figma.

Les icônes ne sont pas embarquées dans le plugin : elles sont téléchargées à la demande depuis le
registre npm (paquet officiel `lucide-static`) et mises en cache localement.

Usage :
  python3 lucide.py fetch [--version 1.70.0]
      Télécharge lucide-static (npm pack) dans le cache. Sans version : la dernière publiée.
  python3 lucide.py search <mot-clé> [<mot-clé> ...] [--limit 15]
      Cherche par nom et par tags (en anglais : cart, user, search…).
  python3 lucide.py svg <nom>
      Affiche le SVG nettoyé, prêt pour figma.createNodeFromSvg().
  python3 lucide.py bundle <nom1,nom2,... | nom1 nom2 ...> [--out icons.json]
      Produit un JSON {nom: svg} à coller dans le code passé à use_figma.
      Signale les noms inconnus et les icônes dérivées de Feather (licence MIT en plus de l'ISC).
  python3 lucide.py license
      Affiche la mention de licence à reporter (page Handoff de Figma, mentions tierces du code).
  python3 lucide.py react <nom>
      Donne le nom du composant lucide-react correspondant (shopping-cart → ShoppingCart).

Cache : $DESIGN_FIGMA_CACHE, sinon ~/.cache/design-figma/lucide/<version>/
"""
import json
import os
import re
import subprocess
import sys
import tarfile
import tempfile

CACHE_ROOT = os.environ.get("DESIGN_FIGMA_CACHE", os.path.expanduser("~/.cache/design-figma/lucide"))


def opt(args, flag, default=None):
    if flag in args:
        i = args.index(flag)
        return args[i + 1]
    return default


def installed_versions():
    if not os.path.isdir(CACHE_ROOT):
        return []
    return sorted(v for v in os.listdir(CACHE_ROOT) if os.path.isdir(os.path.join(CACHE_ROOT, v, "icons")))


def pkg_dir(version=None):
    versions = installed_versions()
    if version:
        return os.path.join(CACHE_ROOT, version) if version in versions else None
    return os.path.join(CACHE_ROOT, versions[-1]) if versions else None


def fetch(version=None):
    spec = f"lucide-static@{version}" if version else "lucide-static"
    with tempfile.TemporaryDirectory() as tmp:
        try:
            out = subprocess.run(["npm", "pack", spec, "--silent"], cwd=tmp, capture_output=True,
                                 text=True, timeout=180, check=True).stdout.strip().splitlines()[-1]
        except FileNotFoundError:
            sys.exit("npm introuvable. Alternative : plugin Figma officiel « Lucide Icons » "
                     "(figma.com/community/plugin/939567362549682242).")
        except subprocess.CalledProcessError as e:
            sys.exit(f"Échec du téléchargement depuis npm : {e.stderr.strip()[:400]}\n"
                     "Alternative : plugin Figma officiel « Lucide Icons ».")
        ver = re.search(r"lucide-static-(.+)\.tgz", out).group(1)
        dest = os.path.join(CACHE_ROOT, ver)
        os.makedirs(dest, exist_ok=True)
        with tarfile.open(os.path.join(tmp, out)) as tar:
            members = [m for m in tar.getmembers()
                       if m.name.startswith("package/icons/") or m.name in (
                           "package/LICENSE", "package/tags.json", "package/package.json")]
            for m in members:
                if not m.isfile():
                    continue
                m.name = m.name[len("package/"):]
                try:
                    tar.extract(m, dest, filter="data")
                except TypeError:  # Python < 3.12
                    tar.extract(m, dest)
    print(f"lucide-static {ver} en cache : {dest} ({len(os.listdir(os.path.join(dest, 'icons')))} icônes)")
    return dest


def require_pkg(args):
    d = pkg_dir(opt(args, "--version"))
    if not d:
        d = fetch(opt(args, "--version"))
    return d


def clean_svg(raw):
    """Supprime commentaires et classes ; remplace currentColor (non interprété par Figma) par du noir,
    la couleur étant ensuite liée à une variable dans Figma."""
    raw = re.sub(r"<!--.*?-->", "", raw, flags=re.S)
    raw = raw.replace("currentColor", "#000000")
    raw = re.sub(r'\s*class="[^"]*"', "", raw)
    raw = re.sub(r"\s+", " ", raw).replace("> <", "><").strip()
    return raw


def feather_names(d):
    text = open(os.path.join(d, "LICENSE"), encoding="utf-8").read()
    m = re.search(r"derived from the Feather project:\s*(.+?)\n\s*\n", text, flags=re.S)
    return set(n.strip() for n in m.group(1).split(",")) if m else set()


def to_pascal(name):
    return "".join(p[:1].upper() + p[1:] for p in re.split(r"[-_]", name) if p)


def main(argv):
    if len(argv) < 2 or argv[1] in ("-h", "--help"):
        print(__doc__)
        return 0
    cmd, args = argv[1], argv[2:]

    if cmd == "fetch":
        fetch(opt(args, "--version"))
        return 0

    if cmd == "react":
        print(f"import {{ {to_pascal(args[0])} }} from 'lucide-react'")
        return 0

    d = require_pkg(args)
    icons_dir = os.path.join(d, "icons")

    if cmd == "search":
        limit = int(opt(args, "--limit", "15"))
        words = [w.lower() for w in args if not w.startswith("--") and w != opt(args, "--limit")
                 and w != opt(args, "--version")]
        tags = json.load(open(os.path.join(d, "tags.json"), encoding="utf-8"))
        scored = []
        for name in (f[:-4] for f in os.listdir(icons_dir) if f.endswith(".svg")):
            t = [x.lower() for x in tags.get(name, [])]
            score = sum(3 if w == name else 2 if w in name.split("-") else 1 if any(w in x for x in t) or w in name else 0
                        for w in words)
            if score:
                scored.append((-score, name))
        for _, name in sorted(scored)[:limit]:
            print(f"{name:<28} {', '.join(tags.get(name, [])[:6])}")
        if not scored:
            print("Aucun résultat. Les tags sont en anglais : essayer cart, user, heart, search…")
        return 0

    if cmd == "svg":
        path = os.path.join(icons_dir, f"{args[0]}.svg")
        if not os.path.exists(path):
            sys.exit(f"Icône inconnue : {args[0]} (voir `search`).")
        print(clean_svg(open(path, encoding="utf-8").read()))
        return 0

    if cmd == "bundle":
        # Noms séparés par des virgules et/ou des espaces : « heart,x » ou « heart x ».
        raw = []
        for a in args:
            if a.startswith("--"):
                break
            raw.append(a)
        names = [n.strip() for a in raw for n in a.split(",") if n.strip()]
        feather = feather_names(d)
        out, missing = {}, []
        for n in names:
            p = os.path.join(icons_dir, f"{n}.svg")
            if os.path.exists(p):
                out[n] = clean_svg(open(p, encoding="utf-8").read())
            else:
                missing.append(n)
        payload = json.dumps(out, ensure_ascii=False)
        dest = opt(args, "--out")
        if dest:
            open(dest, "w", encoding="utf-8").write(payload)
            print(f"{len(out)} icônes écrites dans {dest}")
        else:
            print(payload)
        if missing:
            print(f"Inconnues : {', '.join(missing)}", file=sys.stderr)
        fd = sorted(set(out) & feather)
        if fd:
            print(f"Dérivées de Feather (mention MIT en plus de l'ISC) : {', '.join(fd)}", file=sys.stderr)
        return 1 if missing else 0

    if cmd == "license":
        ver = json.load(open(os.path.join(d, "package.json"), encoding="utf-8"))["version"]
        print(f"Icônes : Lucide v{ver} (https://lucide.dev), licence ISC, "
              "© Lucide Icons and Contributors. Certaines icônes dérivent de Feather, "
              "licence MIT, © 2013-present Cole Bemis.\n")
        print(open(os.path.join(d, "LICENSE"), encoding="utf-8").read())
        return 0

    print(f"Commande inconnue : {cmd}\n{__doc__}")
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
