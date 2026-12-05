import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { apiLogin, hydrated } from './helpers';

// Une liste d'une seule personne, vue par un autre (docs/spec/v3/listes.md,
// « Une liste d'une seule personne », ticket 221, maquette V3ListeUnePersonne):
// la personne est le titre ; dès deux personnes, le haut d'aujourd'hui.
test.describe.configure({ mode: 'serial' });

const state: {
  camille?: BrowserContext;
  mamie?: BrowserContext;
  listId: string;
  token: string;
} = { listId: '', token: '' };
const camille = () => {
  if (!state.camille) throw new Error('Camille is not logged in');
  return state.camille.request;
};
const open = async (): Promise<Page> => {
  if (!state.mamie) throw new Error('Mamie is not logged in');
  const page = await state.mamie.newPage();
  await page.goto(`/l/${state.token}`);
  await hydrated(page);
  return page;
};
const addPerson = async (firstName: string) =>
  (
    await (
      await camille().post(`/api/lists/${state.listId}/people`, {
        data: {
          newMember: { firstName, avatar: { emoji: '🚀', color: 'frost' } },
        },
      })
    ).json()
  ).id as string;
const idea = (person: string, text: string) =>
  camille().post(`/api/lists/${state.listId}/ideas`, {
    data: { listPersonId: person, text },
  });

test.beforeAll(async ({ browser }) => {
  const login = async (email: string, firstName: string) => {
    const context = await browser.newContext();
    await apiLogin(context.request, email);
    await context.request.put('/api/auth/profile', {
      data: { firstName, avatarEmoji: '🦌', avatarColor: 'plum' },
    });
    return context;
  };
  state.camille = await login('solo-camille@example.com', 'Camille');
  state.mamie = await login('solo-mamie@example.com', 'Mamie');
  const made = await (
    await camille().post('/api/lists', {
      data: {
        icon: { emoji: '🎄', color: 'pine' },
        title: 'Noël de Léo',
        eventDate: '2026-12-25',
      },
    })
  ).json();
  state.listId = made.id;
  const leo = await addPerson('Léo');
  await idea(leo, 'Un circuit de billes');
  await camille().put(`/api/lists/${state.listId}/sharing`, {
    data: { stage: 'link' },
  });
  state.token = (
    await (await camille().get(`/api/lists/${state.listId}`)).json()
  ).list.shareToken;
});

test.afterAll(async () => {
  await state.camille?.close();
  await state.mamie?.close();
});

test('the person is the title of a list of one person, held by someone else', async () => {
  const page = await open();
  // Their name in big, no icon and no name of the list over it.
  await expect(page.getByTestId('solo-person')).toHaveText('Léo');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  // Their name and their face once: no header of their part under the top.
  await expect(page.getByRole('heading', { name: 'Léo' })).toHaveCount(1);
  await expect(page.getByTestId('visitor-person').locator('h2')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText('Noël de Léo');
  await expect(page.getByTestId('visitor-note')).toHaveCount(0);
  // The day, under the name; the bell on the right.
  await expect(page.getByTestId('visitor-date')).toContainText('25 décembre');
  await expect(page.getByTestId('follow-bell')).toBeVisible();
  // Held by Camille, not by Léo: said once.
  await expect(page.getByTestId('visitor-holders')).toContainText('Camille');
  // The ideas, the reminder without the anonymous mode: not « Personne ne
  // saura que c'est toi. »
  await expect(page.getByTestId('draw-remind')).toHaveText(
    'Coche ce que tu offres.',
  );
  await expect(page.getByTestId('visitor-person')).toContainText(
    'Un circuit de billes',
  );
  await page.close();
});

test('in anonymous mode the reminder says that no one will know', async () => {
  const page = await open();
  await page.getByTestId('mode-switch').click();
  await expect(page.getByTestId('draw-remind')).toHaveText(
    'Coche ce que tu offres. Personne ne saura que c’est toi.',
  );
  await page.close();
});

test('a list held by its own person shows them once', async () => {
  const mine = await (
    await camille().post('/api/lists', {
      data: { icon: { emoji: '🎁', color: 'pine' }, withMe: true },
    })
  ).json();
  await camille().post(`/api/lists/${mine.id}/ideas`, {
    data: {
      listPersonId: (
        await (await camille().get(`/api/lists/${mine.id}`)).json()
      ).people[0].id,
      text: 'Un carnet',
    },
  });
  await camille().put(`/api/lists/${mine.id}/sharing`, {
    data: { stage: 'link' },
  });
  const token = (await (await camille().get(`/api/lists/${mine.id}`)).json())
    .list.shareToken;
  const page = await state.mamie!.newPage();
  await page.goto(`/l/${token}`);
  await hydrated(page);
  await expect(page.getByTestId('solo-person')).toHaveText('Camille');
  await expect(page.getByRole('heading', { name: 'Camille' })).toHaveCount(1);
  await expect(page.getByTestId('visitor-person').locator('h2')).toHaveCount(0);
  await page.close();
});

test('with two people, the head of today comes back', async () => {
  await addPerson('Zoé');
  const page = await open();
  await expect(page.getByTestId('solo-person')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Noël de Léo',
  );
  await expect(page.getByTestId('visitor-person')).toHaveCount(2);
  await page.close();
});
