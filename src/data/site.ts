export const site = {
  name: 'SGS Segurança',
  shortName: 'SGS',
  title: 'SGS Segurança | Gestão de Segurança do Trabalho',
  description:
    'Sistema para contratadas que precisam entregar APR, PT e registros de treinamento antes de iniciar um serviço em uma planta ou obra.',
  locale: 'pt-BR',
  canonicalUrl: 'https://sgsseguranca.com.br',
  url: 'https://sgsseguranca.com.br',
  appUrl: 'https://app.sgsseguranca.com.br',
  controllerName: 'Gandra Tecnologia',
  supportEmail: 'suporte@sgsseguranca.com.br',
  whatsapp: '553186937268',
  whatsappDisplay: '(31) 98693-7268',
  whatsappIsPlaceholder: false,
  whatsappDefaultMessage: 'Olá! Quero conhecer o SGS Segurança.',
  availabilityNotice: 'O SGS está em testes e ainda não está à venda.',
  contentUpdatedAt: '2026-12-21',
  contentUpdatedLabel: '18 de dezembro de 2026',
} as const;

/**
 * Origin fallback for edge security headers. Onda 2.3 measured the effective
 * zone policy at the apex, www, 404 and app hosts: max-age=31536000 with
 * includeSubDomains, without preload. The zone policy takes precedence over
 * this fallback; keep preload disabled until the complete subdomain inventory
 * is verified.
 */
export const edgePolicy = {
  hsts: {
    value: 'max-age=31536000; includeSubDomains',
    preload: false,
  },
} as const;

export const homeNavigation = [
  { id: 'fluxo', label: 'APR e PT' },
  { id: 'offline', label: 'Offline' },
  { id: 'modulos', label: 'Módulos' },
  { id: 'sobre', label: 'Sobre o SGS' },
] as const;

export const footerSectionLinks = [
  { id: 'fluxo', label: 'APR e PT' },
  { id: 'offline', label: 'Modo offline' },
  { id: 'modulos', label: '22 módulos' },
  { id: 'sobre', label: 'Sobre o SGS' },
] as const;

export const footerPageLinks = [
  { href: '/modulos/', label: 'Catálogo de módulos' },
  { href: '/privacidade/', label: 'Privacidade' },
  { href: '/termos/', label: 'Termos de uso' },
] as const;

export type HomeSectionId = (typeof homeNavigation)[number]['id'];
export type PagePath = '/' | '/modulos/' | '/privacidade/' | '/termos/';
export type BreadcrumbItem = Readonly<{ label: string; href: string }>;
export type JsonLd = Readonly<Record<string, unknown>>;

export function homeSectionHref(pathname: string, section: HomeSectionId | 'topo'): string {
  return pathname === '/' ? `#${section}` : `/#${section}`;
}

export function pagePathIsActive(pathname: string, pagePath: PagePath): boolean {
  const normalize = (value: string) => (value === '/' ? '/' : value.replace(/\/+$/, ''));
  return normalize(pathname) === normalize(pagePath);
}

export function whatsappUrl(message: string = site.whatsappDefaultMessage): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function breadcrumbJsonLd(items: readonly BreadcrumbItem[]): JsonLd {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: new URL(item.href, site.canonicalUrl).href,
    })),
  };
}
