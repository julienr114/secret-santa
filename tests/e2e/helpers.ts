import { expect, type APIRequestContext, type Page } from '@playwright/test';

// Logging in goes through a magic link. The test server returns it in the
// answer (development mode) instead of emailing it. Every spec has its
// own super-admin address: an address may only ask for a few links an
// hour.

/**
 * Waits for Vue to take over the page before interacting with it: the
 * application Vue hangs on its root once mounted. (`window.useNuxtApp`
 * is there earlier, while a field typed in would still lose its text.)
 */
export const hydrated = async (page: Page) => {
  await page.waitForFunction(() =>
    Boolean(
      (document.querySelector('#__nuxt') as { __vue_app__?: unknown } | null)
        ?.__vue_app__,
    ),
  );
};

export const heading = (page: Page) => page.getByRole('heading', { level: 1 });

/** Asks for a login link and uses it: the context is then logged in. */
/**
 * The first name a test account gets when its address has none yet (ticket
 * 180: no account without one): the first word of the address, capitalised,
 * as a person would write it. Only the tests do this; the app never does.
 * @param email - The address.
 * @returns A first name.
 */
export const firstNameOf = (email: string): string => {
  const word = email.split('@')[0]?.split(/[._+\-\d]/)[0] ?? '';
  return word ? `${word.charAt(0).toUpperCase()}${word.slice(1)}` : 'Test';
};

export const apiLogin = async (
  api: APIRequestContext,
  email: string,
  firstName = firstNameOf(email),
) => {
  const asked = await api.post('/api/auth/link', { data: { email } });
  const { devLink } = await asked.json();
  expect(devLink, `no login link for ${email}`).toBeTruthy();
  const confirmed = await api.post('/api/auth/confirm', {
    data: { token: new URL(devLink).pathname.split('/').at(-1) },
  });
  expect(confirmed.status(), `login of ${email}`).toBe(200);
  // An address with no account gives its first name before anything else
  // (ticket 180): the account is born with it.
  const { pending } = await confirmed.json();
  if (pending) {
    const named = await api.post('/api/auth/name', { data: { firstName } });
    expect(named.status(), `first name of ${email}`).toBe(200);
  }
};

/** Logs the page in and opens the home page. */
export const loginAsSuper = async (page: Page, email: string) => {
  await apiLogin(page.request, email);
  await page.goto('/');
  await hydrated(page);
  await expect(heading(page)).toHaveText(/^Bonjour/);
};

/** Logs an organiser in and opens their party (the group of before). */
export const loginAsOrganizer = async (
  page: Page,
  slug: string,
  email: string,
) => {
  await apiLogin(page.request, email);
  await page.goto(`/e/${slug}`);
  await hydrated(page);
  await expect(page).toHaveURL(new RegExp(`/e/${slug}$`));
};

/**
 * Writes rows the screens can no longer make (the gift hints of before
 * the V3, ticket 107) straight into the database of the test server of
 * this run.
 * @param sql - The statements.
 * @returns Once written.
 */
export const seedSql = async (sql: string) => {
  const { execFileSync } = await import('node:child_process');
  execFileSync(
    'pnpm',
    [
      'wrangler',
      'd1',
      'execute',
      'secret-santa',
      '--local',
      '--persist-to',
      // The database of this run's server (ticket 168: one each).
      `.wrangler/e2e-${process.env.E2E_PORT ?? 3100}`,
      '--command',
      sql,
    ],
    { stdio: 'pipe' },
  );
};

/**
 * Opens one of my lists by its name, as the page « Listes » did: it is
 * gone (ticket 114), its answer (`/api/lists`) still says which lists
 * are mine.
 * @param page - The page, logged in.
 * @param title - The name of the list.
 * @returns The id of the list.
 */
export const openList = async (page: Page, title: string) => {
  type Card = { id: string; title: string; holder: { token: string } | null };
  const { coming, past } = (await (
    await page.request.get('/api/lists')
  ).json()) as Record<'coming' | 'past', Card[]>;
  const list = [...coming, ...past].find((card) => card.title === title);
  expect(list, `no list « ${title} »`).toBeTruthy();
  // Held, its document; else, by its link.
  await page.goto(
    list!.holder ? `/l/${list!.holder.token}` : `/listes/${list!.id}`,
  );
  await hydrated(page);
  return list!.id;
};

/**
 * Adds people to a Secret Santa being prepared, through the API: nobody
 * comes into an event but by a Secret Santa or a list (ticket 117), so
 * each is created in the event and in the Secret Santa together.
 * @param api - A context logged in as an organiser (or the super-admin).
 * @param at - The admin path of the event, `/api/admin/[slug]`.
 * @param editionId - The Secret Santa.
 * @param people - Their first names, with an address or not.
 * @returns Their persons, in order.
 */
export const addPeople = async (
  api: APIRequestContext,
  at: string,
  editionId: string,
  people: readonly (string | { firstName: string; email?: string | null })[],
): Promise<{ id: string; firstName: string; email: string | null }[]> => {
  const added: { id: string; firstName: string; email: string | null }[] = [];
  for (const one of people) {
    const data = typeof one === 'string' ? { firstName: one } : one;
    const created = await api.post(`${at}/editions/${editionId}/persons`, {
      data: {
        firstName: data.firstName,
        ...(data.email ? { email: data.email } : {}),
      },
    });
    expect(created.status(), `adding ${data.firstName}`).toBe(201);
    added.push((await created.json()).person);
  }
  return added;
};

/**
 * Makes people members of an event straight in the database, as the
 * members of before ticket 117 are (no way in kept): for the specs where
 * adding them by a Secret Santa would change what is tested, or that
 * need them before any Secret Santa.
 * @param slug - The event.
 * @param people - Their first names, with an address or not.
 * @returns Their ids, by first name.
 */
export const seedMembers = async (
  slug: string,
  people: readonly (readonly [string, string | null] | string)[],
): Promise<Record<string, string>> => {
  const quote = (value: string) => `'${value.replaceAll("'", "''")}'`;
  const rows = people.map((one) =>
    typeof one === 'string' ? ([one, null] as const) : one,
  );
  const ids = Object.fromEntries(
    rows.map(([firstName]) => [firstName, `seed-${slug}-${firstName}`]),
  );
  const now = new Date().toISOString();
  await seedSql(
    rows
      .map(
        ([firstName, email]) =>
          `INSERT INTO persons (id, party_id, first_name, email, language, active, created_at) VALUES (${quote(ids[firstName]!)}, (SELECT id FROM parties WHERE slug = ${quote(slug)}), ${quote(firstName)}, ${email ? quote(email) : 'NULL'}, 'fr', 1, ${quote(now)});`,
      )
      .join(' '),
  );
  return ids;
};

/**
 * Types a date in a field of one date (ticket 160, UiDateField): what it
 * held is emptied, then the digits are typed in one go, in the order of
 * the language (« 14032020 » in French).
 * @param page - The page.
 * @param testid - The `data-testid` of the field.
 * @param digits - The digits, as typed.
 * @returns Once typed.
 */
export const typeDate = async (page: Page, testid: string, digits: string) => {
  const segments = page
    .getByTestId(testid)
    .locator(
      '[data-reka-date-field-segment]:not([data-reka-date-field-segment="literal"])',
    );
  await segments.last().click();
  await Array.from({ length: 10 }).reduce<Promise<void>>(
    (done) => done.then(() => page.keyboard.press('Backspace')),
    Promise.resolve(),
  );
  await segments.first().click();
  await page.keyboard.type(digits);
};

/**
 * Waits until the server answers `path` with what is expected, instead of
 * reading it once: a gesture of the page reaches the server a moment after
 * it (ticket 195).
 *
 * @param api - A request context logged in as the person.
 * @param path - The API path, e.g. `/api/lists/<id>`.
 * @param expected - The status the server must answer.
 * @returns Once the server answers it.
 */
export const serverAnswers = async (
  api: APIRequestContext,
  path: string,
  expected: number,
) => {
  await expect
    .poll(async () => (await api.get(path)).status(), {
      message: `${path} should answer ${expected}`,
    })
    .toBe(expected);
};

/**
 * Opens « Réglages de la liste de cadeaux » from a list: by the wheel of
 * its head, or, on a list of one person (ticket 221), whose head is that
 * person, by the « ⋯ » of their name.
 * @param page - The page, on a list.
 */
export const openListSettings = async (page: Page) => {
  const wheel = page.getByTestId('list-settings');
  if ((await wheel.count()) > 0) await wheel.click();
  else {
    await page.getByTestId('person-menu').first().click();
    await page
      .getByRole('menuitem', { name: 'Réglages de la liste de cadeaux' })
      .click();
  }
  await expect(heading(page)).toHaveText('Réglages de la liste de cadeaux');
};

/**
 * The name of a list, read in its settings, then back on the list.
 * @param page - The page, on a list.
 * @param name - What the name must be.
 */
export const listNameIs = async (page: Page, name: string) => {
  await openListSettings(page);
  await expect(page.getByTestId('settings-name')).toContainText(name);
  await page.getByRole('button', { name: 'Retour' }).click();
  await hydrated(page);
};

/**
 * Changes the name of a list in its settings, then goes back to the list.
 * @param page - The page, on a list.
 * @param name - The new name.
 */
export const renameList = async (page: Page, name: string) => {
  await openListSettings(page);
  await page.getByTestId('settings-name').click();
  await page.getByTestId('settings-name-field').fill(name);
  await page.getByTestId('settings-name-save').click();
  await expect(page.getByTestId('settings-name')).toContainText(name);
  await page.getByRole('button', { name: 'Retour' }).click();
  await hydrated(page);
};
