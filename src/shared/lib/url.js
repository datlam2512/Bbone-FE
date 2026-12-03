/**
 * Returns the URL only when it is an https link without embedded credentials.
 * Use for every href/src that comes from API or CMS data, so `javascript:`, `data:`,
 * `http:` or `https://user:pass@host` values can never reach the DOM.
 */
export function safeExternalUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null
  } catch {
    return null
  }
}

/** Keeps only characters a dialable phone number can contain, for `tel:` links. */
export function telHref(phone) {
  const digits = typeof phone === 'string' ? phone.replace(/[^\d+]/g, '') : ''
  return digits ? 'tel:' + digits : null
}
