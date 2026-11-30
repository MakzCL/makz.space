// Sync server (Supabase). The key is the public "publishable" key: it only
// allows calling the dairy_* functions, which each check the phone's own
// secret device key. Leave SYNC_URL empty to build an app without sync.
export const SYNC_URL = 'https://lqlcsfgfsosavolujnku.supabase.co';
export const SYNC_KEY = 'sb_publishable_dBCKrK7sK5ll-w0JyFeShg_YxEw7Egk';

// Where the web version and the invite page are published (Cloudflare Pages).
// Invite links point here; the browser version can be used from it too.
export const RELEASE_URL = 'https://dairy-herd.pages.dev';
// Branches other than main are built by Cloudflare Pages as previews at <branch>.dairy-herd.pages.dev.
// A preview shows a label and makes invite links to itself, so testers stay on the preview.
export const IS_PREVIEW = typeof location !== 'undefined' && location.hostname.endsWith('.dairy-herd.pages.dev');
export const WEB_URL = IS_PREVIEW ? location.origin : RELEASE_URL;
