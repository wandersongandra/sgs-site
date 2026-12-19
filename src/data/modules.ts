import { modulePages } from './module-pages.ts';

export const moduleStatusLabels = [
  'Aprovada', 'Liberada', 'Em ação', 'Publicado', 'Em tratativa', 'Concluída',
  'Em curso', 'Centralizado', 'Regular', 'Atenção', 'Assinada', 'Atualizado',
  'Versionado', 'Assinado', 'Autêntico', 'Ativa', 'PDF pronto', 'Consolidado',
  'Tempo real', 'Disponível',
] as const;

export type ModuleStatus = (typeof moduleStatusLabels)[number];
export type ModuleStatusTone = 'ok' | 'info' | 'warn';
export type ModuleCategory = 'campo' | 'gestao' | 'saude' | 'docs' | 'relatorios';

export interface ModuleFaq {
  readonly q: string;
  readonly a: string;
}

export interface ModuleWorkflowStep {
  readonly title: string;
  readonly text: string;
}

export interface ModulePageContent {
  readonly eyebrow: string;
  readonly metaDescription: string;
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
  readonly status: ModuleStatus;
  readonly statusTone: ModuleStatusTone;
  readonly publishPage: boolean;
  readonly page?: ModulePageContent;
}

export interface ModuleSummaryRow {
  readonly main: string;
  readonly sub: string;
  readonly badge: ModuleStatus;
  readonly tone: ModuleStatusTone;
}

export interface ModuleGroup {
  readonly id: ModuleCategory;
  readonly title: string;
  readonly lead: string;
  readonly mockLabel: string;
  readonly items: readonly ModuleItem[];
  readonly summaryRows: readonly ModuleSummaryRow[];
}

const item = (
  category: ModuleCategory,
  name: string,
  full: string,
  desc: string,
  icon: string,
  status: ModuleStatus,
  statusTone: ModuleStatusTone,
  publishPage = false,
): ModuleItem => {
  const slug = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return {
    name, full, desc, shortSummary: desc, icon, status, statusTone,
    slug: slug,
    category,
    publishPage,
    ...(publishPage ? { page: modulePages[slug] } : {}),
  };
};

export const moduleGroups = [
  {
    id: 'campo', title: 'Campo e operação',
    lead: 'O que acontece na frente de trabalho, com aprovação e evidências.', mockLabel: 'Rotina de campo',
    items: [
      item('campo', 'APR', 'Análise Preliminar de Risco', 'Itens, evidências e fluxo de aprovação antes da atividade.', 'shield', 'Aprovada', 'ok', true),
      item('campo', 'PT', 'Permissão de Trabalho', 'Altura, confinado, quente, eletricidade e escavação.', 'permit', 'Liberada', 'info', true),
      item('campo', 'ARR', 'Avaliação e Registro de Risco', 'Registro de risco no fluxo operacional.', 'alert', 'Em ação', 'warn'),
      item('campo', 'DDS', 'Diálogo Diário de Segurança', 'Publicação e rastreio do diálogo do turno.', 'chat', 'Publicado', 'ok'),
      item('campo', 'DID', 'Diário de Início do Dia', 'Alinhamento operacional antes da jornada.', 'sunrise', 'Publicado', 'ok'),
      item('campo', 'Checklists', 'Checklists', 'Modelos e execuções com não conformidades e ações.', 'check', 'Em ação', 'warn', true),
    ],
    summaryRows: [
      { main: 'APR · Trabalho em altura', sub: 'Itens, fotos e aprovação antes da atividade', badge: 'Aprovada', tone: 'ok' },
      { main: 'PT · Espaço confinado', sub: 'Altura, confinado, quente, elétrica e escavação', badge: 'Liberada', tone: 'info' },
      { main: 'Checklist · Inspeção de frente', sub: 'Modelos com não conformidades e ações', badge: 'Em ação', tone: 'warn' },
      { main: 'DDS e DID do turno', sub: 'Publicação e alinhamento antes da jornada', badge: 'Publicado', tone: 'ok' },
    ],
  },
  {
    id: 'gestao', title: 'Gestão e conformidade',
    lead: 'Quando algo foge do padrão, o ciclo fecha com responsável e prazo.', mockLabel: 'Tratativas',
    items: [
      item('gestao', 'Não conformidades', 'Não conformidades', 'Registro, acompanhamento e vínculo com inspeções.', 'flag', 'Em tratativa', 'warn', true),
      item('gestao', 'Auditorias', 'Auditorias', 'Planejamento e execução com evidências.', 'search', 'Em curso', 'info'),
      item('gestao', 'Ações corretivas', 'Ações corretivas', 'Responsável, prazo e status até o fechamento.', 'wrench', 'Concluída', 'ok'),
      item('gestao', 'CAT', 'Comunicação de Acidente de Trabalho', 'Registro de CAT no fluxo de segurança do trabalho.', 'med', 'Centralizado', 'info'),
    ],
    summaryRows: [
      { main: 'Não conformidades', sub: 'Vínculo direto com inspeções de campo', badge: 'Em tratativa', tone: 'warn' },
      { main: 'Ações corretivas', sub: 'Responsável, prazo e status até o fechamento', badge: 'Concluída', tone: 'ok' },
      { main: 'Auditorias internas', sub: 'Planejamento e execução com evidências', badge: 'Em curso', tone: 'info' },
      { main: 'CAT', sub: 'Registro estruturado no fluxo de SST', badge: 'Centralizado', tone: 'info' },
    ],
  },
  {
    id: 'saude', title: 'Saúde ocupacional',
    lead: 'Obrigações de pessoas com vencimentos sob controle.', mockLabel: 'Pessoas',
    items: [
      item('saude', 'Treinamentos', 'Treinamentos', 'Obrigações, vencimentos e certificados.', 'book', 'Regular', 'ok', true),
      item('saude', 'Exames médicos', 'Exames médicos', 'Controle de exames e prazos ocupacionais.', 'heart', 'Atenção', 'warn'),
      item('saude', 'EPI', 'Equipamento de Proteção Individual', 'Catálogo, fichas e atribuições.', 'hardhat', 'Assinada', 'info'),
      item('saude', 'Calendário', 'Calendário de segurança', 'Agenda de eventos e compromissos.', 'cal', 'Atualizado', 'ok'),
    ],
    summaryRows: [
      { main: 'Treinamentos', sub: 'Obrigações, vencimentos e certificados', badge: 'Regular', tone: 'ok' },
      { main: 'Exames médicos', sub: 'Controle de exames e prazos ocupacionais', badge: 'Atenção', tone: 'warn' },
      { main: 'Gestão de EPI', sub: 'Catálogo, fichas e atribuições', badge: 'Assinada', tone: 'info' },
      { main: 'Calendário de segurança', sub: 'Agenda de eventos e compromissos', badge: 'Atualizado', tone: 'ok' },
    ],
  },
  {
    id: 'docs', title: 'Controle de documentos',
    lead: 'PDFs com versionamento, assinatura e verificação pública.', mockLabel: 'Documentos',
    items: [
      item('docs', 'Acervo', 'Acervo documental', 'Documentos com rastreabilidade e pendências.', 'folder', 'Versionado', 'ok', true),
      item('docs', 'Assinaturas', 'Assinaturas', 'Fluxo de assinatura de documentos.', 'pen', 'Assinado', 'info'),
      item('docs', 'Verificação', 'Verificação pública', 'Página para validar autenticidade do documento.', 'badge', 'Autêntico', 'ok'),
      item('docs', 'Importação', 'Importação', 'Entrada assistida, inclusive com apoio de IA.', 'upload', 'Ativa', 'info'),
    ],
    summaryRows: [
      { main: 'Acervo documental', sub: 'Documentos com versionamento e rastreabilidade', badge: 'Versionado', tone: 'ok' },
      { main: 'Fluxo de assinaturas', sub: 'Registro claro de quem validou e quando', badge: 'Assinado', tone: 'info' },
      { main: 'Verificação pública', sub: 'Conferência de autenticidade sem abrir a operação', badge: 'Autêntico', tone: 'ok' },
      { main: 'Importação assistida', sub: 'Entrada de documentos com apoio de IA', badge: 'Ativa', tone: 'info' },
    ],
  },
  {
    id: 'relatorios', title: 'Relatórios e indicadores',
    lead: 'Do registro na obra ao painel de quem decide.', mockLabel: 'Indicadores',
    items: [
      item('relatorios', 'Relatórios', 'Central de relatórios', 'Saídas operacionais consolidadas.', 'report', 'Disponível', 'info'),
      item('relatorios', 'Fotos', 'Relatório fotográfico', 'Evidências visuais organizadas por contexto.', 'camera', 'PDF pronto', 'ok'),
      item('relatorios', 'RDO', 'Relatório Diário de Obra', 'Registro diário no fluxo de segurança.', 'clipboard', 'Consolidado', 'info', true),
      item('relatorios', 'Indicadores', 'Indicadores', 'Visão executiva de conformidade.', 'chart', 'Tempo real', 'ok'),
    ],
    summaryRows: [
      { main: 'Relatório fotográfico', sub: 'Evidências visuais organizadas por contexto', badge: 'PDF pronto', tone: 'ok' },
      { main: 'RDO', sub: 'Relatório Diário de Obra no fluxo de SST', badge: 'Consolidado', tone: 'info' },
      { main: 'Indicadores', sub: 'Visão executiva de conformidade e pendências', badge: 'Tempo real', tone: 'ok' },
      { main: 'Central de relatórios', sub: 'Saídas operacionais consolidadas', badge: 'Disponível', tone: 'info' },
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
