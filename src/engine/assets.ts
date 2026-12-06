const ASSET_BASE =
  typeof import.meta !== 'undefined' &&
  (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL
    ? (import.meta as { env?: { BASE_URL?: string } }).env!.BASE_URL!
    : '/';

export function resolveAppAssetUrl(path: string): string {
  if (!path) return path;
  if (path.startsWith('data:') || path.startsWith('blob:') || /^https?:\/\//i.test(path)) {
    return path;
  }
  const clean = path.replace(/^\.\//, '').replace(/^\/+/, '');
  const base = ASSET_BASE.endsWith('/') ? ASSET_BASE : `${ASSET_BASE}/`;
  return `${base}${clean}`;
}

export const STUDIO_ARTWORK = {
  titleBackdrop: resolveAppAssetUrl('assets/images/title_stage_backdrop_1796433675993.jpg'),
  memberBanner: resolveAppAssetUrl('assets/images/banner_member_stage_1796433677084.jpg'),
  portraitHana: resolveAppAssetUrl('assets/images/portrait_member_hana_1796433678982.jpg'),
  portraitRen: resolveAppAssetUrl('assets/images/portrait_member_ren_1796433678131.jpg'),
  portraitMina: resolveAppAssetUrl('assets/images/portrait_member_mina_1796433678587.jpg'),
  portraitKai: resolveAppAssetUrl('assets/images/portrait_member_kai_1796433678917.jpg'),
} as const;

export const ARTWORK_GALLERY: Array<{ label: string; url: string; kind: 'portrait' | 'banner' }> = [
  { label: 'Concert Studio Stage', url: STUDIO_ARTWORK.titleBackdrop, kind: 'banner' },
  { label: 'Acoustic Lounge Banner', url: STUDIO_ARTWORK.memberBanner, kind: 'banner' },
  { label: 'Hana Portrait', url: STUDIO_ARTWORK.portraitHana, kind: 'portrait' },
  { label: 'Ren Portrait', url: STUDIO_ARTWORK.portraitRen, kind: 'portrait' },
  { label: 'Mina Portrait', url: STUDIO_ARTWORK.portraitMina, kind: 'portrait' },
  { label: 'Kai Portrait', url: STUDIO_ARTWORK.portraitKai, kind: 'portrait' },
];

export function createMonogramAvatarDataUrl(initials: string, bgHex: string, accentHex: string): string {
  const safeInitials = initials.slice(0, 2).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgHex}"/>
        <stop offset="100%" stop-color="${accentHex}"/>
      </linearGradient>
    </defs>
    <rect width="320" height="320" fill="url(#g)"/>
    <circle cx="160" cy="128" r="56" fill="rgba(255,255,255,0.14)"/>
    <path d="M72 288c14-56 54-88 88-88s74 32 88 88" fill="rgba(255,255,255,0.14)"/>
    <text x="160" y="176" text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="88" font-weight="700" fill="#ffffff" letter-spacing="-2">${safeInitials}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
