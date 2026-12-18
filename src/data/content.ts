/** Conteúdo derivado apenas do repositório sgsseguranca / app em produção. */

export const audiences = [
  {
    title: 'Gestores',
    text: 'Acompanhe conformidade e pendências em um painel único, sem caçar informação em planilha.',
  },
  {
    title: 'Técnicos de segurança',
    text: 'Registre APR, PT, checklists e evidências no celular, com apoio mesmo sem internet nos módulos preparados.',
  },
  {
    title: 'Administradores',
    text: 'Organize empresas, unidades, usuários e permissões com isolamento entre clientes.',
  },
  {
    title: 'Auditores',
    text: 'Consulte histórico, documentos versionados e verificação de autenticidade.',
  },
  {
    title: 'Equipes operacionais',
    text: 'Participe do diálogo diário, do início do dia e das pendências da obra ou planta.',
  },
] as const;

export { moduleGroups } from './modules';

export const offlineCaps = [
  {
    name: 'APR, PT, checklists e não conformidades',
    status: 'Dá para ler e registrar sem internet; sincroniza depois.',
  },
  {
    name: 'ARR, início do dia e unidades',
    status: 'Consulta do que já estiver no aparelho.',
  },
  {
    name: 'DDS, RDO, treinamentos e exames',
    status: 'Precisam de conexão com o servidor.',
  },
] as const;

export const journeySteps = [
  {
    n: '01',
    title: 'Registra no campo',
    text: 'O técnico preenche checklist, APR ou PT no celular, com foto e observação.',
  },
  {
    n: '02',
    title: 'Assina e aprova',
    text: 'O fluxo de aprovação e assinatura deixa claro quem validou e quando.',
  },
  {
    n: '03',
    title: 'Vira evidência',
    text: 'O registro entra no acervo, no relatório ou na tratativa, pronto para auditoria.',
  },
  {
    n: '04',
    title: 'Aparece nos indicadores',
    text: 'Gestores veem pendências e conformidade sem montar planilha na mão.',
  },
] as const;

export const sophieTasks = [
  'Análise de APR e PT',
  'Sugestão de DDS',
  'Leitura de checklists',
  'Insights da operação',
  'Apoio a relatório fotográfico',
  'Chat com dados do sistema',
] as const;

export const sophieChat = [
  { role: 'user', text: 'Quais APRs de altura estão pendentes de aprovação?' },
  {
    role: 'sophie',
    text: 'Encontrei 3 APRs de trabalho em altura aguardando aprovação. Quer que eu resuma os riscos mais citados?',
  },
  { role: 'user', text: 'Sim, e sugira um DDS curto para o turno da tarde.' },
  {
    role: 'sophie',
    text: 'Riscos mais citados: queda, ancoragem e clima. Preparei um rascunho de DDS focado nesses três pontos.',
  },
] as const;

export const securityPoints = [
  {
    title: 'Cada cliente no seu espaço',
    text: 'Consultas, arquivos e relatórios ficam isolados entre empresas. O banco reforça esse limite.',
  },
  {
    title: 'LGPD no dia a dia',
    text: 'Dados pessoais só o necessário. Informações de saúde com acesso restrito.',
  },
  {
    title: 'Acesso protegido',
    text: 'Login com verificação em duas etapas, sessões rastreáveis e permissões por função.',
  },
  {
    title: 'Trilha de auditoria',
    text: 'Ações importantes ficam registradas para apuração e conformidade.',
  },
] as const;

export const faqs = [
  {
    q: 'O SGS é um aplicativo de celular?',
    a: 'É um sistema web que funciona bem no celular. Técnicos usam o modo campo no navegador, com uso offline nos módulos preparados. Não há app nativo separado neste produto.',
  },
  {
    q: 'Dá para trabalhar sem internet?',
    a: 'Sim, na APR, na PT, nos checklists e nas não conformidades: dá para ler e registrar sem conexão e sincronizar depois. Outros módulos só consultam o que já estiver no aparelho ou pedem internet.',
  },
  {
    q: 'O que é a Sophie?',
    a: 'Sophie é a assistência de IA do SGS. Ela ajuda a analisar APR e PT, sugerir DDS, ler checklists e conversar com dados da sua empresa, com controle de acesso e cuidado com informações sensíveis.',
  },
  {
    q: 'Como funciona a verificação de documentos?',
    a: 'Documentos do sistema podem ser conferidos em páginas públicas de verificação, para validar autenticidade sem abrir o restante da operação.',
  },
  {
    q: 'Quais módulos o SGS tem?',
    a: 'São 22 módulos em cinco frentes: campo e operação (APR, PT, ARR, DDS, DID e checklists), gestão e conformidade (não conformidades, auditorias, ações corretivas e CAT), saúde ocupacional (treinamentos, exames médicos, EPI e calendário), controle de documentos (acervo, assinaturas, verificação pública e importação) e relatórios e indicadores (central de relatórios, relatório fotográfico, RDO e indicadores).',
  },
  {
    q: 'Para quem é o SGS?',
    a: 'Para gestores, técnicos de segurança, administradores, auditores e equipes operacionais. Cada função acessa o que precisa, com permissões por perfil.',
  },
  {
    q: 'Dá para atender várias empresas ou unidades?',
    a: 'Sim. O SGS organiza empresas, unidades, usuários e permissões, e mantém os dados de cada cliente isolados dos demais.',
  },
  {
    q: 'Quais planos e preços existem?',
    a: 'Os planos são sob consulta. Fale conosco no WhatsApp para entender o cenário da sua operação.',
  },
  {
    q: 'Onde acesso o sistema?',
    a: 'Em app.sgsseguranca.com.br. Este site apresenta o produto; o login fica no endereço do aplicativo.',
  },
] as const;

export const valuePoints = [
  {
    title: 'Campo e escritório no mesmo fluxo',
    text: 'Do checklist na obra ao PDF assinado e ao indicador no painel, sem retrabalho.',
  },
  {
    title: 'Conformidade com evidência',
    text: 'Aprovações, anexos, fotos e histórico sustentam a decisão e a fiscalização.',
  },
  {
    title: 'Várias empresas, cada uma isolada',
    text: 'Pensado para operar clientes e unidades com permissões claras e escala.',
  },
] as const;
