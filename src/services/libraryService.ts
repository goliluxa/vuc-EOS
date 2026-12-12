const LIBRARY_EXTERNAL_URL =
  import.meta.env.VITE_LIBRARY_URL?.trim() ||
  'https://xn--80abaqnbpf2a4b.xn--21-dlc2ep.xn--p1ai';

export function getLibraryUrl(source: 'home' | 'portal' | 'guest'): string {
  const url = new URL(LIBRARY_EXTERNAL_URL, window.location.origin);
  url.searchParams.set('from', `vuc_ios_${source}`);
  return url.href;
}
