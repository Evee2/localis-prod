import { createHmac, timingSafeEqual } from 'node:crypto';

const TOKEN_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function base64UrlDecode(input) {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padding = padded.length % 4 === 0 ? '' : '='.repeat(4 - (padded.length % 4));
  return Buffer.from(padded + padding, 'base64').toString('utf8');
}

function sign(data, secret) {
  return base64UrlEncode(createHmac('sha256', secret).update(data).digest());
}

/**
 * Creates a signed, time-limited token. Not a full JWT implementation, but
 * follows the same header.payload.signature shape so it's easy to inspect
 * on jwt.io while debugging, and it only depends on Node's built-in crypto
 * module (no npm package to bundle for Lambda deployment).
 */
export function createToken(subject, secret) {
  const header = { alg: 'HS256', typ: 'AUTH' };
  const now = Math.floor(Date.now() / 1000);
  const payload = { sub: subject, iat: now, exp: now + TOKEN_TTL_SECONDS };

  const headerB64 = base64UrlEncode(JSON.stringify(header));
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const signature = sign(`${headerB64}.${payloadB64}`, secret);

  return `${headerB64}.${payloadB64}.${signature}`;
}

export function verifyToken(token, secret) {
  if (!token || typeof token !== 'string') return null;

  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [headerB64, payloadB64, signatureB64] = parts;
  const expectedSignature = sign(`${headerB64}.${payloadB64}`, secret);

  const a = Buffer.from(signatureB64);
  const b = Buffer.from(expectedSignature);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const payload = JSON.parse(base64UrlDecode(payloadB64));
    if (typeof payload.exp !== 'number' || payload.exp < Math.floor(Date.now() / 1000)) {
      return null; // expired
    }
    return payload;
  } catch {
    return null;
  }
}

function timingSafeStringEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) {
    // Still run a comparison so failure timing doesn't leak length info.
    timingSafeEqual(bufA, bufA);
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

export function checkCredentials(username, password) {
  const expectedUsername = process.env.ADMIN_USERNAME || '';
  const expectedPassword = process.env.ADMIN_PASSWORD || '';

  if (!expectedUsername || !expectedPassword) {
    return { ok: false, reason: 'not_configured' };
  }

  const usernameMatches = timingSafeStringEqual(username || '', expectedUsername);
  const passwordMatches = timingSafeStringEqual(password || '', expectedPassword);

  return { ok: usernameMatches && passwordMatches };
}

/**
 * Call at the top of any write handler (create/update/delete). Returns
 * { authorized: true } or { authorized: false, response } where `response`
 * is a ready-to-return 401 Lambda response.
 */
export function requireAuth(event, responseHeaders) {
  const authHeader =
    event?.headers?.authorization ||
    event?.headers?.Authorization ||
    '';

  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const secret = process.env.JWT_SECRET || '';

  if (!secret) {
    return {
      authorized: false,
      response: {
        statusCode: 500,
        headers: responseHeaders,
        body: JSON.stringify({ message: 'JWT_SECRET environment variable is not configured.' }),
      },
    };
  }

  const payload = verifyToken(token, secret);

  if (!payload) {
    return {
      authorized: false,
      response: {
        statusCode: 401,
        headers: responseHeaders,
        body: JSON.stringify({ message: 'Unauthorized. Please sign in again.' }),
      },
    };
  }

  return { authorized: true, payload };
}
