/**
 * Only allow http/https URLs to be rendered as clickable links. Business
 * data (imageUrl, socialLink) is admin-entered, but validating at render
 * time means a stray javascript: or data: URI can never execute just by
 * being stored — defense in depth beyond "only admins can write this".
 */
export function safeExternalUrl(url) {
  if (!url || typeof url !== 'string') return null;

  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return url;
    }
  } catch {
    return null;
  }

  return null;
}
