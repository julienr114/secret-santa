// Reads the colours of the top and of the bottom of the pictures that are
// already in public/landing, and writes public/landing/bars.json (ticket
// 196): the same reading as scripts/landing-captures.ts, without taking the
// pictures again (no server, no data). It uses the installed Google Chrome.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { edgeColor } from './landing-edges.ts';

const OUT = 'public/landing';
const names = readdirSync(OUT)
  .filter((file) => /^[a-z]+-(fr|en|de)\.jpg$/.test(file))
  .map((file) => file.replace(/\.jpg$/, ''))
  .toSorted((a, b) => a.localeCompare(b));

const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage();
  const bars: Record<string, { top: string; bottom: string }> = {};
  for (const name of names) {
    const picture = readFileSync(join(OUT, `${name}.jpg`));
    bars[name] = {
      top: await edgeColor(page, picture, 'top'),
      bottom: await edgeColor(page, picture, 'bottom'),
    };
    console.log(`${name}.jpg  ${bars[name].top}  ${bars[name].bottom}`);
  }
  writeFileSync(join(OUT, 'bars.json'), `${JSON.stringify(bars, null, 2)}\n`);
} finally {
  await browser.close();
}
