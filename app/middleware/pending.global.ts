import { FIRST_NAME_PAGE, firstNameFrom } from '#shared/utils/firstName';
import { stripLocale } from '#shared/utils/localizedPath';

// An address proved by a link or a code, with no account yet, gives its
// first name before anything else (ticket 180, V3Prenom): every page sends
// it to « Comment tu t'appelles ? », and the page asked for opens after.
// The login pages stay open: it can ask for another link.
export default defineNuxtRouteMiddleware((to) => {
  const { session } = useUserSession();
  if (!session.value?.pending) return;
  const path = stripLocale(to.path).path;
  if (path === FIRST_NAME_PAGE || path.startsWith('/login')) return;
  return navigateTo(firstNameFrom(to.fullPath), { replace: true });
});
