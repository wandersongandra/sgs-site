import { site } from '../config/site';
export const indexable = (flag: string | undefined, excluded = false) => flag === 'true' && !excluded;
export function canonicalUrl(path: string) {
  const url = new URL(path, site.url);
  if (url.origin !== site.url || url.search || url.hash) throw new Error('Canonical exige caminho do site sem query ou fragmento');
  return url.href;
}
