// The gallery changes files in the site folder (move, delete, process): it is dev only, and it answers only its
// own page. Another site open in the same browser must not reach a dev server on localhost.
import { defineEventHandler, createError, getRequestHeader } from '#imports';
export default defineEventHandler((event) => {
  if (!/^\/(?:api\/ds|ds-files)(?:[/?]|$)/.test(event.path)) return;
  if (!import.meta.dev) throw createError({ statusCode: 404, statusMessage: 'Not Found' });
  const from = getRequestHeader(event, 'sec-fetch-site');
  if (from && from !== 'same-origin' && from !== 'none') {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' });
  }
});
