import type { ModulePageContent } from './modules.ts';

/**
 * Conteúdo editorial das páginas de detalhe. Cada afirmação é composta apenas
 * a partir do catálogo e do conteúdo institucional já publicado no repositório.
 * Os sourceRefs existem para revisão humana e não são renderizados.
 */
export const modulePages: Readonly<Record<string, ModulePageContent>> = {
  apr: {
    eyebrow: 'Campo e operação',
    metaDescription: 'Conheça a APR do SGS Segurança: itens, evidências e fluxo de aprovação antes da atividade, com registro em campo.',
    intro: [
      'A APR — Análise Preliminar de Risco — é apresentada no catálogo do SGS como o módulo que reúne itens, evidências e o fluxo de aprovação antes da atividade. A página detalha esse recorte institucional sem prometer uma configuração diferente da que está descrita no próprio catálogo.',
      'Na visão de campo do produto, o técnico preenche uma APR no celular, registra foto e observação e segue para o fluxo de aprovação e assinatura. O catálogo também resume a APR de trabalho em altura com itens, fotos e aprovação antes da atividade. Esses elementos formam a base do conteúdo desta página: preparação, evidência e decisão registrada.',
      'A APR não aparece isolada no fluxo institucional. Depois da aprovação, o registro pode virar evidência no acervo, em um relatório ou em uma tratativa, e a visão de indicadores ajuda gestores a acompanhar pendências e conformidade sem montar uma planilha na mão. A página, portanto, explica a posição da APR dentro do fluxo descrito pelo SGS, sem transformar o texto em promessa de resultado operacional.',
    ],
    audience: [
      'Técnicos de segurança que precisam registrar APR e evidências no celular, inclusive com apoio sem internet nos módulos preparados.',
      'Gestores que acompanham conformidade e pendências em um painel único e precisam saber o que foi aprovado ou continua pendente.',
      'Equipes operacionais que participam do registro de campo e do alinhamento antes da jornada.',
    ],
    deliverables: [
      'Itens da análise preliminar de risco organizados antes da atividade.',
      'Evidências do registro, incluindo foto e observação quando o fluxo de campo for usado.',
      'Estado de aprovação e assinatura com clareza sobre quem validou e quando.',
      'Registro disponível para acervo, relatório ou tratativa conforme o fluxo institucional descrito.',
    ],
    workflow: [
      { title: '01 · Registre no campo', text: 'Preencha a APR no celular, com itens, foto e observação. A APR está entre os módulos preparados para leitura e registro sem internet; a sincronização ocorre depois, quando a conexão volta.' },
      { title: '02 · Assine e aprove', text: 'O fluxo de aprovação e assinatura deixa claro quem validou e quando. O catálogo apresenta o status da APR como “Aprovada”, sem ampliar esse status para uma garantia fora da configuração mostrada.' },
      { title: '03 · Transforme em evidência', text: 'O registro entra no acervo, no relatório ou na tratativa, pronto para auditoria, conforme o fluxo de jornada apresentado no site.' },
      { title: '04 · Acompanhe pendências', text: 'Gestores consultam pendências e conformidade sem montar planilha manualmente, usando a visão institucional de indicadores.' },
    ],
    faq: [
      { q: 'O que a APR reúne no SGS?', a: 'O catálogo descreve itens, evidências e fluxo de aprovação antes da atividade. A visão de campo também apresenta foto e observação no preenchimento.' },
      { q: 'A APR funciona sem internet?', a: 'Sim. O conteúdo institucional informa que APR, PT, checklists e não conformidades podem ser lidos e registrados sem conexão e sincronizados depois.' },
      { q: 'O que acontece depois da aprovação?', a: 'O fluxo descrito pelo site transforma o registro em evidência para o acervo, o relatório ou a tratativa e depois o apresenta nos indicadores.' },
    ],
    cta: 'Quer entender como a APR se encaixa na sua rotina de SST? Fale com a equipe para conhecer o produto e os planos sob consulta.',
    sourceRefs: ['src/data/modules.ts:60,68', 'src/data/content.ts:3-24', 'src/data/content.ts:28-64', 'src/data/content.ts:107-144'],
  },
  pt: {
    eyebrow: 'Campo e operação',
    metaDescription: 'Conheça a PT do SGS Segurança para organizar permissões de trabalho em altura, confinado, quente, elétrica e escavação.',
    intro: [
      'A PT — Permissão de Trabalho — é o módulo do catálogo do SGS dedicado às permissões de trabalho. A descrição institucional lista altura, espaço confinado, trabalho a quente, eletricidade e escavação. A página mantém essa lista como o limite verificável do produto apresentado e explica como a PT participa do fluxo de campo.',
      'O fluxo de jornada publicado para o SGS começa no celular, onde o técnico preenche checklist, APR ou PT com foto e observação. Depois, o registro passa por aprovação e assinatura; em seguida, vira evidência no acervo, no relatório ou na tratativa e aparece nos indicadores. A PT é detalhada aqui dentro dessa sequência, sem afirmar requisitos normativos, campos ou integrações que não estejam no repositório.',
      'O catálogo sinaliza a PT como “Liberada”. Esse é o status editorial exibido para o módulo e não uma declaração de que toda permissão esteja liberada em qualquer operação. A página usa o status como elemento de navegação e mantém a explicação centrada no que o site institucional efetivamente apresenta: escopo de tipos de trabalho, evidências e aprovação.',
    ],
    audience: [
      'Técnicos de segurança que registram permissões e evidências na frente de trabalho.',
      'Gestores que precisam acompanhar aprovações e pendências de conformidade em um painel único.',
      'Equipes operacionais que participam da autorização e do alinhamento antes da jornada.',
    ],
    deliverables: [
      'Registro de PT dentro do conjunto de permissões apresentado no catálogo.',
      'Fotos e observações associadas ao registro de campo quando usadas pelo técnico.',
      'Fluxo de aprovação e assinatura com identificação de quem validou e quando.',
      'Evidência que pode seguir para acervo, relatório ou tratativa dentro da jornada institucional.',
    ],
    workflow: [
      { title: '01 · Escolha o contexto', text: 'Use a PT para o contexto apresentado no catálogo: altura, confinado, quente, eletricidade ou escavação. A página não inventa tipos adicionais.' },
      { title: '02 · Registre no campo', text: 'Preencha a permissão no celular com foto e observação. A PT está entre os módulos preparados para leitura e registro sem internet, com sincronização posterior.' },
      { title: '03 · Valide o fluxo', text: 'A aprovação e a assinatura registram quem validou e quando, deixando a decisão legível para a operação e para a auditoria.' },
      { title: '04 · Consulte a evidência', text: 'O registro pode entrar no acervo, em relatório ou em tratativa e depois aparecer nos indicadores de conformidade e pendências.' },
    ],
    faq: [
      { q: 'Quais tipos de trabalho aparecem na PT?', a: 'O catálogo do SGS lista trabalho em altura, espaço confinado, trabalho a quente, eletricidade e escavação.' },
      { q: 'A PT pode ser preenchida sem internet?', a: 'Sim. A PT está entre os módulos que permitem ler e registrar sem conexão e sincronizar depois, conforme o conteúdo institucional.' },
      { q: 'A página substitui a análise da atividade?', a: 'Não. O site apresenta o módulo e o fluxo institucional; a avaliação concreta da atividade e as aprovações da operação continuam dependendo do contexto real.' },
    ],
    cta: 'Fale com a equipe para ver como o módulo de PT pode fazer parte do fluxo de SST da sua operação.',
    sourceRefs: ['src/data/modules.ts:61,69', 'src/data/content.ts:3-24', 'src/data/content.ts:28-64', 'src/data/content.ts:107-144'],
  },
  checklists: {
    eyebrow: 'Campo e operação',
    metaDescription: 'Conheça os checklists do SGS Segurança: modelos e execuções com não conformidades e ações no fluxo de campo.',
    intro: [
      'O módulo de Checklists é descrito no catálogo do SGS como o espaço de modelos e execuções com não conformidades e ações. No resumo da frente de campo, ele aparece como inspeção de frente, com modelos, não conformidades e ações. A página detalha esse escopo e não cria tipos de checklist, indicadores ou integrações além do que já está apresentado.',
      'O técnico usa o celular para preencher um checklist, incluir foto e observação e seguir para aprovação e assinatura quando o fluxo exigir. A jornada institucional mostra que o registro se transforma em evidência no acervo, no relatório ou na tratativa e chega aos indicadores para acompanhamento de pendências e conformidade. O checklist é, portanto, o ponto de registro estruturado que conecta observação de campo e ação posterior.',
      'O status editorial do módulo é “Em ação”. Esse rótulo pertence ao catálogo visual; ele não é uma garantia sobre uma execução específica. O conteúdo da página separa o que é descrição do produto do que é acompanhamento de uma operação real, mantendo a linguagem institucional e verificável.',
    ],
    audience: [
      'Técnicos de segurança que executam modelos de checklist no celular e registram evidências.',
      'Equipes operacionais que precisam participar de inspeções e acompanhar ações relacionadas.',
      'Gestores e auditores que consultam pendências, histórico e evidências após o registro.',
    ],
    deliverables: [
      'Modelos de checklist apresentados para a execução no campo.',
      'Execuções com observações e fotos quando usadas no registro.',
      'Não conformidades e ações vinculadas ao acompanhamento do checklist.',
      'Evidências encaminhadas para o acervo, relatório ou tratativa no fluxo do SGS.',
    ],
    workflow: [
      { title: '01 · Abra o modelo', text: 'A operação parte de um modelo de checklist apresentado no módulo. O catálogo não define modelos específicos, então a página não lista exemplos que não estejam no repositório.' },
      { title: '02 · Execute no celular', text: 'Preencha os itens no campo e acrescente foto ou observação conforme a necessidade do registro. Checklists estão entre os módulos preparados para uso sem internet.' },
      { title: '03 · Relacione a ação', text: 'Quando o registro apontar uma não conformidade, ele pode seguir para uma ação e para o acompanhamento da tratativa, conforme a descrição institucional.' },
      { title: '04 · Feche o ciclo', text: 'O resultado entra no acervo, no relatório ou na tratativa e alimenta a visão de pendências e conformidade para quem decide.' },
    ],
    faq: [
      { q: 'O checklist já vem com todos os modelos prontos?', a: 'O catálogo descreve modelos e execuções, mas não publica uma lista fechada de modelos. A configuração concreta deve ser confirmada no produto.' },
      { q: 'O que acontece quando aparece uma não conformidade?', a: 'O módulo é descrito com não conformidades e ações; o fluxo institucional leva o registro para uma tratativa e para o acompanhamento de pendências.' },
      { q: 'O checklist funciona offline?', a: 'Sim. O site informa que checklists podem ser lidos e registrados sem internet e sincronizados depois.' },
    ],
    cta: 'Quer conectar inspeções, evidências e ações em um único fluxo? Fale com a equipe sobre os checklists do SGS.',
    sourceRefs: ['src/data/modules.ts:65,70', 'src/data/content.ts:3-24', 'src/data/content.ts:28-64', 'src/data/content.ts:146-159'],
  },
  'nao-conformidades': {
    eyebrow: 'Gestão e conformidade',
    metaDescription: 'Conheça o módulo de não conformidades do SGS Segurança para registrar, acompanhar e vincular ocorrências a inspeções.',
    intro: [
      'O módulo de Não conformidades aparece no catálogo do SGS com três elementos objetivos: registro, acompanhamento e vínculo com inspeções. Na frente de gestão e conformidade, o resumo reforça o vínculo direto com inspeções de campo e mostra o status editorial “Em tratativa”. A página explica esse ciclo sem inventar prazos, responsáveis ou regras que não foram publicados no repositório.',
      'A conexão com o campo é parte central da proposta institucional. O técnico pode registrar uma inspeção, foto e observação no celular; o registro depois vira evidência no acervo, relatório ou tratativa. Quando uma não conformidade entra nesse caminho, gestores passam a acompanhar pendências e conformidade em uma visão única, em vez de procurar informação em planilhas.',
      'A não conformidade também está entre os módulos preparados para leitura e registro sem internet, com sincronização depois. Isso é uma informação de capacidade geral do site, não uma promessa de que toda ação ou consulta estará disponível offline. A página diferencia o registro preparado do restante do fluxo que depende da conexão.',
    ],
    audience: [
      'Técnicos que registram ocorrências e evidências durante inspeções de campo.',
      'Gestores que acompanham pendências e precisam ver a relação entre inspeção e tratativa.',
      'Auditores que consultam histórico, documentos e evidências para apuração e conformidade.',
    ],
    deliverables: [
      'Registro da não conformidade e contexto da inspeção relacionada.',
      'Acompanhamento da tratativa, sem afirmar prazos ou responsáveis não publicados.',
      'Fotos e observações como evidências de campo quando usadas pela equipe.',
      'Visão de pendências e conformidade para a gestão e a auditoria.',
    ],
    workflow: [
      { title: '01 · Encontre no campo', text: 'A inspeção registra a situação com foto ou observação quando necessário. O módulo de não conformidades mantém o vínculo com essa origem.' },
      { title: '02 · Registre mesmo sem sinal', text: 'Não conformidades estão no conjunto preparado para leitura e registro offline; a sincronização acontece quando a conexão volta.' },
      { title: '03 · Acompanhe a tratativa', text: 'O registro entra no ciclo de acompanhamento. A página não presume prazos ou estados adicionais: usa o status “Em tratativa” exibido no catálogo.' },
      { title: '04 · Preserve a evidência', text: 'A ocorrência pode seguir para acervo, relatório ou tratativa e aparecer na visão de indicadores e pendências.' },
    ],
    faq: [
      { q: 'A não conformidade fica vinculada a uma inspeção?', a: 'Sim. O catálogo descreve registro, acompanhamento e vínculo com inspeções, e o resumo da frente reforça o vínculo direto com inspeções de campo.' },
      { q: 'Dá para registrar sem internet?', a: 'Sim. Não conformidades estão entre os módulos em que o site informa leitura e registro sem conexão, com sincronização posterior.' },
      { q: 'O SGS define prazo para corrigir a ocorrência?', a: 'O catálogo não publica um prazo padrão. A página apresenta o ciclo de acompanhamento e mantém a definição concreta dependente da configuração e da operação.' },
    ],
    cta: 'Fale com a equipe para entender como inspeções e tratativas podem permanecer conectadas no SGS.',
    sourceRefs: ['src/data/modules.ts:78,84', 'src/data/content.ts:3-24', 'src/data/content.ts:28-64', 'src/data/content.ts:88-105'],
  },
  treinamentos: {
    eyebrow: 'Saúde ocupacional',
    metaDescription: 'Conheça o módulo de treinamentos do SGS Segurança para acompanhar obrigações, vencimentos e certificados.',
    intro: [
      'Treinamentos é o módulo do SGS apresentado no catálogo para obrigações, vencimentos e certificados. Ele está na frente de Saúde ocupacional, cuja descrição institucional fala em obrigações de pessoas com vencimentos sob controle. O status editorial mostrado para o módulo é “Regular”. A página detalha exatamente esse recorte e não cria uma lista de cursos, cargas horárias ou certificados que não aparecem no repositório.',
      'A proposta é organizar a informação necessária para acompanhamento. Gestores veem conformidade e pendências em um painel único; administradores organizam empresas, unidades, usuários e permissões; auditores consultam histórico e documentos versionados. Essas são as funções descritas para o produto como um todo e ajudam a explicar para quem o módulo é relevante, sem afirmar que cada perfil recebe uma tela específica de treinamentos.',
      'Diferentemente de APR, PT, checklists e não conformidades, a tabela de capacidades offline informa que treinamentos precisam de conexão com o servidor. Essa distinção é importante: esta página não promete funcionamento offline para o módulo. O que permanece verificável é o controle de obrigações, vencimentos e certificados dentro do sistema web apresentado pelo SGS.',
    ],
    audience: [
      'Gestores que acompanham conformidade e pendências relacionadas a obrigações de pessoas.',
      'Administradores que organizam empresas, unidades, usuários e permissões.',
      'Auditores que precisam consultar histórico e documentos relacionados ao acompanhamento.',
    ],
    deliverables: [
      'Visão das obrigações de treinamento descritas no catálogo.',
      'Acompanhamento de vencimentos e do status editorial exibido pelo módulo.',
      'Organização de certificados conforme a descrição institucional.',
      'Informação disponível para a gestão e a consulta de histórico, respeitando os perfis configurados.',
    ],
    workflow: [
      { title: '01 · Organize a obrigação', text: 'Use o módulo para reunir a obrigação de treinamento e a informação de vencimento que o catálogo apresenta como núcleo da funcionalidade.' },
      { title: '02 · Mantenha o certificado', text: 'O catálogo inclui certificados no escopo. A página não afirma formato, emissor ou validade: esses dados dependem do cadastro efetivamente realizado.' },
      { title: '03 · Consulte a situação', text: 'Gestores acompanham pendências em uma visão única e administradores organizam o contexto de empresas, unidades, usuários e permissões.' },
      { title: '04 · Revise o histórico', text: 'Auditores consultam histórico e documentos versionados, de acordo com a descrição institucional dos perfis do SGS.' },
    ],
    faq: [
      { q: 'O módulo controla o quê?', a: 'Treinamentos é descrito como o módulo de obrigações, vencimentos e certificados.' },
      { q: 'Treinamentos funciona sem internet?', a: 'Não há essa indicação para o módulo. A tabela institucional informa que DDS, RDO, treinamentos e exames precisam de conexão com o servidor.' },
      { q: 'O SGS publica uma lista de cursos?', a: 'Não. O catálogo não publica cursos específicos; ele apresenta o controle de obrigações, vencimentos e certificados.' },
    ],
    cta: 'Quer organizar obrigações e vencimentos de treinamento? Fale com a equipe para conhecer o SGS e os planos sob consulta.',
    sourceRefs: ['src/data/modules.ts:94,100', 'src/data/content.ts:3-24', 'src/data/content.ts:28-41', 'src/data/content.ts:107-144'],
  },
  acervo: {
    eyebrow: 'Controle de documentos',
    metaDescription: 'Conheça o acervo documental do SGS Segurança com documentos versionados, rastreabilidade e acompanhamento de pendências.',
    intro: [
      'Acervo é o módulo de controle documental que o catálogo descreve como documentos com rastreabilidade e pendências. No resumo da frente de documentos, ele aparece como acervo documental com versionamento e rastreabilidade, e o status editorial é “Versionado”. A página mantém esses termos como fonte de verdade e não afirma formatos, volumes ou regras de retenção que não estejam publicados.',
      'O acervo ocupa uma posição clara na jornada do SGS. Um registro feito no campo, com foto e observação, passa pela aprovação e assinatura e pode entrar no acervo, no relatório ou na tratativa, pronto para auditoria. Assim, o módulo é apresentado como ponto de organização da evidência, não como promessa de que todo documento da operação seja automaticamente incorporado.',
      'A visão institucional também fala em histórico, documentos versionados e verificação de autenticidade para auditores. O acervo se relaciona com essas capacidades sem substituir o módulo de verificação pública ou o fluxo de assinaturas. A página separa cada função e se limita à relação que o catálogo e a jornada tornam explícita.',
    ],
    audience: [
      'Auditores que consultam histórico e documentos versionados para apuração e conformidade.',
      'Gestores que precisam reunir evidências e acompanhar pendências em um painel único.',
      'Técnicos que produzem registros de campo que podem seguir para o acervo.',
    ],
    deliverables: [
      'Documentos organizados com rastreabilidade, conforme o escopo do catálogo.',
      'Controle de versionamento para distinguir a documentação consultada.',
      'Visão de pendências documentais sem inventar prazos ou estados adicionais.',
      'Evidências recebidas do fluxo de campo, aprovação, relatório ou tratativa.',
    ],
    workflow: [
      { title: '01 · Gere o registro', text: 'O ponto de partida pode ser um registro de campo com foto e observação, conforme a jornada institucional do SGS.' },
      { title: '02 · Aprove e assine', text: 'O fluxo descrito deixa claro quem validou e quando antes de transformar o registro em evidência documental.' },
      { title: '03 · Versione e acompanhe', text: 'O acervo reúne documentos com versionamento, rastreabilidade e pendências, os três elementos afirmados no catálogo e no resumo da frente.' },
      { title: '04 · Consulte na auditoria', text: 'Auditores podem consultar histórico e documentos versionados; a verificação pública permanece uma função separada do catálogo.' },
    ],
    faq: [
      { q: 'O acervo controla versões?', a: 'Sim. O resumo da frente de documentos descreve documentos com versionamento e rastreabilidade, e o status exibido é “Versionado”.' },
      { q: 'O acervo recebe registros de campo?', a: 'A jornada institucional informa que o registro pode entrar no acervo, no relatório ou na tratativa depois da aprovação e assinatura.' },
      { q: 'A verificação pública é a mesma coisa que o acervo?', a: 'Não. O catálogo apresenta acervo documental e verificação pública como módulos separados: o primeiro organiza documentos; o segundo valida autenticidade em uma página pública.' },
    ],
    cta: 'Fale com a equipe para entender como o acervo documental pode organizar evidências e pendências da sua operação.',
    sourceRefs: ['src/data/modules.ts:110,116', 'src/data/content.ts:3-24', 'src/data/content.ts:43-64', 'src/data/content.ts:121-126'],
  },
  rdo: {
    eyebrow: 'Relatórios e indicadores',
    metaDescription: 'Conheça o RDO do SGS Segurança: Relatório Diário de Obra no fluxo de Segurança e Saúde do Trabalho.',
    intro: [
      'RDO significa Relatório Diário de Obra e aparece no catálogo como registro diário no fluxo de segurança. Na frente de Relatórios e indicadores, o resumo chama o RDO de relatório diário de obra no fluxo de SST e apresenta o status editorial “Consolidado”. A página detalha essa posição no produto sem inventar campos, modelos, exportações ou integrações que não foram publicados.',
      'A jornada institucional do SGS conecta o registro de campo à evidência e aos indicadores. O técnico preenche um registro com foto e observação, a aprovação e a assinatura deixam claro quem validou e quando, e o resultado pode entrar em relatório ou acervo antes de aparecer para a gestão. O RDO é explicado dentro desse fluxo de segurança, sem afirmar que todas as rotinas de obra sejam automaticamente consolidadas.',
      'A tabela de capacidades offline informa que RDO precisa de conexão com o servidor. Essa limitação é parte importante da descrição verificável e aparece nesta página com clareza. O SGS é apresentado como sistema web para computador e celular, mas o acesso e a disponibilidade de cada módulo dependem da condição indicada no conteúdo institucional.',
    ],
    audience: [
      'Equipes operacionais que participam do registro diário da obra e do alinhamento antes da jornada.',
      'Técnicos de segurança que transformam observações e evidências em registros do fluxo de SST.',
      'Gestores que acompanham pendências, conformidade e saídas operacionais consolidadas.',
    ],
    deliverables: [
      'Registro diário de obra dentro do fluxo de segurança apresentado pelo catálogo.',
      'Evidências de campo, como foto e observação, quando utilizadas pela equipe.',
      'Saída consolidada para consulta da gestão e conexão com a visão de indicadores.',
      'Histórico e documentos disponíveis conforme o contexto e as permissões configuradas.',
    ],
    workflow: [
      { title: '01 · Registre a jornada', text: 'O RDO organiza o registro diário no fluxo de SST. A página não presume um formulário fixo além desse núcleo publicado.' },
      { title: '02 · Anexe a evidência', text: 'A jornada do site descreve foto e observação no registro de campo e a posterior transformação em evidência.' },
      { title: '03 · Valide o documento', text: 'Aprovação e assinatura deixam claro quem validou e quando, antes de o registro seguir para relatório ou acervo.' },
      { title: '04 · Leve para os indicadores', text: 'A gestão acompanha pendências e conformidade sem montar planilha manualmente; RDO, relatórios e indicadores estão na mesma frente do catálogo.' },
    ],
    faq: [
      { q: 'O que significa RDO no SGS?', a: 'RDO é Relatório Diário de Obra. O catálogo o descreve como registro diário no fluxo de segurança e o resumo o coloca no fluxo de SST.' },
      { q: 'O RDO funciona offline?', a: 'Não há essa indicação. A tabela institucional informa que DDS, RDO, treinamentos e exames precisam de conexão com o servidor.' },
      { q: 'O RDO alimenta indicadores?', a: 'O catálogo coloca RDO na frente de Relatórios e indicadores, e a jornada institucional descreve registros que chegam aos indicadores para acompanhamento da gestão.' },
    ],
    cta: 'Quer entender o lugar do RDO no fluxo de SST? Fale com a equipe para conhecer o SGS Segurança.',
    sourceRefs: ['src/data/modules.ts:128,133', 'src/data/content.ts:3-24', 'src/data/content.ts:28-41', 'src/data/content.ts:43-64'],
  },
};
