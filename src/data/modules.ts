import { modulePages } from './module-pages.ts';

export type ModuleCategory = 'campo' | 'gestao' | 'saude' | 'docs' | 'relatorios';

export interface ModuleFaq {
  readonly q: string;
  readonly a: string;
}

export interface ModuleWorkflowStep {
  readonly title: string;
  readonly text: string;
}

export interface ModuleDocument {
  readonly src: string;
  readonly filename: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
}

export interface ModulePageContent {
  readonly eyebrow: string;
  readonly metaDescription: string;
  readonly rule: string;
  readonly ruleSource: string;
  readonly document: ModuleDocument;
  readonly intro: readonly string[];
  readonly audience: readonly string[];
  readonly deliverables: readonly string[];
  readonly workflow: readonly ModuleWorkflowStep[];
  readonly faq: readonly ModuleFaq[];
  readonly cta: string;
  readonly sourceRefs: readonly string[];
}

export interface ModuleItem {
  readonly name: string;
  readonly full: string;
  readonly desc: string;
  readonly shortSummary: string;
  readonly icon: string;
  readonly slug: string;
  readonly category: ModuleCategory;
  readonly publishPage: boolean;
  readonly page?: ModulePageContent;
}

export interface ModuleGroup {
  readonly id: ModuleCategory;
  readonly title: string;
  readonly lead: string;
  readonly items: readonly ModuleItem[];
}

const item = (
  category: ModuleCategory,
  name: string,
  full: string,
  desc: string,
  icon: string,
  publishPage = false,
): ModuleItem => {
  const slug = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return {
    name, full, desc, shortSummary: desc, icon,
    slug: slug,
    category,
    publishPage,
    ...(publishPage ? { page: modulePages[slug] } : {}),
  };
};

export const moduleGroups = [
  {
    id: 'campo', title: 'Campo e operação',
    lead: 'O que acontece na frente de trabalho, com aprovação e evidências.',
    items: [
      item('campo', 'APR', 'Análise Preliminar de Risco', 'Itens, evidências e fluxo de aprovação antes da atividade.', 'shield', true),
      item('campo', 'PT', 'Permissão de Trabalho', 'Altura, confinado, quente, eletricidade e escavação.', 'permit', true),
      item('campo', 'ARR', 'Avaliação e Registro de Risco', 'Registro de risco no fluxo operacional.', 'alert'),
      item('campo', 'DDS', 'Diálogo Diário de Segurança', 'Publicação e rastreio do diálogo do turno.', 'chat'),
      item('campo', 'DID', 'Diário de Início do Dia', 'Alinhamento operacional antes da jornada.', 'sunrise'),
      item('campo', 'Checklists', 'Checklists', 'Modelos e execuções com não conformidades e ações.', 'check', true),
    ],
  },
  {
    id: 'gestao', title: 'Gestão e conformidade',
    lead: 'Quando algo foge do padrão, o ciclo fecha com responsável e prazo.',
    items: [
      item('gestao', 'Não conformidades', 'Não conformidades', 'Registro, acompanhamento e vínculo com inspeções.', 'flag', true),
      item('gestao', 'Auditorias', 'Auditorias', 'Planejamento e execução com evidências.', 'search'),
      item('gestao', 'Ações corretivas', 'Ações corretivas', 'Responsável, prazo e status até o fechamento.', 'wrench'),
      item('gestao', 'CAT', 'Comunicação de Acidente de Trabalho', 'Registro de CAT no fluxo de segurança do trabalho.', 'med'),
    ],
  },
  {
    id: 'saude', title: 'Saúde ocupacional',
    lead: 'Obrigações de pessoas com vencimentos sob controle.',
    items: [
      item('saude', 'Treinamentos', 'Treinamentos', 'Obrigações, vencimentos e certificados.', 'book', true),
      item('saude', 'Exames médicos', 'Exames médicos', 'Controle de exames e prazos ocupacionais.', 'heart'),
      item('saude', 'EPI', 'Equipamento de Proteção Individual', 'Catálogo, fichas e atribuições.', 'hardhat'),
      item('saude', 'Calendário', 'Calendário de segurança', 'Agenda de eventos e compromissos.', 'cal'),
    ],
  },
  {
    id: 'docs', title: 'Controle de documentos',
    lead: 'PDFs com versionamento, assinatura e verificação pública.',
    items: [
      item('docs', 'Acervo', 'Acervo documental', 'Documentos com rastreabilidade e pendências.', 'folder', true),
      item('docs', 'Assinaturas', 'Assinaturas', 'Fluxo de assinatura de documentos.', 'pen'),
      item('docs', 'Verificação', 'Verificação pública', 'Página para validar autenticidade do documento.', 'badge'),
      item('docs', 'Importação', 'Importação', 'Entrada assistida, inclusive com apoio de IA.', 'upload'),
    ],
  },
  {
    id: 'relatorios', title: 'Relatórios e indicadores',
    lead: 'Do registro na obra ao painel de quem decide.',
    items: [
      item('relatorios', 'Relatórios', 'Central de relatórios', 'Saídas operacionais consolidadas.', 'report'),
      item('relatorios', 'Fotos', 'Relatório fotográfico', 'Evidências visuais organizadas por contexto.', 'camera'),
      item('relatorios', 'RDO', 'Relatório Diário de Obra', 'Registro diário no fluxo de segurança.', 'clipboard', true),
      item('relatorios', 'Indicadores', 'Indicadores', 'Visão executiva de conformidade.', 'chart'),
    ],
  },
] as const satisfies readonly ModuleGroup[];

export const allModules = moduleGroups.flatMap((group) => group.items);
export const moduleCount = allModules.length;

export function assertPublicationInvariant(
  modules: readonly Pick<ModuleItem, 'slug' | 'publishPage' | 'page'>[],
): void {
  const offenders = modules
    .filter((module) => module.publishPage && (!module.page || Object.keys(module.page).length === 0))
    .map((module) => module.slug);

  if (offenders.length) {
    throw new Error(`Publication invariant failed: publishPage=true sem conteúdo de detalhe para: ${offenders.join(', ')}`);
  }
}

export const publishedModules = allModules.filter((module) => module.publishPage);
assertPublicationInvariant(allModules);
