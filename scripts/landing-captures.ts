// The pictures of the presentation page on a large screen (ticket 125):
// real screens of the V3 at 390 px, taken from the demo data, in the three
// languages, and the card shown when the link is shared. Never a real
// account: everything is read from `pnpm seed:v3` (every address is
// @example.com).
//
// Usage, on a local base seeded by `pnpm seed:v3` (never the real one):
//   NUXT_DEV_LOGIN_LINKS=true NUXT_RESEND_API_KEY= \
//   NUXT_SUPER_ADMIN_EMAILS=admin@example.com pnpm dev
//   pnpm seed:v3
//   pnpm landing:captures [base URL]
// The pictures go to public/landing/<name>-<language>.jpg and
// og-<language>.png. It uses the installed Google Chrome.
//
// It clicks nothing: no « Découvrir », no result of a draw is ever opened,
// only pages that are read.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, type BrowserContext, type Page } from '@playwright/test';
import fr from '../shared/i18n/locales/fr/landing.ts';
import en from '../shared/i18n/locales/en/landing.ts';
import de from '../shared/i18n/locales/de/landing.ts';

const BASE = process.argv[2] ?? 'http://localhost:4000';
const OUT = join('public', 'landing');
const LOCALES = { fr, en, de } as const;
const at = (name: string) => `${name}@example.com`;

mkdirSync(OUT, { recursive: true });

/**
 * Logs an address of the demo in, through its login link.
 * @param context - The browser context that keeps the cookies.
 * @param email - The address.
 */
const login = async (context: BrowserContext, email: string) => {
  const api = context.request;
  const asked = await api.post(`${BASE}/api/auth/link`, { data: { email } });
  const { devLink } = (await asked.json()) as { devLink?: string };
  if (!devLink) throw new Error(`No login link for ${email}: dev links off?`);
  await api.post(`${BASE}/api/auth/confirm`, {
    data: { token: new URL(devLink).pathname.split('/').at(-1) },
  });
};

/**
 * Reads a JSON answer of the API.
 * @param context - The logged in context.
 * @param path - The path.
 * @returns The answer, or null when the API refuses.
 */
const get = async <T>(
  context: BrowserContext,
  path: string,
): Promise<T | null> => {
  const res = await context.request.get(`${BASE}${path}`);
  return res.ok() ? ((await res.json()) as T) : null;
};

/**
 * Takes the picture of a page, once it has settled.
 * @param page - The page.
 * @param path - Where to go.
 * @param file - The name of the picture, without its language.
 * @param locale - The language.
 * @param taps - How many times to tap the middle of the screen first (a story goes to its next slide).
 */
const shoot = async (
  page: Page,
  path: string,
  file: string,
  locale: string,
  taps = 0,
) => {
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() =>
    Boolean(
      (document.querySelector('#__nuxt') as { __vue_app__?: unknown } | null)
        ?.__vue_app__,
    ),
  );
  // The toolbar of the development server is not part of the app.
  await page.addStyleTag({
    content: '[id^="nuxt-devtools"] { display: none !important; }',
  });
  await Array.from({ length: taps }).reduce<Promise<void>>(async (done) => {
    await done;
    await page.mouse.click(195, 330);
    await page.waitForTimeout(500);
  }, Promise.resolve());
  await page.waitForTimeout(900);
  await page.screenshot({
    path: join(OUT, `${file}-${locale}.jpg`),
    type: 'jpeg',
    quality: 82,
  });
  console.log(`${file}-${locale}.jpg`);
};

// The installed Google Chrome, as the end-to-end tests use it locally.
// The installed Google Chrome, as the end-to-end tests use it locally.
const browser = await chromium.launch({ channel: 'chrome' });
/** A phone-sized context, logged in once: asking for a login link is limited. */
const session = async (email: string): Promise<BrowserContext> => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 716 },
    deviceScaleFactor: 1,
  });
  await login(context, email);
  return context;
};
/** Sets the language of the interface for the next pages of a context. */
const speak = (context: BrowserContext, locale: string) =>
  context.addCookies([{ name: 'locale', value: locale, url: BASE }]);

try {
  // Camille organises the family and holds lists; Lou holds the public
  // list of the wedding; Paul organises the Secret Santa of the office,
  // which has its palmarès.
  const camille = await session(at('camille'));
  const lou = await session(at('lou'));
  const paul = await session(at('paul'));
  const camillePage = await camille.newPage();
  const paulPage = await paul.newPage();

  const groups = await get<{ groups: { slug: string; name: string }[] }>(
    camille,
    '/api/admin/groups',
  );
  const family = groups?.groups.find((g) => g.name.startsWith('Famille'));
  const lists = await get<{
    coming: { id: string; title: string; status: string }[];
  }>(camille, '/api/lists');
  const mine =
    lists?.coming.find(
      (list) => list.status === 'draft' && list.title.startsWith('Famille'),
    ) ?? lists?.coming[0];
  const louLists = await get<{ coming: { id: string; title: string }[] }>(
    lou,
    '/api/lists',
  );
  const wedding = louLists?.coming.find((list) => /Mariage/i.test(list.title));
  const weddingDoc = wedding
    ? await get<{ list: { shareToken?: string } }>(
        lou,
        `/api/lists/${wedding.id}`,
      )
    : null;
  const paulGroups = await get<{ groups: { slug: string; name: string }[] }>(
    paul,
    '/api/admin/groups',
  );
  const office = paulGroups?.groups.find((g) => /bureau/i.test(g.name));
  const detail = office
    ? await get<{ editions?: { id: string }[] }>(
        paul,
        `/api/admin/${office.slug}`,
      )
    : null;
  const edition = detail?.editions?.[0];

  for (const locale of Object.keys(LOCALES)) {
    await speak(camille, locale);
    await speak(paul, locale);
    await shoot(camillePage, '/', 'home', locale);
    if (family) await shoot(camillePage, `/e/${family.slug}`, 'santa', locale);
    if (mine) await shoot(camillePage, `/listes/${mine.id}`, 'list', locale);
    if (weddingDoc?.list.shareToken) {
      await shoot(
        camillePage,
        `/l/${weddingDoc.list.shareToken}`,
        'bylink',
        locale,
      );
    }
    if (office && edition) {
      const path = `/admin/${office.slug}/editions/${edition.id}/palmares`;
      await shoot(paulPage, path, 'palmares', locale);
      await shoot(paulPage, path, 'palmares2', locale, 3);
    }
  }
  await camille.close();
  await lou.close();
  await paul.close();

  // The card shown when the link is shared: the tagline over the tiles.
  const card = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  for (const [locale, words] of Object.entries(LOCALES)) {
    await card.setContent(`<!doctype html><meta charset="utf-8"><body style="margin:0;width:1200px;height:630px;box-sizing:border-box;padding:72px;background:#fff6f1;color:#2b1b3d;font-family:system-ui,sans-serif;display:flex;flex-direction:column;justify-content:space-between">
<div style="font-size:40px;font-weight:700;color:#c93425">✦ Under the Tree</div>
<div><div style="font-size:68px;line-height:1.08;font-weight:800;color:#c93425;max-width:980px">${words.tagline}</div>
<div style="margin-top:28px;font-size:32px;line-height:1.4;color:#6b5a7a;max-width:900px">${words.lead}</div></div>
<div style="display:flex;gap:18px"><img src="${BASE}/emoji/2709-fe0f.png" width="64" height="64"><img src="${BASE}/emoji/1f3f7-fe0f.png" width="64" height="64"><img src="${BASE}/emoji/1f575-fe0f.png" width="64" height="64"><img src="${BASE}/emoji/1f381.png" width="64" height="64"></div></body>`);
    await card.waitForLoadState('networkidle');
    await card.screenshot({ path: join(OUT, `og-${locale}.png`), type: 'png' });
    console.log(`og-${locale}.png`);
  }
} finally {
  await browser.close();
}
