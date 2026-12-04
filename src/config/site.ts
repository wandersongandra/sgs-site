/**
 * Dados confirmados do produto SGS. Não inventar clientes, preços ou CNPJ.
 */

import { SITE_ORIGIN } from './origin.mjs';

export const site = {
  name: 'SGS Segurança',
  shortName: 'SGS',
  title: 'SGS Segurança | Sistema de Gestão de Segurança do Trabalho',
  description:
    'Sistema de gestão de SST para empresas: APR, PT, checklists, evidências, documentos e acompanhamento de pendências do campo ao escritório.',
  locale: 'pt-BR',
  url: SITE_ORIGIN,
  appLoginUrl: 'https://app.sgsseguranca.com.br/login',
  supportEmail: 'suporte@sgsseguranca.com.br',
  /** E.164 sem +. Número informado pelo responsável. */
  whatsapp: '553186937268',
  whatsappDisplay: '(31) 8693-7268',
  whatsappIsPlaceholder: false,
  whatsappDefaultMessage: 'Olá! Quero conhecer o SGS Segurança.',
  plansLabel: 'Planos sob consulta',
} as const;

export function whatsappUrl(message = site.whatsappDefaultMessage): string {
  const text = encodeURIComponent(message);
  return `https://wa.me/${site.whatsapp}?text=${text}`;
}
