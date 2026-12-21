/** Conteúdo factual conferido no repositório sgsseguranca (branch main). */

export const audiences = [
  {
    title: 'Administradores da empresa',
    text: 'Organize empresas, unidades, usuários e permissões para a operação que precisa entregar documentos antes do serviço.',
  },
  {
    title: 'Técnicos de Segurança do Trabalho (TST)',
    text: 'Preencha APR, PT e checklists no celular; os limites offline de cada módulo ficam claros antes do trabalho.',
  },
  {
    title: 'Supervisores / Encarregados',
    text: 'Participe das aprovações e do acompanhamento da atividade antes do início do trabalho na planta ou na obra.',
  },
  {
    title: 'Operadores / Colaboradores',
    text: 'Consulte e assine os registros da atividade conforme a permissão definida para o seu perfil.',
  },
  {
    title: 'Trabalhadores',
    text: 'Registre a participação e as assinaturas exigidas antes do início do trabalho.',
  },
] as const;

export { moduleGroups } from './modules';

export const offlineCaps = [
  {
    name: 'APR',
    status: 'O formulário pode ser preenchido sem internet; fotos, assinaturas e o PDF final precisam de conexão.',
    offlineForm: true,
  },
  {
    name: 'PT',
    status: 'O formulário pode ser preenchido sem internet; fotos, anexos, assinaturas e o encerramento precisam de conexão.',
    offlineForm: true,
  },
  {
    name: 'Checklists',
    status: 'Funcionam offline, com fotos até o limite do aparelho; assinar e emitir aguardam a sincronização.',
    offlineForm: true,
  },
  {
    name: 'Não conformidades',
    status: 'Online. Sem conexão, só é possível ler o que já foi carregado.',
    offlineForm: false,
  },
  {
    name: 'ARR, início do dia e unidades',
    status: 'Consulta do que já estiver no aparelho.',
    offlineForm: false,
  },
  {
    name: 'DDS, RDO, treinamentos e exames',
    status: 'Precisam de conexão com o servidor.',
    offlineForm: false,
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
    text: 'O Administrador da Empresa acompanha pendências e conformidade sem montar planilha na mão.',
  },
] as const;

export const sophieTasks = [
  'Analisa APRs, PTs e checklists',
  'Rascunha DDS',
  'Responde com totais da operação',
] as const;

export const sophieChat = [
  { role: 'user', text: 'Quantas PTs estão pendentes de aprovação?' },
  {
    role: 'sophie',
    text: 'Exemplo ilustrativo: 3 PTs estão pendentes de aprovação.',
  },
  { role: 'user', text: 'Você consegue preparar um DDS curto para o turno da tarde?' },
  {
    role: 'sophie',
    text: 'Consigo rascunhar um DDS a partir dos dados e do contexto da operação.',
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
    title: 'Acesso por função',
    text: 'Permissões por função e sessões rastreáveis definem quem pode consultar cada informação.',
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
    a: 'Na APR e na PT, o formulário pode ser preenchido sem internet, mas fotos, anexos, assinaturas e etapas finais exigem conexão. Checklists funcionam offline com fotos até o limite do aparelho; assinatura e emissão aguardam sincronização. Não conformidades são online: sem conexão, você só lê o que já foi carregado.',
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
    a: 'Para Administradores da Empresa, Técnicos de Segurança do Trabalho (TST), Supervisores / Encarregados, Operadores / Colaboradores e Trabalhadores. O Administrador Geral também pode administrar a plataforma. Cada função acessa o que precisa, com permissões por perfil.',
  },
  {
    q: 'Dá para atender várias empresas ou unidades?',
    a: 'Sim. O SGS organiza empresas, unidades, usuários e permissões, e mantém os dados de cada cliente isolados dos demais.',
  },
  {
    q: 'O SGS já está à venda?',
    a: 'Ainda não. O SGS está em testes. Se quiser comentar o cenário da sua operação, fale comigo no WhatsApp.',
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
