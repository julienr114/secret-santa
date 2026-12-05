// The card shown when a page made to be found is shared (ticket 187): the
// masked tree and the name of the application, then the tagline and its
// line, and the illustration of the tree on the right (ticket 235), in each
// language, 1200 × 630 in PNG (no SVG: many networks do not read it).
// It needs no server: the pictures are `public/favicon.svg` and
// `docs/refonte/illustrations/IllusTree.svg`, read from the disk and put in
// the page. It uses the installed Google Chrome.
//
// Usage: `pnpm og:images`. The pictures go to public/landing/og-<language>.png.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import fr from '../shared/i18n/locales/fr/landing.ts';
import en from '../shared/i18n/locales/en/landing.ts';
import de from '../shared/i18n/locales/de/landing.ts';

const LOCALES = { fr, en, de } as const;
const OUT = join('public', 'landing');
// Read from the disk and put in the page itself: a page set from a text
// cannot open a file of the computer.
const svgUri = (file: string) =>
  `data:image/svg+xml;base64,${Buffer.from(
    // Without the signature block the drawing carries.
    readFileSync(file, 'utf8').replace(/<metadata>[\s\S]*?<\/metadata>/, ''),
  ).toString('base64')}`;
const mark = svgUri(join('public', 'favicon.svg'));
const tree = svgUri(join('docs', 'refonte', 'illustrations', 'IllusTree.svg'));
const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  for (const [locale, words] of Object.entries(LOCALES)) {
    await page.setContent(`<!doctype html><meta charset="utf-8"><body style="margin:0;width:1200px;height:630px;box-sizing:border-box;padding:84px 88px;background:#fff6f1;color:#2b1b3d;font-family:system-ui,sans-serif;display:flex;flex-direction:column;justify-content:space-between;position:relative">
<img src="${tree}" width="440" height="300" alt="" style="position:absolute;right:30px;top:215px">
<div style="display:flex;align-items:center;gap:28px"><img src="${mark}" width="72" height="72" alt=""><div style="font-size:64px;font-weight:800;color:#c93425;letter-spacing:-0.5px">Under the Tree</div></div>
<div><div style="font-size:68px;line-height:1.05;font-weight:800;max-width:660px">${escape(words.tagline)}</div>
<div style="margin-top:30px;font-size:34px;line-height:1.35;color:#6b5a7a;max-width:600px">${escape(words.lead)}</div></div></body>`);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: join(OUT, `og-${locale}.png`), type: 'png' });
    console.log(`og-${locale}.png`);
  }
} finally {
  await browser.close();
}
