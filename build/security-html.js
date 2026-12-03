/**
 * Build-only Vite plugin: adds a Content-Security-Policy, a referrer policy and
 * preconnect hints for the API/media origins to the production index.html.
 * Dev is skipped because the React refresh preamble is an inline script.
 */
const FONT_CSS = 'https://fonts.googleapis.com'
const FONT_FILES = 'https://fonts.gstatic.com'

function originOf(value) {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.hostname === 'localhost' ? url.origin : null
  } catch {
    return null // relative values such as /api/v1 stay same-origin
  }
}

export function buildContentSecurityPolicy({ apiBaseUrl, mediaBaseUrl } = {}) {
  const backends = [...new Set([originOf(apiBaseUrl), originOf(mediaBaseUrl)].filter(Boolean))]
  const directives = {
    'default-src': ["'self'"],
    'script-src': ["'self'"],
    // Component libraries set inline style attributes; scripts stay strict.
    'style-src': ["'self'", "'unsafe-inline'", FONT_CSS],
    'font-src': ["'self'", FONT_FILES],
    // Product, clinic and payment QR images are https-only (see shared/lib/url.js).
    'img-src': ["'self'", 'data:', 'blob:', 'https:'],
    'connect-src': ["'self'", ...backends],
    'object-src': ["'none'"],
    'frame-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'upgrade-insecure-requests': [],
  }
  return Object.entries(directives)
    .map(([name, values]) => [name, ...values].join(' '))
    .join('; ')
}

export default function securityHtml(env) {
  const backends = [
    ...new Set([originOf(env.VITE_API_BASE_URL), originOf(env.VITE_MEDIA_BASE_URL)]),
  ].filter(Boolean)
  return {
    name: 'bbone-security-html',
    apply: 'build',
    transformIndexHtml() {
      const csp = buildContentSecurityPolicy({
        apiBaseUrl: env.VITE_API_BASE_URL,
        mediaBaseUrl: env.VITE_MEDIA_BASE_URL,
      })
      return [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: csp },
          injectTo: 'head-prepend',
        },
        {
          tag: 'meta',
          attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' },
          injectTo: 'head',
        },
        // Start DNS + TLS to the API early; on a cold backend this overlaps with JS download.
        ...backends.map((href) => ({
          tag: 'link',
          attrs: { rel: 'preconnect', href, crossorigin: 'use-credentials' },
          injectTo: 'head',
        })),
        { tag: 'link', attrs: { rel: 'preconnect', href: FONT_CSS }, injectTo: 'head' },
        {
          tag: 'link',
          attrs: { rel: 'preconnect', href: FONT_FILES, crossorigin: '' },
          injectTo: 'head',
        },
      ]
    },
  }
}
