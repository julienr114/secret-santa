import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { appendFile } from 'node:fs/promises';
import { join } from 'node:path';
import { defineNuxtConfig } from 'nuxt/config';
import tailwindcss from '@tailwindcss/vite';

// The version put online (ticket 127, V3Admin): the commit of the build and
// its time, written when the app is built for the deployment. A tree with
// changes not committed says so with a « + ».
const buildOf = (): { commit: string; at: string } => {
  const git = (args: string) =>
    execSync(`git ${args}`, { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  try {
    const dirty = git('status --porcelain --untracked-files=no') ? '+' : '';
    return {
      commit: `${git('rev-parse --short HEAD')}${dirty}`,
      at: new Date().toISOString(),
    };
  } catch {
    return { commit: '', at: new Date().toISOString() };
  }
};

// Personal pages and their API (README 8.1): never cached, never indexed,
// and the token in the URL never leaks through a Referer header.
const personalHeaders = {
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex',
};

// Every page and API answer: never framed by another site, no content
// type guessing, no path leaked to other sites, no device features.
const securityHeaders = {
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  // HTTPS only, for a year. Not the sub-domains: nothing says they all
  // answer in HTTPS.
  'Strict-Transport-Security': 'max-age=31536000',
};

// The rules of a page with a secret in its address, for each language
// (the French one has no prefix).
const personalPages = (roots: string[]) =>
  Object.fromEntries(
    roots.flatMap((root) =>
      ['', '/en', '/de'].map((prefix) => [
        `${prefix}${root}/**`,
        { headers: personalHeaders },
      ]),
    ),
  );

export default defineNuxtConfig({
  compatibilityDate: '2026-11-13',
  devServer: { port: 4000 },
  devtools: { enabled: true },
  // Development only: the session cookie is not `Secure`, so that logging in
  // works over plain HTTP on the local network (a phone on the same wifi).
  $development: {
    runtimeConfig: { session: { cookie: { secure: false } } },
    // The live lists (lot 26) in development: Nitro takes the WebSocket
    // itself, and keeps the rooms in memory (`server/routes/live/[id].ts`).
    nitro: { experimental: { websocket: true } },
  },
  modules: ['@nuxt/eslint', 'nuxt-auth-utils', '@nuxt/ui', '@nuxtjs/i18n'],
  // The language is in the address (ticket 189): French at the root, the
  // others with their prefix, `/en/…` and `/de/…`. The module only does the
  // routes and the choice of the language; the texts stay in
  // `shared/i18n` and `useT`, so its messages are empty. Its cookie keeps
  // the last language, and is read at the root only; the browser's language
  // is read there too, when nothing was chosen yet. The cookie the app had
  // before (`locale`) is read once by `server/middleware/locale.ts`.
  i18n: {
    strategy: 'prefix_except_default',
    defaultLocale: 'fr',
    locales: [
      { code: 'fr', language: 'fr-FR' },
      { code: 'en', language: 'en-GB' },
      { code: 'de', language: 'de-DE' },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'i18n_redirected',
      redirectOn: 'root',
      fallbackLocale: 'fr',
    },
    bundle: { compositionOnly: true, runtimeOnly: true, fullInstall: false },
    // The texts are not the module's: nothing to load, nothing to compile.
    skipSettingLocaleOnNavigate: false,
  },
  // Secrets come from the environment (NUXT_* variables, Cloudflare secrets
  // in production). See README section 15.
  runtimeConfig: {
    dataKey: '',
    // The pepper of the address prints (ticket 171, Q-043): the data key
    // until set. Set to the old data key when the key changes, so that no
    // refusal of our emails is lost.
    printKey: '',
    // The data key before a change (Q-043): still accepted, for a few
    // months, to read the signed links of emails already sent.
    dataKeyPrevious: '',
    // Bulk sending by email (Resend). Without a key the feature answers
    // "not configured"; sharing from the phone never depends on it.
    // Accounts (README 22.5). Addresses that become super-admins on their
    // first login link: how a fresh install gets its administrator.
    superAdminEmails: '',
    // Development and tests only: the login link is returned to the screen
    // instead of only being emailed. Never in production.
    devLoginLinks: false,
    // Login links one client address may ask for per hour (0: default).
    linkRequestsPerIp: 0,
    // Login links one address may be sent per hour (0: default, 3).
    linkRequestsPerEmail: 0,
    // « off » turns the rate limiting bindings off: the tests only.
    rateLimits: '',
    // The content policy of the pages (lot 38 A): « report » (default)
    // only tells the browser's console what it would refuse, « enforce »
    // applies it, « off » sends none.
    cspMode: '',
    resendApiKey: '',
    // The secret of the provider's webhook (« whsec_… »): its bounces and
    // complaints block the address (ticket 130). Without it, none is read.
    resendWebhookSecret: '',
    // The notifications of the phone (ticket 124): the secret half of the
    // app's VAPID key; its public half is in `public`. Without them, no
    // phone can subscribe and nothing is sent.
    vapidPrivateKey: '',
    // The dashboard of the super-admin (ticket 127, Q-039; ticket 181): the
    // requests of the day are read at Cloudflare, with a token in read-only
    // (secret NUXT_CLOUDFLARE_API_TOKEN), for the account named in
    // NUXT_CLOUDFLARE_ACCOUNT_ID. Without them, no gauge. No spend is shown:
    // it would count the requests only (Q-055).
    cloudflareApiToken: '',
    cloudflareAccountId: '',
    emailFrom: 'Under the Tree <gardien@under-the-tree.party>',
    // 30 days; each session is also a row that can be revoked.
    session: { maxAge: 60 * 60 * 24 * 30, cookie: { sameSite: 'lax' } },
    public: {
      baseUrl: '',
      vapidPublicKey: '',
      // Where to write about one's data (ticket 131): set in wrangler.toml
      // (`contact@under-the-tree.party`). Without it, « Tes données, en clair » and « Mentions légales » answer 404,
      // and no screen offers to write to Julien.
      contactEmail: '',
      // The version online, written at the build (ticket 127).
      build: buildOf(),
      // « À propos » (ticket 126): the profiles and the page of donations,
      // empty until Julien gives them; a block without its address is not
      // shown. GitHub is the profile, never the repository (README 22.24).
      linkedinUrl: '',
      githubUrl: '',
      coffeeUrl: '',
    },
  },
  css: ['~/assets/css/main.css'],
  // Outfit for the titles, DM Sans for the text (README 23.5), with the
  // only weights the screens use.
  fonts: {
    families: [
      { name: 'Outfit', provider: 'google', weights: [600, 700] },
      {
        name: 'DM Sans',
        provider: 'google',
        weights: [400, 500, 600, 700],
        styles: ['normal', 'italic'],
      },
    ],
  },
  // Light theme only (README 23.5: a dark mode is out of this lot).
  ui: { colorMode: false },
  vite: { plugins: [tailwindcss()] },
  // Strict TypeScript; `pnpm typecheck` (vue-tsc) runs in CI rather than on
  // every dev reload.
  typescript: { strict: true, typeCheck: false },
  // Cloudflare Workers. In dev, Nitro emulates the bindings declared in
  // wrangler.toml through Miniflare (state in .wrangler/state/v3).
  nitro: { preset: 'cloudflare_module' },
  // The built Worker starts from our own entry, which wraps Nitro's and
  // exports the Durable Object of the live lists (lot 26). Not in
  // development, where Nitro runs on Node and has no such object.
  $production: {
    nitro: {
      entry: fileURLToPath(new URL('./server/live/entry.ts', import.meta.url)),
    },
  },
  hooks: {
    // The file that tells an open tab a new version is out must be asked
    // again each time (Correction 11). Nitro gives it, through the
    // `_headers` of Cloudflare, both « one second » and the year of the
    // other code files, joined: the year won, and no tab ever learnt of a
    // deployment. A rule at the end of the file takes both off, then sets
    // its own (Cloudflare applies the rules in order). Added after the
    // preset's own hook, which writes the file.
    'nitro:init': (nitro) => {
      nitro.hooks.hook('compiled', async () => {
        const file = join(nitro.options.output.publicDir, '_headers');
        if (!existsSync(file)) return;
        await appendFile(
          file,
          '\n/_nuxt/builds/latest.json\n  ! cache-control\n  cache-control: no-cache\n',
        );
      });
    },
  },
  routeRules: {
    '/**': { headers: securityHeaders },
    // The pages with a secret in their address, in the three languages
    // (ticket 189: `/en/l/…`, `/de/l/…`, as well as `/l/…`).
    ...personalPages(['/p', '/l', '/login', '/rejoindre', '/invitation']),
    '/api/p/**': { headers: personalHeaders },
    // The link of a list is a secret in a URL too (Correction 23): opening
    // the link of an idea must not send it to that shop in a Referer.
    '/api/l/**': { headers: personalHeaders },
    // A login link is a credential in a URL, like a personal link. An
    // invitation link is shared, but still no business of search engines.
    // The link of an invitation to hold a list is worth a login for the
    // address invited (lot 25 bis).
    '/api/invite/**': { headers: personalHeaders },
    '/api/invitations/**': { headers: personalHeaders },
    '/api/auth/**': { headers: personalHeaders },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      title: 'Under the Tree',
      // Zod checks its input faster with code it writes at run time, and
      // first tries `new Function` to see whether it may: under the
      // content policy of the pages (lot 38 A, README 8) that try is
      // refused and reported as a breach. In the browser the screens only
      // check a field or two: the slower path is asked for, before any
      // schema is built, and nothing is ever evaluated.
      script: [
        {
          key: 'zod-jitless',
          innerHTML: 'globalThis.__zod_globalConfig={jitless:true}',
          tagPriority: 'critical',
        },
      ],
      meta: [
        // The page runs under the iPhone's rounded corners and home bar; each
        // bar, sheet and footer keeps its content out of them (README 23.3).
        {
          name: 'viewport',
          // Android shrinks the page under its keyboard, so that a bottom
          // sheet stays above it (iPhone: see useKeyboardInset).
          content:
            'width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content',
        },
        { name: 'robots', content: 'noindex' },
        { name: 'theme-color', content: '#fff6f1' },
      ],
      // The tab icon: a coral tree wearing a purple mask band (ticket 234).
      // SVG first, PNG for browsers that do not take SVG icons, and a larger
      // one for phone home screens.
      link: [
        // Installable on the phone (ticket 124).
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '32x32',
          href: '/favicon-32.png',
        },
        {
          rel: 'apple-touch-icon',
          sizes: '180x180',
          href: '/apple-touch-icon.png',
        },
      ],
    },
  },
});
