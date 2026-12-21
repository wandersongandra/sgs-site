import type { ModulePageContent } from './modules.ts';
/**
 * Conteúdo editorial das páginas de detalhe. Os sourceRefs apontam para os
 * arquivos do produto SGS que sustentam as afirmações e não são renderizados.
 */
export const modulePages: Readonly<Record<string, ModulePageContent>> = {
  apr: {
    eyebrow: 'Campo e operação',
    metaDescription: 'Conheça a APR do SGS Segurança: itens, evidências e fluxo de aprovação antes da atividade, com registro em campo.',
    intro: [
      'A APR — Análise Preliminar de Risco — reúne, em um único registro, os itens da análise, as evidências e o fluxo de aprovação que antecede a atividade. No SGS, o formulário pode ser preenchido no celular sem internet; para anexar fotos, coletar assinaturas e gerar o PDF final, é preciso conexão.',
      'O foco é a decisão registrada. Cada item analisado, cada evidência anexada e cada aprovação ficam vinculados ao contexto da atividade, com clareza sobre quem validou e quando. A APR de trabalho em altura aparece no fluxo com itens, fotos e aprovação antes da atividade — o mesmo padrão que organiza as demais análises preliminares da frente de campo.',
      'Depois de aprovada, a APR deixa de ser um documento isolado e passa a compor a evidência da operação: o registro pode seguir para o acervo, para um relatório ou para uma tratativa, e alimenta a visão de indicadores com que o Administrador da Empresa acompanha pendências e conformidade. O formulário pode ser preenchido sem internet; fotos, assinaturas e o PDF final exigem conexão.',
    ],
    audience: [
      'Técnicos de segurança que registram a análise preliminar e as evidências no celular, na frente de trabalho.',
      'Administradores da Empresa que acompanham aprovações, pendências e conformidade em um painel único.',
      'Operadores / Colaboradores que participam do alinhamento e da autorização antes da jornada.',
    ],
    deliverables: [
      'Itens da análise preliminar de risco organizados antes da atividade.',
      'Evidências do registro, com foto e observação anexadas no campo.',
      'Fluxo de aprovação e assinatura com identificação de quem validou e quando.',
      'Registro disponível para acervo, relatório ou tratativa, conforme o fluxo da operação.',
    ],
    workflow: [
      { title: '01 · Registre no campo', text: 'Preencha a APR no celular com os itens da análise. O formulário funciona sem internet; fotos, assinaturas e o PDF final dependem de conexão.' },
      { title: '02 · Assine e aprove', text: 'A APR passa por três aprovações: Técnico de Segurança do Trabalho (TST), Supervisor / Encarregado e Administrador da Empresa.' },
      { title: '03 · Transforme em evidência', text: 'O registro aprovado segue para o acervo, o relatório ou a tratativa, pronto para consulta e auditoria.' },
      { title: '04 · Acompanhe pendências', text: 'O Administrador da Empresa consulta pendências e conformidade na visão de indicadores, sem consolidar planilhas manualmente.' },
    ],
    faq: [
      { q: 'O que a APR reúne no SGS?', a: 'Itens da análise e o fluxo de aprovação antes da atividade. O formulário pode ser preenchido sem internet; fotos, assinaturas e o PDF final exigem conexão.' },
      { q: 'A APR funciona sem internet?', a: 'O formulário pode ser preenchido sem internet. Para anexar fotos, coletar assinaturas e gerar o PDF final, você precisa de conexão.' },
      { q: 'O que acontece depois da aprovação?', a: 'O registro vira evidência e pode seguir para o acervo, o relatório ou a tratativa, alimentando a visão de indicadores da gestão.' },
    ],
    cta: 'O SGS está em testes e ainda não está à venda. Fale comigo no WhatsApp se quiser comentar como a APR entra na sua rotina de SST.',
    sourceRefs: ['backend/src/modules/aprs/aprs.service.ts', 'backend/src/modules/aprs/apr-permissions.constants.ts', 'frontend/src/lib/offline-capabilities.ts'],
  },
  pt: {
    eyebrow: 'Campo e operação',
    metaDescription: 'Conheça a PT do SGS Segurança para organizar permissões de trabalho em altura, confinado, quente, elétrica e escavação.',
    intro: [
      'A PT — Permissão de Trabalho — é o módulo do SGS dedicado às permissões que autorizam a execução de tarefas críticas. O escopo apresentado cobre trabalho em altura, espaço confinado, trabalho a quente, eletricidade e escavação, reunindo em um só fluxo a autorização, as evidências e a aprovação que antecedem a atividade.',
      'O formulário da PT pode ser preenchido no celular sem internet. Fotos, anexos, assinaturas e o encerramento da permissão precisam de conexão para seguir no fluxo de aprovação.',
      'A PT integra a jornada do SGS: o registro pode virar evidência no acervo, em um relatório ou em uma tratativa, e aparece na visão de indicadores que ajuda o Administrador da Empresa a acompanhar pendências e conformidade. O formulário continua disponível no campo sem sinal, dentro desses limites.',
    ],
    audience: [
      'Técnicos de segurança que registram permissões e evidências na frente de trabalho.',
      'Administradores da Empresa que acompanham aprovações e pendências de conformidade em um painel único.',
      'Operadores / Colaboradores que participam da autorização e do alinhamento antes da jornada.',
    ],
    deliverables: [
      'Registro de PT dentro do conjunto de permissões apresentado: altura, confinado, quente, eletricidade e escavação.',
      'Fotos e observações associadas ao registro de campo.',
      'Fluxo de aprovação e assinatura com identificação de quem validou e quando.',
      'Evidência que pode seguir para acervo, relatório ou tratativa dentro da jornada do SGS.',
    ],
    workflow: [
      { title: '01 · Escolha o contexto', text: 'Selecione o tipo de trabalho apresentado no módulo: altura, espaço confinado, quente, eletricidade ou escavação.' },
      { title: '02 · Registre no campo', text: 'Preencha o formulário no celular sem internet. Fotos, anexos, assinaturas e o encerramento da PT precisam de conexão.' },
      { title: '03 · Valide o fluxo', text: 'A aprovação e a assinatura registram quem validou e quando, deixando a decisão legível para a operação e para a auditoria.' },
      { title: '04 · Consulte a evidência', text: 'O registro pode entrar no acervo, em relatório ou em tratativa, e depois aparecer nos indicadores de conformidade e pendências.' },
    ],
    faq: [
      { q: 'Quais tipos de trabalho a PT cobre?', a: 'Trabalho em altura, espaço confinado, trabalho a quente, eletricidade e escavação, conforme o escopo apresentado no módulo.' },
      { q: 'A PT pode ser preenchida sem internet?', a: 'O formulário pode ser preenchido sem internet. Fotos, anexos, assinaturas e o encerramento precisam de conexão.' },
      { q: 'A permissão substitui a avaliação da atividade?', a: 'A PT organiza a autorização, as evidências e a aprovação no fluxo do SGS. A avaliação concreta da atividade e as decisões da operação dependem do contexto real de cada trabalho.' },
    ],
    cta: 'O SGS está em testes e ainda não está à venda. Fale comigo no WhatsApp se quiser comentar como a PT entra no fluxo de SST da sua operação.',
    sourceRefs: ['backend/src/modules/pts/pts.service.ts', 'frontend/src/lib/offline-capabilities.ts'],
  },
  checklists: {
    eyebrow: 'Campo e operação',
    metaDescription: 'Conheça os checklists do SGS Segurança: modelos e execuções com não conformidades e ações no fluxo de campo.',
    intro: [
      'O módulo de Checklists organiza a inspeção de frente em modelos e execuções. No SGS, o técnico parte de um modelo, percorre os itens no celular e registra o que encontrou, com foto e observação, vinculando não conformidades e ações ao próprio checklist.',
      'O valor está na conexão entre observação e ação. Quando um item aponta uma não conformidade, o registro pode seguir para uma ação e para o acompanhamento da tratativa, mantendo o vínculo com a inspeção que a originou. O checklist deixa de ser uma lista solta e passa a ser o ponto de partida de um ciclo rastreável.',
      'O resultado alimenta a jornada do SGS: a execução pode virar evidência no acervo, em um relatório ou em uma tratativa, e chega à visão de indicadores para acompanhamento de pendências e conformidade. Checklists funcionam offline, inclusive com fotos até o limite do aparelho; assinar e emitir aguardam a sincronização.',
    ],
    audience: [
      'Técnicos de segurança que executam modelos de checklist no celular e registram evidências.',
      'Operadores / Colaboradores que participam de inspeções e acompanham as ações relacionadas.',
      'Administradores da Empresa e Técnicos de Segurança do Trabalho (TST) que consultam pendências, histórico e evidências após o registro.',
    ],
    deliverables: [
      'Modelos de checklist para a execução no campo.',
      'Execuções com observações e fotos anexadas pelo técnico.',
      'Não conformidades e ações vinculadas ao acompanhamento do checklist.',
      'Evidências encaminhadas para acervo, relatório ou tratativa no fluxo do SGS.',
    ],
    workflow: [
      { title: '01 · Abra o modelo', text: 'A operação parte de um modelo de checklist. Os itens percorridos e o que for registrado ficam vinculados à execução.' },
      { title: '02 · Execute no celular', text: 'Preencha os itens no campo e acrescente fotos ou observações sem internet, até o limite do aparelho. Assinar e emitir ficam para depois da sincronização.' },
      { title: '03 · Relacione a ação', text: 'Quando o registro aponta uma não conformidade, ele pode seguir para uma ação e para o acompanhamento da tratativa, mantendo o vínculo com a inspeção.' },
      { title: '04 · Feche o ciclo', text: 'O resultado entra no acervo, no relatório ou na tratativa e alimenta a visão de pendências e conformidade para quem decide.' },
    ],
    faq: [
      { q: 'O checklist já vem com modelos prontos?', a: 'O SGS trabalha com modelos e execuções de checklist. Os modelos usados na sua operação são definidos conforme a rotina de inspeção.' },
      { q: 'O que acontece quando aparece uma não conformidade?', a: 'O registro pode seguir para uma ação e para o acompanhamento da tratativa, mantendo o vínculo com a inspeção que a originou.' },
      { q: 'O checklist funciona offline?', a: 'Sim. O checklist funciona offline, inclusive com fotos até o limite do aparelho. Assinar e emitir aguardam a sincronização; não conformidades exigem conexão.' },
    ],
    cta: 'O SGS está em testes e ainda não está à venda. Fale comigo no WhatsApp se quiser comentar como os checklists entram na sua rotina.',
    sourceRefs: ['backend/src/modules/checklists/checklists.service.ts', 'frontend/src/lib/offline-capabilities.ts'],
  },
  'nao-conformidades': {
    eyebrow: 'Gestão e conformidade',
    metaDescription: 'Conheça o módulo de não conformidades do SGS Segurança para registrar, acompanhar e vincular ocorrências a inspeções.',
    intro: [
      'O módulo de Não conformidades registra o que foge do padrão, acompanha a tratativa e mantém o vínculo com a inspeção que originou a ocorrência. No SGS, cada não conformidade nasce de um contexto verificável — em geral uma inspeção de campo — e permanece conectada a ele durante todo o acompanhamento.',
      'A conexão com o campo é o centro da proposta. O técnico registra a inspeção com foto e observação no celular; o registro vira evidência e, quando aponta uma não conformidade, entra no ciclo de acompanhamento. O Administrador da Empresa passa a ver pendências e conformidade em uma visão única, em vez de procurar informação em planilhas, e o Técnico de Segurança do Trabalho (TST) consulta o histórico ligado à origem.',
      'O ciclo de gestão e conformidade fecha com responsável, prazo e status por meio das ações corretivas, e a não conformidade permanece vinculada a esse caminho até o fechamento. O módulo é online: sem conexão, você só consegue ler o que já foi carregado; registrar, atualizar e acompanhar a tratativa exigem servidor.',
    ],
    audience: [
      'Técnicos que registram ocorrências e evidências durante inspeções de campo.',
      'Administradores da Empresa que acompanham pendências e a relação entre inspeção e tratativa.',
      'Técnicos de Segurança do Trabalho (TST) que consultam histórico, documentos e evidências para apuração e conformidade.',
    ],
    deliverables: [
      'Registro da não conformidade com o contexto da inspeção relacionada.',
      'Acompanhamento da tratativa até o fechamento, no fluxo de gestão e conformidade.',
      'Fotos e observações como evidências de campo.',
      'Visão de pendências e conformidade para a gestão e a auditoria.',
    ],
    workflow: [
      { title: '01 · Encontre no campo', text: 'A inspeção registra a situação com foto ou observação. A não conformidade mantém o vínculo com essa origem.' },
      { title: '02 · Conecte para registrar', text: 'Sem conexão, você só lê o que já foi carregado. Registrar, atualizar e acompanhar a tratativa exigem acesso ao servidor.' },
      { title: '03 · Acompanhe a tratativa', text: 'O registro entra no ciclo de acompanhamento, que se conecta às ações corretivas com responsável, prazo e status até o fechamento.' },
      { title: '04 · Preserve a evidência', text: 'A ocorrência pode seguir para acervo, relatório ou tratativa e aparecer na visão de indicadores e pendências.' },
    ],
    faq: [
      { q: 'A não conformidade fica vinculada a uma inspeção?', a: 'Sim. O módulo mantém o vínculo direto com a inspeção de campo que originou a ocorrência, preservando o contexto durante o acompanhamento.' },
      { q: 'Dá para registrar sem internet?', a: 'Não. Não conformidades são online. Sem conexão, você só lê o que já foi carregado.' },
      { q: 'Como a ocorrência é fechada?', a: 'O acompanhamento se conecta ao fluxo de ações corretivas, com responsável, prazo e status até o fechamento, conforme a configuração da operação.' },
    ],
    cta: 'O SGS está em testes e ainda não está à venda. Fale comigo no WhatsApp se quiser comentar como inspeções e tratativas se conectam.',
    sourceRefs: ['backend/src/modules/nonconformities/nonconformities.service.ts', 'frontend/src/lib/offline-capabilities.ts'],
  },
  treinamentos: {
    eyebrow: 'Saúde ocupacional',
    metaDescription: 'Conheça o módulo de treinamentos do SGS Segurança para acompanhar obrigações, vencimentos e certificados.',
    intro: [
      'Treinamentos é o módulo do SGS para manter obrigações, vencimentos e certificados sob controle. Na frente de Saúde ocupacional, ao lado de Exames médicos, EPI e Calendário de segurança, ele organiza a informação necessária para acompanhar as obrigações de pessoas da operação, com os vencimentos visíveis para quem precisa decidir.',
      'A proposta é organização e acompanhamento contínuo. O Administrador da Empresa vê conformidade e pendências em um painel único; administradores organizam empresas, unidades, usuários e permissões; Técnicos de Segurança do Trabalho (TST) consultam histórico e documentos versionados. O módulo reúne a obrigação de treinamento, o vencimento e o certificado, e o acompanhamento dos vencimentos ajuda a antecipar o que precisa ser renovado, mantendo a informação acessível conforme o perfil de cada usuário, sem depender de planilhas separadas.',
      'Treinamentos é usado conectado ao servidor. O uso offline está disponível nos formulários de APR e PT e nas execuções de checklist, com os limites próprios de cada módulo; não conformidades exigem conexão para qualquer ação além da leitura do que já foi carregado.',
    ],
    audience: [
      'Administradores da Empresa que acompanham conformidade e pendências relacionadas a obrigações de pessoas.',
      'Administradores que organizam empresas, unidades, usuários e permissões.',
      'Técnicos de Segurança do Trabalho (TST) que consultam histórico e documentos relacionados ao acompanhamento.',
    ],
    deliverables: [
      'Visão das obrigações de treinamento da operação.',
      'Acompanhamento de vencimentos e do status de cada obrigação.',
      'Organização de certificados conforme o cadastro realizado, vinculados à obrigação correspondente.',
      'Informação disponível para a gestão e a consulta de histórico, respeitando os perfis configurados e o controle de acesso por empresa, unidade e usuário.',
    ],
    workflow: [
      { title: '01 · Organize a obrigação', text: 'Reúna a obrigação de treinamento e a informação de vencimento que formam o núcleo do módulo.' },
      { title: '02 · Mantenha o certificado', text: 'Vincule o certificado à obrigação, conforme o cadastro efetivamente realizado na operação.' },
      { title: '03 · Consulte a situação', text: 'O Administrador da Empresa acompanha pendências e conformidade em uma visão única; administradores organizam empresas, unidades, usuários e permissões, definindo quem acessa cada informação.' },
      { title: '04 · Revise o histórico', text: 'Técnicos de Segurança do Trabalho (TST) consultam histórico e documentos versionados, de acordo com os perfis do SGS, mantendo a rastreabilidade da informação de treinamento ao longo do tempo.' },
    ],
    faq: [
      { q: 'O que o módulo controla?', a: 'Obrigações de treinamento, vencimentos e certificados, mantendo a informação organizada para acompanhamento.' },
      { q: 'Treinamentos funciona sem internet?', a: 'Não. Treinamentos é usado conectado ao servidor.' },
      { q: 'O SGS oferece uma lista de cursos?', a: 'O módulo controla obrigações, vencimentos e certificados. Os cursos e certificados específicos são os cadastrados pela sua operação.' },
    ],
    cta: 'O SGS está em testes e ainda não está à venda. Fale comigo no WhatsApp se quiser comentar como controlar obrigações e vencimentos de treinamento.',
    sourceRefs: ['backend/src/modules/trainings/trainings.service.ts', 'frontend/src/lib/offline-capabilities.ts'],
  },
  acervo: {
    eyebrow: 'Controle de documentos',
    metaDescription: 'Conheça o acervo documental do SGS Segurança com documentos versionados, rastreabilidade e acompanhamento de pendências.',
    intro: [
      'O Acervo documental é o módulo do SGS que organiza documentos com rastreabilidade e pendências. A frente de Controle de documentos reúne PDFs com versionamento, assinatura e verificação pública, e o acervo é o espaço onde a documentação da operação fica organizada, versionada e acompanhada, permitindo distinguir o que foi consultado e o que ainda está pendente.',
      'O acervo ocupa uma posição clara na jornada do SGS. Um registro feito no campo, com foto e observação, passa pela aprovação e assinatura e pode entrar no acervo, em um relatório ou em uma tratativa, pronto para auditoria. O módulo é o ponto de organização da evidência documental, conectando o que foi produzido na operação ao que precisa ser consultado e acompanhado.',
      'Para o Administrador da Empresa e o Técnico de Segurança do Trabalho (TST), o acervo se relaciona com o histórico e os documentos versionados do sistema. Ele é distinto da Verificação pública, que valida a autenticidade de um documento em uma página pública, e do fluxo de Assinaturas: o acervo organiza e versiona; a verificação confere autenticidade; a assinatura registra quem validou. Cada função cumpre um papel próprio dentro do controle de documentos.',
    ],
    audience: [
      'Técnicos de Segurança do Trabalho (TST) que consultam histórico e documentos versionados para apuração e conformidade.',
      'Administradores da Empresa que reúnem evidências e acompanham pendências documentais em um painel único.',
      'Técnicos que produzem registros de campo que podem seguir para o acervo.',
    ],
    deliverables: [
      'Documentos organizados com rastreabilidade.',
      'Controle de versionamento para distinguir a documentação consultada.',
      'Visão de pendências documentais para acompanhamento.',
      'Evidências recebidas do fluxo de campo, aprovação, relatório ou tratativa.',
    ],
    workflow: [
      { title: '01 · Gere o registro', text: 'O ponto de partida pode ser um registro de campo com foto e observação, dentro da jornada do SGS.' },
      { title: '02 · Aprove e assine', text: 'O fluxo de aprovação e assinatura deixa claro quem validou e quando antes de o registro virar evidência documental.' },
      { title: '03 · Versione e acompanhe', text: 'O acervo reúne documentos com versionamento, rastreabilidade e pendências, os três elementos que organizam o controle documental.' },
      { title: '04 · Consulte na auditoria', text: 'O Técnico de Segurança do Trabalho (TST) consulta histórico e documentos versionados; a verificação de autenticidade permanece uma função separada, na página pública.' },
    ],
    faq: [
      { q: 'O acervo controla versões?', a: 'Sim. O módulo organiza documentos com versionamento e rastreabilidade, permitindo distinguir a documentação consultada.' },
      { q: 'O acervo recebe registros de campo?', a: 'Sim. Depois da aprovação e assinatura, o registro pode entrar no acervo, em um relatório ou em uma tratativa, conforme a jornada do SGS.' },
      { q: 'Acervo e verificação pública são a mesma coisa?', a: 'Não. O acervo organiza e versiona documentos; a verificação pública valida a autenticidade de um documento em uma página pública. São módulos separados.' },
    ],
    cta: 'O SGS está em testes e ainda não está à venda. Fale comigo no WhatsApp se quiser comentar como o acervo pode organizar evidências e pendências.',
    sourceRefs: ['backend/src/modules/document-registry/document-registry.service.ts'],
  },
  rdo: {
    eyebrow: 'Relatórios e indicadores',
    metaDescription: 'Conheça o RDO do SGS Segurança: Relatório Diário de Obra no fluxo de Segurança e Saúde do Trabalho.',
    intro: [
      'O RDO — Relatório Diário de Obra — é o registro diário no fluxo de segurança do SGS. Na frente de Relatórios e indicadores, ele organiza o que acontece na obra a cada dia, conectando o registro de campo à evidência e ao painel de quem decide.',
      'A jornada do SGS liga o registro à gestão. O técnico preenche o registro com foto e observação; a aprovação e a assinatura deixam claro quem validou e quando; o resultado pode entrar em um relatório ou no acervo antes de aparecer para a gestão. O RDO é o ponto diário desse fluxo, reunindo a rotina da obra em um registro consultável.',
      'O RDO é usado conectado ao servidor. O uso offline está disponível nos formulários de APR e PT e nas execuções de checklist, com os limites próprios de cada módulo; não conformidades exigem conexão para qualquer ação além da leitura do que já foi carregado. O módulo está na mesma frente que a Central de relatórios, o Relatório fotográfico e os Indicadores.',
    ],
    audience: [
      'Operadores / Colaboradores que participam do registro diário da obra e do alinhamento antes da jornada.',
      'Técnicos de segurança que transformam observações e evidências em registros do fluxo de SST.',
      'Administradores da Empresa que acompanham pendências, conformidade e saídas operacionais consolidadas.',
    ],
    deliverables: [
      'Registro diário de obra dentro do fluxo de segurança.',
      'Evidências de campo, como foto e observação.',
      'Saída consolidada para consulta da gestão, conectada à visão de indicadores.',
      'Histórico e documentos disponíveis conforme o contexto e as permissões configuradas.',
    ],
    workflow: [
      { title: '01 · Registre a jornada', text: 'Organize o registro diário da obra no fluxo de SST, reunindo o que aconteceu no dia.' },
      { title: '02 · Anexe a evidência', text: 'Acrescente foto e observação ao registro de campo, que depois pode se transformar em evidência.' },
      { title: '03 · Valide o documento', text: 'Aprovação e assinatura deixam claro quem validou e quando, antes de o registro seguir para relatório ou acervo.' },
      { title: '04 · Leve para os indicadores', text: 'A gestão acompanha pendências e conformidade sem consolidar planilhas manualmente; RDO, relatórios e indicadores estão na mesma frente.' },
    ],
    faq: [
      { q: 'O que significa RDO no SGS?', a: 'Relatório Diário de Obra: o registro diário no fluxo de segurança, colocado na frente de Relatórios e indicadores.' },
      { q: 'O RDO funciona offline?', a: 'Não. O RDO é usado conectado ao servidor.' },
      { q: 'O RDO alimenta indicadores?', a: 'Sim. O RDO está na frente de Relatórios e indicadores, e a jornada do SGS descreve registros que chegam aos indicadores para acompanhamento da gestão.' },
    ],
    cta: 'O SGS está em testes e ainda não está à venda. Fale comigo no WhatsApp se quiser comentar o lugar do RDO no fluxo de SST.',
    sourceRefs: ['backend/src/modules/rdos/rdos.service.ts', 'frontend/src/lib/offline-capabilities.ts'],
  },
};
