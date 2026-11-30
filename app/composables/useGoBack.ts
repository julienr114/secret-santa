/**
 * « Retour » (docs/decisions/2026-11-30-retour-comme-une-app.md): back to
 * the screen before, exactly as the gesture of the phone does, as soon as
 * this visit has one; otherwise (an email, a link, an address typed, the
 * page reloaded) the default parent opens in its place, so that the
 * gesture of the phone does not lead back to the page that was left.
 * @returns A function taking the default parent's path (with its query).
 */
export const useGoBack = () => {
  const router = useRouter();
  const visit = useVisit();
  return (parent: string) =>
    visit.canGoBack() ? router.back() : navigateTo(parent, { replace: true });
};

/**
 * What ends a page (deleting a list, no longer holding it): back to the
 * screen before the page, the page being left behind; the default parent
 * in its place when nothing came before it.
 * @returns A function taking the page's path and its default parent.
 */
export const useLeavePage = () => {
  const router = useRouter();
  const visit = useVisit();
  return async (page: string, fallback: string) => {
    const steps = visit.stepsBefore(page);
    if (steps === null) return navigateTo(fallback, { replace: true });
    router.go(-steps);
  };
};
