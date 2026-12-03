// Umami, served from this site's own origin (shared/lib/analytics-proxy.ts) so ad blockers that block the Umami host, or
// the usual tracker file names, let it through. Follows the Umami Proxy Playbook. Loaded in production builds only, and
// only when VITE_UMAMI_WEBSITE_ID is set, so local work and forks stay out of the stats.
// Client-safe: the Umami server's address lives in the proxy only, never in browser code.

/** Where the proxy lives on this site. Neutral names: blocklists match umami, analytics, track, stats, collect, script.js. */
export const ANALYTICS_PATH = '/_e'

export const umamiWebsiteId = (import.meta.env.VITE_UMAMI_WEBSITE_ID as string | undefined)?.trim() || undefined

/**
 * The tracker's <script> for the root route's head. No data-host-url: the tracker posts to the folder of its own script,
 * so loading it from /_e/ sends its events through the proxy too.
 */
export const analyticsScripts =
  import.meta.env.PROD && umamiWebsiteId ? [{ src: `${ANALYTICS_PATH}/p.js`, defer: true, 'data-website-id': umamiWebsiteId }] : []
