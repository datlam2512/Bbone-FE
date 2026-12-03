import test from 'node:test'
import assert from 'node:assert/strict'
import { safeExternalUrl, telHref } from '../src/shared/lib/url.js'
import { buildContentSecurityPolicy } from '../build/security-html.js'

test('external links from API data only allow credential-free https URLs', () => {
  assert.equal(safeExternalUrl('https://www.nhs.uk/conditions/'), 'https://www.nhs.uk/conditions/')
  for (const value of [
    'javascript:alert(1)',
    ' JAVASCRIPT:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'http://example.com',
    'https://user:pass@example.com',
    '//evil.example',
    '/relative',
    null,
    42,
  ])
    assert.equal(safeExternalUrl(value), null, String(value))
})

test('tel links keep only dialable characters', () => {
  assert.equal(telHref('+84 (28) 3855-4269'), 'tel:+842838554269')
  assert.equal(telHref('javascript:alert(1)'), 'tel:1')
  assert.equal(telHref(''), null)
})

test('production CSP keeps scripts first-party and only connects to the configured backend', () => {
  const csp = buildContentSecurityPolicy({
    apiBaseUrl: 'https://api.example.com/api/v1',
    mediaBaseUrl: 'https://api.example.com',
  })
  assert.match(csp, /script-src 'self';/)
  assert.match(csp, /connect-src 'self' https:\/\/api\.example\.com;/)
  assert.match(csp, /object-src 'none'/)
  assert.doesNotMatch(csp, /unsafe-eval/)
  assert.match(buildContentSecurityPolicy({ apiBaseUrl: '/api/v1' }), /connect-src 'self';/)
  assert.match(
    buildContentSecurityPolicy({ apiBaseUrl: 'http://evil.example' }),
    /connect-src 'self';/,
  )
})
