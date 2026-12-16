export function mediaUrl(url?: string | null) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
  const api = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
  const origin = api.replace(/\/api\/v1\/?$/, '');
  return `${origin}${url.startsWith('/') ? url : `/${url}`}`;
}

export function thumb(url?: string | null, width = 480) {
  const resolved = mediaUrl(url);
  if (!resolved) return '';
  try {
    const parsed = new URL(resolved);
    if (parsed.hostname.includes('res.cloudinary.com') && parsed.pathname.includes('/upload/')) {
      if (!/\/upload\/(?:[^/]+,)*w_\d+/.test(parsed.pathname)) {
        parsed.pathname = parsed.pathname.replace(
          '/upload/',
          `/upload/f_auto,q_auto,c_fill,w_${width}/`,
        );
      }
      return parsed.toString();
    }
    if (parsed.hostname.includes('unsplash.com')) {
      parsed.searchParams.set('auto', 'format');
      parsed.searchParams.set('fit', 'crop');
      parsed.searchParams.set('w', String(width));
      parsed.searchParams.set('q', '70');
      return parsed.toString();
    }
  } catch {
    return resolved;
  }
  return resolved;
}

const CLOUD = 'https://res.cloudinary.com/dxleke2ws/image/upload';

export const IMAGES = {
  hero: `${CLOUD}/bargnymeca/services/diagnostic-general.jpg`,
  engine: `${CLOUD}/bargnymeca/services/diagnostic-moteur.jpg`,
  tools: `${CLOUD}/bargnymeca/services/diagnostic-electronique.jpg`,
  bay: `${CLOUD}/bargnymeca/services/recherche-de-panne.jpg`,
  car: `${CLOUD}/bargnymeca/services/diagnostic-avant-achat.jpg`,
  hood: `${CLOUD}/bargnymeca/services/diagnostic-moteur.jpg`,
};

export const SERVICE_FALLBACK: Record<string, string> = {
  'diagnostic-electronique': `${CLOUD}/bargnymeca/services/diagnostic-electronique.jpg`,
  'diagnostic-moteur': `${CLOUD}/bargnymeca/services/diagnostic-moteur.jpg`,
  'diagnostic-general': `${CLOUD}/bargnymeca/services/diagnostic-general.jpg`,
  'diagnostic-avant-achat': `${CLOUD}/bargnymeca/services/diagnostic-avant-achat.jpg`,
  'recherche-de-panne': `${CLOUD}/bargnymeca/services/recherche-de-panne.jpg`,
};
