const TOKEN_KEY = 'localis_admin_token';

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY);
}

function decodePayload(token) {
  try {
    const [, payloadB64] = token.split('.');
    const padded = payloadB64.replace(/-/g, '+').replace(/_/g, '/');
    const padding = padded.length % 4 === 0 ? '' : '='.repeat(4 - (padded.length % 4));
    return JSON.parse(atob(padded + padding));
  } catch {
    return null;
  }
}

/**
 * Cheap client-side check so the UI can redirect immediately without an
 * extra network round trip. The Lambda functions independently re-verify
 * the token's signature on every write — this check is just for UX, not
 * the actual security boundary.
 */
export function isAuthenticated() {
  const token = getToken();
  if (!token) return false;

  const payload = decodePayload(token);
  if (!payload || typeof payload.exp !== 'number') return false;

  return payload.exp > Math.floor(Date.now() / 1000);
}

export function logout() {
  clearToken();
}
