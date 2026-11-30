import {
  arriveAt,
  canGoBack,
  startVisit,
  stepsBefore,
  type Visit,
} from '#shared/utils/visit';

// The screens shown since this page was opened (shared/utils/visit.ts): the
// plugin `visit.client.ts` writes it, « Retour » and the gestures that end a
// page read it. On the server it stays empty: nothing is read before the
// page is on a phone.
const visit = shallowRef<Visit>(startVisit(0));

/**
 * Starts the visit with the page opened.
 * @param position - Its place in the history of the browser.
 */
export const beginVisit = (position: number) => {
  visit.value = startVisit(position);
};

/**
 * Notes a screen now shown.
 * @param position - Its place in the history of the browser.
 * @param path - Its path, with its query.
 */
export const noteScreen = (position: number, path: string) => {
  visit.value = arriveAt(visit.value, position, path);
};

/**
 * What the visit knows of the screens before the one shown.
 * @returns Whether there is one before, and how far back the one before a
 *   page is.
 */
export const useVisit = () => ({
  canGoBack: () => canGoBack(visit.value),
  stepsBefore: (page: string) => stepsBefore(visit.value, page),
});
