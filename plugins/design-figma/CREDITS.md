# Crédits et sources

Les standards de qualité de ce plugin **reformulent et adaptent à Figma** des principes publiés par les
projets ci-dessous. Aucun fichier de ces projets n'est redistribué ici.

| Projet | Auteur | Licence | Ce qui a inspiré design-figma |
|---|---|---|---|
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | nextlevelbuilder | MIT | Style déterminé par le type de produit et le secteur, anti-patterns par secteur, règles classées par priorité (accessibilité, interactions tactiles, formulaires, navigation, animation, graphiques), checklist avant livraison |
| [Impeccable](https://github.com/pbakaus/impeccable) | Paul Bakaus | Apache 2.0 | Marqueurs d'une interface « générée par IA », couleur en OKLCH et neutres teintés, principes de typographie, d'espace et de mouvement, critique notée et audit classé de P0 à P3, test « IA générique » |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) | Leonxlnx | MIT | Nature de l'activité qui décide des effets, une section par écran, bords égaux, produit en grand et une image par section, tics de rédaction des modèles, survols et « moments ». Reformulé dans `taste-rules.md` (relu : `tasteskill` 2.5.1, commit `952435f`, 1er décembre 2026). Le skill lui-même s'installe à part (`npx skills add Leonxlnx/taste-skill`) |
| [frontend-design](https://github.com/anthropics/claude-plugins-official) | Anthropic | voir le dépôt | À l'origine d'Impeccable ; recommandé côté code |

## Icônes

| Projet | Licence | Usage dans design-figma |
|---|---|---|
| [Lucide](https://lucide.dev) (© Lucide Icons and Contributors) | ISC | Famille d'icônes par défaut. Elle est téléchargée à la demande depuis npm (`lucide-static`) et n'est pas redistribuée dans le plugin. |
| [Feather](https://github.com/feathericons/feather) (© 2013-present Cole Bemis) | MIT | Une partie des icônes Lucide en dérive (la liste figure dans la licence Lucide). |

Les deux licences, ISC et MIT, autorisent l'usage, la modification et la distribution, y compris
commerciale, à condition de conserver la mention de copyright et de permission
(`python3 scripts/lucide.py license`). Lucide n'inclut pas de logos de marque : utiliser les assets
officiels des marques concernées.

## Références d'accessibilité

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) (W3C)
- [RGAA 4.1.2](https://accessibilite.numerique.gouv.fr/) (DINUM)
- European Accessibility Act : directive (UE) 2019/882

## Références de méthode

- *I Built a Design Team of AI Agents*, UI Collective (vidéo, novembre 2026)
- *How I built a UX team with Claude Code agent teams*, Vadim
- designpowers, MC Dean
- 10 heuristiques d'utilisabilité, Jakob Nielsen (NN/g)
- Espace de couleur OKLab / OKLCH, Björn Ottosson (formules utilisées dans `palette.py`)
