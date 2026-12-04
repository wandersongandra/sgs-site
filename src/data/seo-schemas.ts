import { site } from '../config/site';
import { faqs } from './content';
export function schemaFor(path: string, title: string, description: string) {
  const origin = site.url;
  const url = new URL(path, origin).href;
  const parent = path.startsWith('/modulos/') && path !== '/modulos/' ? [{ '@type': 'ListItem', position: 2, name: 'Módulos', item: origin + '/modulos/' }] : [];
  const breadcrumb = [
    { '@type': 'ListItem', position: 1, name: 'Início', item: origin + '/' },
    ...parent,
    { '@type': 'ListItem', position: 2 + parent.length, name: title.split(' | ')[0], item: url },
  ];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': origin + '/#org', name: 'Gandra Tecnologia', url: origin + '/', logo: origin + '/icon-512.png', email: site.supportEmail },
      { '@type': 'SoftwareApplication', '@id': origin + '/#software', name: site.name, applicationCategory: 'BusinessApplication', operatingSystem: 'Web', inLanguage: 'pt-BR', url: origin + '/', description: site.description, publisher: { '@id': origin + '/#org' } },
      { '@type': 'WebPage', name: title, description, url, inLanguage: 'pt-BR', about: { '@id': origin + '/#software' } },
      ...(path === '/faq/' ? [{ '@type': 'FAQPage', mainEntity: faqs.map(({q,a}) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : []),
      ...(path === '/' ? [] : [{ '@type': 'BreadcrumbList', itemListElement: breadcrumb }]),
    ],
  };
}
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}
