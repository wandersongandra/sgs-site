/** Conteúdo factual conferido no repositório sgsseguranca (branch main). */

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

export const sophieTasks = [
  'Analisa APRs, PTs e checklists',
  'Rascunha DDS',
  'Responde com totais da operação',
] as const;

export const sophieChat = [
  { role: 'user', text: 'Quantas PTs estão pendentes de aprovação?' },
  { role: 'sophie', text: 'Exemplo ilustrativo: 3 PTs estão pendentes de aprovação.' },
] as const;
