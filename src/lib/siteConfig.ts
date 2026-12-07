export const DEFAULT_SITE_URL = 'https://korumtas.com';
export const CONTACT_EMAIL = 'korumtashuseyin@gmail.com';

export const SOCIAL_LINKS = {
  email: CONTACT_EMAIL,
  linkedin: 'https://www.linkedin.com/in/h%C3%BCseyin-korumta%C5%9F-05379128a/',
  instagram: 'https://www.instagram.com/korumtashuseyin/',
  github: 'https://github.com/strovem',
} as const;

export function getSiteUrl(rawUrl: string | undefined = process.env.NEXT_PUBLIC_SITE_URL): string {
  const candidate = (rawUrl || DEFAULT_SITE_URL).trim();
  const normalized = candidate.replace(/\/+$/, '');
  return normalized || DEFAULT_SITE_URL;
}

export function buildPortfolioDeepLink(
  baseUrl: string,
  appId: string,
  section?: string,
  deckSlug?: string
): string {
  const root = `${getSiteUrl(baseUrl)}/`;
  const params = new URLSearchParams();
  params.set('app', appId);
  if (appId === 'finder' && section) {
    params.set('section', section);
  }
  if (appId === 'powerpoint' && deckSlug) {
    params.set('deck', deckSlug);
  }
  return `${root}?${params.toString()}`;
}
