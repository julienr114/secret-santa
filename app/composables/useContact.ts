/**
 * The address to write to about one's data (ticket 131): in the
 * configuration, empty until it exists. A public page that needs it
 * answers 404 without it (`required`), and a screen that would offer to
 * write shows nothing.
 * @param required - Answer 404 when there is no address.
 * @returns The address, or an empty text.
 */
export const useContact = (required = false): string => {
  const contact = String(useRuntimeConfig().public.contactEmail ?? '');
  if (required && !contact) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Not Found',
      fatal: true,
    });
  }
  return contact;
};
