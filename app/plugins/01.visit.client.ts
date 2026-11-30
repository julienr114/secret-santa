// The router tells the visit about each screen it shows, with its place in
// the history (the `position` written into the state of each entry by the
// router): « Retour » goes back in the history only to a screen of this
// visit, never to a page from before it or from another site.
export default defineNuxtPlugin(() => {
  const router = useRouter();
  const position = () => Number(window.history.state?.position ?? 0);
  beginVisit(position());
  router.afterEach((to, _from, failure) => {
    if (!failure) noteScreen(position(), to.fullPath);
  });
});
