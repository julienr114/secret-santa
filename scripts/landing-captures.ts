// The pictures of the presentation page on a large screen (ticket 125):
// real screens of the V3 at 390 px, taken from the demo data, in the three
// languages. The card shown when the link is shared is made by
// `pnpm og:images`. Never a real account: everything is read from `pnpm seed:v3` (every address is
// @example.com).
//
// Usage, on a local base seeded by `pnpm seed:v3` (never the real one):
//   NUXT_DEV_LOGIN_LINKS=true NUXT_RESEND_API_KEY= \
//   NUXT_SUPER_ADMIN_EMAILS=admin@example.com pnpm dev
//   pnpm seed:v3
//   pnpm landing:captures [base URL]
// The pictures go to public/landing/<name>-<language>.jpg. It uses the
// installed Google Chrome. They are taken at
// twice the size (780 × 1432), shown at 390 px: sharp on a large screen.
// It also reads the colour of the top of each picture, and keeps it in
// public/landing/bars.json: the status bar of the phone drawn around the
// picture takes it (ticket 190).
//
// It clicks nothing: no « Découvrir », no result of a draw is ever opened,
// only pages that are read.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, type BrowserContext, type Page } from '@playwright/test';
import fr from '../shared/i18n/locales/fr/landing.ts';
import en from '../shared/i18n/locales/en/landing.ts';
import de from '../shared/i18n/locales/de/landing.ts';
import { medianColor, toHex, type Rgb } from '../shared/utils/statusBar.ts';

const BASE = process.argv[2] ?? 'http://localhost:4000';
const OUT = join('public', 'landing');
const LOCALES = { fr, en, de } as const;
const at = (name: string) => `${name}@example.com`;
/**
 * The address of a page in a language (ticket 189): French at the root,
 * the others with their prefix. Written here: this script runs on its own,
 * and the app's own function reads an alias Node does not know.
 */
const localized = (path: string, locale: string) =>
  locale === 'fr' ? path : `/${locale}${path === '/' ? '/' : path}`;
/** The colour of the top of each picture, by name and language. */
const bars: Record<string, string> = {};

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
  // The language is in the address (ticket 189): `/en/...`, `/de/...`.
  await page.goto(`${BASE}${localized(path, locale)}`, {
    waitUntil: 'networkidle',
  });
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
  const picture = await page.screenshot({
    path: join(OUT, `${file}-${locale}.jpg`),
    type: 'jpeg',
    quality: 82,
  });
  bars[`${file}-${locale}`] = await topColor(page, picture);
  console.log(`${file}-${locale}.jpg  ${bars[`${file}-${locale}`]}`);
};

/**
 * The colour of the top of a picture, read in the picture itself: the
 * median of pixels along its first rows, so that a title or an icon does
 * not move it.
 * @param page - Any page: it only decodes the picture.
 * @param picture - The JPEG.
 * @returns The colour, `#rrggbb`.
 */
const topColor = async (page: Page, picture: Buffer): Promise<string> => {
  const samples = await page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes]));
    const canvas = new OffscreenCanvas(bitmap.width, 6);
    const context = canvas.getContext('2d');
    if (!context) return [];
    context.drawImage(bitmap, 0, 0);
    const columns = Array.from(
      { length: Math.floor(bitmap.width / 24) },
      (_, index) => 2 + index * 24,
    );
    return columns.flatMap((x) =>
      [0, 2, 4].map((y) => {
        const [r = 0, g = 0, b = 0] = context.getImageData(x, y, 1, 1).data;
        return { r, g, b };
      }),
    );
  }, picture.toString('base64'));
  return toHex(medianColor(samples as Rgb[]));
};

// The installed Google Chrome, as the end-to-end tests use it locally.
// The installed Google Chrome, as the end-to-end tests use it locally.
const browser = await chromium.launch({ channel: 'chrome' });
/** A phone-sized context, logged in once: asking for a login link is limited. */
const session = async (email: string): Promise<BrowserContext> => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 716 },
    // Twice the pixels, shown at 390 px: sharp (ticket 190).
    deviceScaleFactor: 2,
  });
  await login(context, email);
  return context;
};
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
      // Only the first slide of the awards: « Qui offrait à qui ? ». The
      // next ones show who won what, and that stays a surprise (ticket 190).
      await shoot(paulPage, path, 'palmares', locale);
    }
  }
  await camille.close();
  await lou.close();
  await paul.close();
  // The colour of the top of each picture, for the phones of the page.
  writeFileSync(
    join(OUT, 'bars.json'),
    `${JSON.stringify(
      Object.fromEntries(
        Object.entries(bars).toSorted(([a], [b]) => a.localeCompare(b)),
      ),
      null,
      2,
    )}\n`,
  );
} finally {
  await browser.close();
}
