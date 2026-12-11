// Settings for the site's behaviour. See docs/behaviour.md.

// The site visit form is sent through Netlify Forms: Netlify finds the two forms in the built pages when the site is
// deployed, keeps every request, and emails it to the office's inbox (admin@rabinohomebuilders.estate, set in the
// Netlify dashboard: docs/deployment.md). No address or key of any mail service is kept in the site.
//   FORM_NAMES   the name of each form, as the Netlify dashboard lists it: the full one on Contact, the short one in
//                every footer. Change one and the dashboard starts a new form under the new name.
//   FORM_ACTION  where a request is posted, and the page Netlify shows after it when the browser runs no JavaScript.
export const FORM_NAMES = { full: 'site-visit', foot: 'site-visit-short' };
export const FORM_ACTION = '/thank-you/';

// The logo entrance never ends sooner than this, never lasts longer than this,
// and takes this long to fly into the header.
export const INTRO_MIN_MS = 2700;
export const INTRO_MAX_MS = 4800;
export const INTRO_LEAVE_MS = 850;
