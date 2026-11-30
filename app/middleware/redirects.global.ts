import { stripLocale } from '#shared/utils/localizedPath';
import {
  gonePathOf,
  hintsPathOf,
  invitationPathOf,
  listsPathOf,
  partyPathOf,
  pastPathOf,
} from '#shared/utils/navigation';

// The old addresses (docs/spec/v3/navigation.md, « Les anciennes
// adresses ») never give an error page: those of a group lead to its party
// (ticket 104), those of the gift hints to my list (ticket 107), « Tirages
// passés » to « Les événements passés » (ticket 108), « Listes » to the
// home (ticket 114), the invitation link of an event to its members
// (ticket 116), the pages nothing replaces to the nearest (ticket 113),
// links in emails already sent included, with their query.
export default defineNuxtRouteMiddleware((to) => {
  // The language is in the address: the old paths are read without it,
  // and the new one gets it back (the navigation is localized).
  const { path } = stripLocale(to.path);
  const moved =
    partyPathOf(path) ??
    invitationPathOf(path) ??
    hintsPathOf(path) ??
    pastPathOf(path) ??
    listsPathOf(path) ??
    gonePathOf(path);
  return moved
    ? navigateTo({ path: moved, query: to.query }, { redirectCode: 301 })
    : undefined;
});
