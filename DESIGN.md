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
