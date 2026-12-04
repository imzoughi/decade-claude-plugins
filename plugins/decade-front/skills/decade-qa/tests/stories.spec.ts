/* eslint-disable @typescript-eslint/no-explicit-any */
// Decade : joue chaque story Storybook comme un test (rendu, fonction play, accessibilité axe, débordement),
// en clair et en sombre, à la plus petite et à la plus grande largeur de decade.config.json.
// Copié par /build-front dans tests/. Ne pas modifier dans le projet : les règles viennent du plugin.
//
//   npm run test:stories                    toutes les stories
//   npm run test:stories -- -g "Drawer"     les stories d'un composant (filtre sur le titre)
//   Windows PowerShell : npx playwright test tests/stories.spec.ts -g "Drawer"  (PowerShell avale le « -- » de npm)
//
// Rapide : une page par processus de test, réutilisée d'une story à l'autre (cache du navigateur), et une seule
// ouverture par story. Le rendu, la fonction play et axe de Storybook tournent à l'ouverture (clair, plus petite
// largeur) ; les autres combinaisons (sombre, grande largeur) changent le thème et la largeur sur place, puis
// rejouent axe et le débordement sans recharger.
//
// Étiquette @stories : `npm run test:ui` les exclut (`playwright test --grep-invert @stories`), sinon chaque parcours
// de page rejouerait toutes les stories.
//
// Storybook doit tourner (npm run storybook). Sinon le test échoue tout de suite avec « STORYBOOK INJOIGNABLE » :
// le contrôleur QA rend alors le verdict BLOQUÉ, jamais VERT.
import { test as base, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const SB = process.env.STORYBOOK_URL ?? 'http://localhost:6006';
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

// Une page par processus de test, gardée d'une story à l'autre.
const test = base.extend<object, { sb: Page }>({
  sb: [
    async ({ browser }, use) => {
      const context = await browser.newContext();
      const page = await context.newPage();
      await use(page);
      await context.close();
    },
    { scope: 'worker' },
  ],
});
// 90 s par story : au premier passage, Storybook (Vite) compile chaque story à la demande.
test.describe.configure({ mode: 'parallel', timeout: 90_000 });

type Entry = { id: string; title: string; name: string; type: string; tags?: string[] };

function config(): { breakpoints?: number[] } {
  try {
    return JSON.parse(readFileSync('decade.config.json', 'utf8'));
  } catch {
    return {};
  }
}

function storyIndex(): { entries: Entry[] } | null {
  // Lecture synchrone : Playwright doit connaître la liste des tests avant de les lancer.
  const script = `fetch(${JSON.stringify(SB + '/index.json')}).then(r => r.ok ? r.text() : Promise.reject(r.status)).then(t => process.stdout.write(t), () => process.exit(2))`;
  try {
    return JSON.parse(execFileSync(process.execPath, ['-e', script], { encoding: 'utf8', timeout: 15000 }));
  } catch {
    return null;
  }
}

const bp = (config().breakpoints ?? [375, 768, 1024, 1440]).slice().sort((a, b) => a - b);
const LARGEURS = [...new Set([bp[0], bp[bp.length - 1]])];
const THEMES = ['light', 'dark'];
const index = storyIndex();

if (!index) {
  test('STORYBOOK INJOIGNABLE', { tag: '@stories' }, () => {
    throw new Error(`Storybook ne répond pas sur ${SB}. Lance « npm run storybook » et laisse-le ouvert, puis relance. Verdict : BLOQUÉ.`);
  });
} else {
  const stories = Object.values(index.entries).filter((e) => e.type === 'story' && !(e.tags ?? []).includes('skip-test'));
  for (const s of stories) {
    test(`${s.title} › ${s.name}`, { tag: '@stories' }, async ({ sb }) => {
      const problemes = await jouer(sb, s.id);
      expect(problemes, problemes.join('\n')).toEqual([]);
    });
  }
}

// L’écoute des événements de Storybook est installée une seule fois par page.
const pretes = new WeakSet<Page>();

async function jouer(page: Page, id: string): Promise<string[]> {
  const problemes: string[] = [];
  const surErreur = (e: Error) => problemes.push(`erreur JavaScript : ${e.message}`);
  page.on('pageerror', surErreur);
  try {
    // 1. Ouverture : clair, plus petite largeur. Rendu, fonction play et axe de Storybook.
    await page.setViewportSize({ width: LARGEURS[0], height: 900 });
    if (!pretes.has(page)) {
      pretes.add(page);
      await page.addInitScript(() => {
      const w = window as any;
      w.__decade = { evenements: [] };
      let canal: any;
      Object.defineProperty(w, '__STORYBOOK_ADDONS_CHANNEL__', {
        configurable: true,
        get: () => canal,
        set: (v) => {
          canal = v;
          const emit = v.emit.bind(v);
          v.emit = (nom: string, ...args: unknown[]) => {
            if (/^(playFunctionThrewException|storyThrewException|storyErrored|storyMissing|storyFinished)$/.test(nom)) w.__decade.evenements.push([nom, args[0]]);
            return emit(nom, ...args);
          };
        },
      });
      });
    }
    await page.goto(`${SB}/iframe.html?id=${encodeURIComponent(id)}&viewMode=story&globals=theme:light`);
    const fini = await page
      .waitForFunction(() => (window as any).__decade?.evenements.some((e: [string]) => e[0] === 'storyFinished'), null, { timeout: 60_000 })
      .then(() => true, () => false);
    const evenements: [string, any][] = await page.evaluate(() => (window as any).__decade?.evenements ?? []);
    if (!fini) problemes.push('la story ne s’est pas terminée en 60 s (rendu bloqué ou fonction play qui attend)');
    for (const [nom, d] of evenements) {
      if (nom === 'playFunctionThrewException') problemes.push(`fonction play en échec : ${d?.message ?? d}`);
      if (nom === 'storyThrewException' || nom === 'storyErrored') problemes.push(`rendu en échec : ${d?.message ?? d?.title ?? d}`);
      if (nom === 'storyMissing') problemes.push('story introuvable');
      if (nom === 'storyFinished') {
        for (const rep of d?.reporters ?? []) {
          if (rep?.type !== 'a11y') continue;
          for (const v of rep?.result?.violations ?? []) {
            if (v.impact === 'serious' || v.impact === 'critical') {
              problemes.push(`accessibilité (${v.impact}, clair ${LARGEURS[0]} px) : ${v.id} — ${v.help} (${v.nodes?.length ?? 0} élément(s))`);
            }
          }
        }
      }
    }
    if (problemes.length) return problemes;
    await deborde(page, LARGEURS[0], 'light', problemes);

    // 2. Autres combinaisons, sur place : thème (data-theme) et largeur, puis axe et débordement.
    // Transitions coupées avant de changer de thème : sinon axe peut lire une couleur à mi-transition
    // (texte et fond gris tous les deux) et signaler un faux défaut de contraste.
    await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' });
    for (const largeur of LARGEURS) {
      for (const theme of THEMES) {
        if (largeur === LARGEURS[0] && theme === 'light') continue;
        await page.setViewportSize({ width: largeur, height: 900 });
        await page.evaluate((t) => {
          document.documentElement.dataset.theme = t;
          return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        }, theme);
        const axe = await new AxeBuilder({ page }).include('#storybook-root').withTags(WCAG).analyze();
        for (const v of axe.violations) {
          if (v.impact === 'serious' || v.impact === 'critical') {
            problemes.push(`accessibilité (${v.impact}, ${theme === 'dark' ? 'sombre' : 'clair'} ${largeur} px) : ${v.id} — ${v.help} (${v.nodes.length} élément(s))`);
          }
        }
        await deborde(page, largeur, theme, problemes);
      }
    }
    return problemes;
  } finally {
    page.off('pageerror', surErreur);
  }
}

async function deborde(page: Page, largeur: number, theme: string, problemes: string[]) {
  const px = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (px > 1) problemes.push(`débordement horizontal de ${px} px à ${largeur} px (${theme === 'dark' ? 'sombre' : 'clair'})`);
}
