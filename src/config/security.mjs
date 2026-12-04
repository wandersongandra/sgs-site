const challenge = 'https://challenges.cloudflare.com';
export const staticHeaders = {
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

export function contentSecurityPolicy(scriptHashes, styleHashes) {
  return [
    "default-src 'self'",
    ["script-src 'self'", challenge, ...scriptHashes].join(' '),
    "style-src 'self'",
    ["style-src-elem 'self'", ...styleHashes].join(' '),
    "style-src-attr 'none'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self' ${challenge}`,
    `frame-src ${challenge}`,
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join('; ');
}
