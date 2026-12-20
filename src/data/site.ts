export const site = {
  name: 'SGS Segurança',
  shortName: 'SGS',
  title: 'SGS Segurança | Gestão de Segurança do Trabalho',
  description:
    'Sistema para gestão de Segurança e Saúde do Trabalho: análise de risco, permissão de trabalho, checklists, documentos, treinamentos, exames e indicadores — com uso em campo e Sophie IA.',
  locale: 'pt-BR',
  canonicalUrl: 'https://sgsseguranca.com.br',
  url: 'https://sgsseguranca.com.br',
  appUrl: 'https://app.sgsseguranca.com.br',
  appLoginUrl: 'https://app.sgsseguranca.com.br/login',
  controllerName: 'Gandra Tecnologia',
  supportEmail: 'suporte@sgsseguranca.com.br',
  whatsapp: '553186937268',
  whatsappDisplay: '(31) 8693-7268',
  whatsappIsPlaceholder: false,
  whatsappDefaultMessage: 'Olá! Quero conhecer o SGS Segurança.',
  plansLabel: 'Planos sob consulta',
  contentUpdatedAt: '2026-12-18',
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
  { id: 'produto', label: 'Produto' },
  { id: 'perfis', label: 'Para quem é' },
  { id: 'modulos', label: 'Módulos' },
  { id: 'offline', label: 'Offline' },
  { id: 'sophie', label: 'Sophie IA' },
  { id: 'seguranca', label: 'Segurança' },
  { id: 'perguntas', label: 'Perguntas' },
] as const;

export const footerSectionLinks = [
  { id: 'produto', label: 'O problema' },
  { id: 'perfis', label: 'Para quem é' },
  { id: 'modulos', label: '22 módulos' },
  { id: 'offline', label: 'Modo offline' },
  { id: 'sophie', label: 'Sophie IA' },
  { id: 'seguranca', label: 'Segurança e LGPD' },
  { id: 'perguntas', label: 'Perguntas frequentes' },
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
