import { expect, test, type Browser } from '@playwright/test';
import { apiLogin, hydrated } from './helpers';

// The same person twice on a list (ticket 203): the people of a list come
// from the family of whoever adds them, so « Anaïs » of one and « Moi » of
// Anaïs were two rows. A person linked to an account is that account; one
// who is not, with my first name, is asked about.

const CAMILLE = 'same-camille@example.com';
const HUGO = 'same-hugo@example.com';
const LEA = 'same-lea@example.com';

/** An account with its first name. */
const account = async (browser: Browser, email: string, firstName: string) => {
  const context = await browser.newContext();
  await apiLogin(context.request, email);
  await context.request.put('/api/auth/profile', {
    data: { firstName, avatarEmoji: '🦌', avatarColor: 'plum' },
  });
  return context;
};

/** Camille's list, with one person, and the other invited to hold it. */
const listWith = async (
  browser: Browser,
  camille: Awaited<ReturnType<typeof account>>,
  person: { firstName: string; email?: string },
  other: Awaited<ReturnType<typeof account>>,
  otherEmail: string,
) => {
  const api = camille.request;
  const { id } = await (
    await api.post('/api/lists', {
      data: { icon: { emoji: '🎄', color: 'pine' }, title: 'Noël à deux' },
    })
  ).json();
  const member = await (
    await api.post('/api/family', {
      data: {
        firstName: person.firstName,
        avatar: { emoji: '🐧', color: 'frost' },
      },
    })
  ).json();
  if (person.email) {
    await api.patch(`/api/family/${member.id}`, {
      data: { email: person.email },
    });
  }
  expect(
    (
      await api.post(`/api/lists/${id}/people`, {
        data: { memberId: member.id },
      })
    ).ok(),
  ).toBe(true);
  const { devLink } = await (
    await api.post(`/api/lists/${id}/holders`, {
      data: { email: otherEmail, level: 'write' },
    })
  ).json();
  const page = await other.newPage();
  await page.goto(devLink);
  await hydrated(page);
  await page.getByRole('button', { name: 'Accepter l’invitation' }).click();
  await page.waitForURL(`**/listes/${id}`);
  await hydrated(page);
  return { id, page };
};

test('a person linked to the account of a co-author is that account: no « Moi », a 409 on the server', async ({
  browser,
}) => {
  const camille = await account(browser, CAMILLE, 'Camille');
  const hugo = await account(browser, HUGO, 'Hugo');
  const { id, page } = await listWith(
    browser,
    camille,
    { firstName: 'Hugo', email: HUGO },
    hugo,
    HUGO,
  );
  // He reads that part as his own, and has no pill to add himself.
  await expect(page.getByTestId('add-someone')).toBeVisible();
  await expect(page.getByTestId('family-pill')).toHaveCount(0);
  const { members: mine } = (await (
    await hugo.request.get('/api/family')
  ).json()) as { members: { id: string; isSelf: boolean }[] };
  const self = mine.find((member) => member.isSelf)!;
  const refused = await hugo.request.post(`/api/lists/${id}/people`, {
    data: { memberId: self.id },
  });
  expect(refused.status()).toBe(409);
  expect((await refused.json()).statusMessage).toBe('already_on_list');
  const document = await (await hugo.request.get(`/api/lists/${id}`)).json();
  expect(document.people).toHaveLength(1);
  expect(document.people[0].member.isSelf).toBe(true);
});

test('a person not linked, with my first name: « c’est toi ? », yes links them, nothing is added', async ({
  browser,
}) => {
  const camille = await account(browser, `x${CAMILLE}`, 'Camille');
  const lea = await account(browser, LEA, 'Léa');
  const { id, page } = await listWith(
    browser,
    camille,
    { firstName: 'Léa' },
    lea,
    LEA,
  );
  await page.getByTestId('family-pill-add').click();
  const sheet = page.getByTestId('choice-sheet');
  await expect(sheet).toBeVisible();
  await expect(page.getByText('Léa, c’est toi ?')).toBeVisible();
  await expect(
    page.getByText('Léa est déjà sur la liste de cadeaux.'),
  ).toBeVisible();
  await sheet.getByRole('button', { name: 'Oui, c’est moi' }).click();
  await expect(page.getByTestId('family-pill')).toHaveCount(0);
  const document = await (await lea.request.get(`/api/lists/${id}`)).json();
  expect(document.people).toHaveLength(1);
  expect(document.people[0].member.isSelf).toBe(true);
});

test('« Non, ajouter » adds a second person with that first name', async ({
  browser,
}) => {
  const camille = await account(browser, `y${CAMILLE}`, 'Camille');
  const lea = await account(browser, `y${LEA}`, 'Léa');
  const { id, page } = await listWith(
    browser,
    camille,
    { firstName: 'Léa' },
    lea,
    `y${LEA}`,
  );
  await page.getByTestId('family-pill-add').click();
  await page
    .getByTestId('choice-sheet')
    .getByRole('button', { name: 'Non, ajouter' })
    .click();
  await expect
    .poll(async () => {
      const document = await (await lea.request.get(`/api/lists/${id}`)).json();
      return document.people.length;
    })
    .toBe(2);
});
