import { expect, test } from '@playwright/test';
import { apiLogin, hydrated } from './helpers';

// « Moi »: the icon is changed on my card, by touching my head, and it is
// the account's too (ticket 214, Q-104). The page of a draw has no pencil.
const ME = 'self-icon@example.com';

test('the icon of « Moi » changes on its card, and is the account’s', async ({
  page,
}) => {
  await apiLogin(page.request, ME);
  await page.request.put('/api/auth/profile', {
    data: { firstName: 'Mona', avatarEmoji: '🦌', avatarColor: 'plum' },
  });
  const { members } = await (await page.request.get('/api/family')).json();
  const me = members.find((m: { isSelf: boolean }) => m.isSelf);
  await page.goto(`/famille/${me.id}`);
  await hydrated(page);
  await page.getByRole('button', { name: 'L’icône de Mona' }).click();
  await page.getByTestId('icon-random').click();
  await page.getByRole('button', { name: 'Valider' }).click();
  await expect(page.getByTestId('avatar-sheet')).toHaveCount(0);
  // The account has it: one source for the icon.
  await expect
    .poll(async () => {
      const account = await (
        await page.request.get('/api/auth/sessions')
      ).json();
      return account.avatarEmoji;
    })
    .not.toBe('🦌');
});
