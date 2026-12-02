import { HOME } from '~/composables/queries/useSession';
import { loginFrom } from '#shared/utils/safeNext';
import { stripLocale } from '#shared/utils/localizedPath';

// Pages of a logged-in account. Creating a group is open to any account:
// the server checks its quota. The rest of /admin is for organisers and
// super-admins, and some pages for super-admins only. Which groups an
// organiser may open is decided by the server.
const NEW_GROUP = '/admin/groupes/nouveau';
const SUPER_ONLY = [
  '/admin/guide-de-style',
  '/admin/signalements',
  '/admin/comptes',
  '/admin/groupes',
  '/admin/listes',
];

export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn, user, fetch } = useUserSession();
  if (!loggedIn.value) return navigateTo(loginFrom(to.fullPath));
  // The language is in the address: the paths are read without it.
  const path = stripLocale(to.path).path;
  if (!path.startsWith('/admin') || path === NEW_GROUP) return undefined;
  // The role may have changed since the session was read: a member who
  // was just made an organiser must not be turned away.
  if (user.value?.role === 'member') await fetch();
  if (!loggedIn.value) return navigateTo(loginFrom(to.fullPath));
  // The administration's home is /admin itself, not what lies under it.
  const superOnly =
    path === '/admin' ||
    SUPER_ONLY.some((one) => path === one || path.startsWith(`${one}/`));
  return user.value?.role === 'member' ||
    (superOnly && user.value?.role !== 'super_admin')
    ? navigateTo(HOME)
    : undefined;
});
