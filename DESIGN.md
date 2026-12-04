# Direção visual do site comercial SGS

## Tese
O SGS precisa parecer um software para quem administra segurança do trabalho, não um site institucional sobre indústria. A Home abre com um problema da rotina de campo e mostra a ligação entre registro, tratativa e histórico. A ilustração é um desenho vetorial original de uma plataforma, com legenda. Não é captura do app, cliente, documento operacional ou desenho para execução.

## Referências e escolhas
- [HammerTech](https://www.hammertech.com/en-us/product/platform): apresenta inspeções, permissões e trabalho de campo como tarefas concretas. No SGS, uma inspeção dá contexto a três links para páginas existentes.
- [Procore](https://www.procore.com/): exposição do produto ligada à rotina da obra e caminho direto para a demonstração. No SGS, há uma chamada principal já na abertura e uma demonstração que pode partir de um processo da equipe.
- [Linear](https://linear.app/): hierarquia que separa claramente proposta, visual e detalhe técnico. No SGS, aplicamos isso à leitura de uma prancha técnica, sem reproduzir a identidade ou simular uma interface.
- [SOC](https://www.soc.com.br/): organização por responsabilidades de SST. O catálogo do SGS mantém os grupos reais, sem importar alegações, números ou funcionalidades de concorrentes.

## Implementação
- Logotipo original, tipografia Inter local, base quente clara, azul petróleo e linhas finas. A cor escura fica restrita à prancha e ao fechamento comercial.
- A primeira seção depois da abertura desenvolve o exemplo. Módulos, perfis de equipe, conectividade, Sophie, governança e perguntas seguem na Home, com as mesmas rotas e sem alterar as regras de negócio.
- As abas mantêm a transição curta, o teclado e a alternativa sem JavaScript. Âncoras continuam nativas sob preferência de movimento reduzido.
- O SVG é estático, servido localmente, sem dependências e com dimensões declaradas. Foi retirada a foto genérica da revisão anterior.
- A ilustração complementa o conteúdo, sem substituí-lo. O exemplo não afirma integração automática com um cliente ou recurso inexistente.

Execute `npm run validate` e `node scripts/qa-motion.mjs` contra o build local com headers aplicados. Sem merge ou publicação nesta fase.

## Rodada Awwwards e software de SST

- [Serif Health no Awwwards](https://www.awwwards.com/sites/serif-health) e [site da Serif Health](https://www.serifhealth.com/): a explicação começa com um problema, mostra um fluxo e permite alternar o que se quer explorar. Adaptamos isso para três etapas do mesmo exemplo de SST, com abas acessíveis.
- [Content Software no Awwwards](https://www.awwwards.com/sites/content-software-tm): a interface é parte da narrativa da página. Trouxemos um painel editorial para a primeira dobra, sem copiar o visual e sem usar WebGL, vídeo obrigatório ou animações de rolagem.
- [BidJig no Awwwards](https://www.awwwards.com/sites/bidjig): referência adicional para interação e storytelling. Não transplantamos suas tecnologias ou a estética de consumo.
- [HammerTech](https://www.hammertech.com/en-us/platform/permits) mostra ações junto às telas; [SOC](https://www.soc.com.br/seguranca-do-trabalho/) liga descrições aos módulos. O SGS mostra como um checklist pode originar uma tratativa, e cada aba leva ao recurso relevante. É um exemplo inventado, explicitamente não uma tela real. Não implica abertura automática de ocorrência, mapas em tempo real ou outras funções dos concorrentes.

As três etapas continuam presentes sem JavaScript. Com JavaScript, o mesmo comportamento de abas do catálogo é reutilizado, com setas, Home/End, foco e respeito à preferência de movimento reduzido. O visual é próprio; nenhum asset de concorrente foi incorporado.

## Abertura com a interface real do SGS

A abertura usa o formulário nativo de **Início do Dia (DID)**, em enquadramentos próprios para computador e celular. A captura mostra parte do contexto do registro, o turno e o alinhamento da equipe. Não são dados de clientes, números comerciais ou uma interface recriada.

As imagens foram capturadas a partir do frontend oficial do SGS, commit `daf4ce08a3267b2035cb97c6a27571f4e7b107be`, usando a rota de prévia local já existente do módulo DID (`app/devtools/did-preview`). O navegador permitiu apenas GET de página e recursos locais. Não foram usados dados, API, banco, conta ou sessão de produção. O recorte remove apenas os controles do ambiente de teste e limita a área visível; o restante segue a renderização nativa. A legenda identifica os dados fictícios.

Saíram o desenho industrial e o painel ilustrativo. Catálogo, formulário de contato, navegação por teclado e alternativa sem JavaScript permanecem. Nenhuma mudança foi enviada ao repositório do aplicativo.
