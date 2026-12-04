# Direção visual empresarial do SGS

A revisão foi feita para equipes que avaliam software de SST: ela prioriza a rotina que o produto organiza, a leitura das áreas e o pedido de uma demonstração. O site reaproveita o repositório existente, seus módulos, SEO e formulário.

- Paleta: azul-marinho acinzentado, superfícies brancas e cinza claro. Inter local, contraste de texto e foco verificável.
- Home: ilustrações simuladas com métricas, chat, letreiros e efeitos de painel saíram. A abertura mostra um fluxograma editorial com três passos, sem afirmar que seja uma captura real.
- Escala moderada, seções com alinhamento editorial e linhas divisórias no lugar de cartões idênticos. Chamadas comerciais diretas.
- GSAP permanece apenas na transição curta da aba escolhida. Lenis é usado sob demanda para âncoras no desktop, sem interferir no scroll normal; quem reduz movimento recebe navegação nativa. Sem JavaScript, os links do menu e todos os grupos de módulos continuam visíveis.
- A imagem social também segue a paleta e não inclui resultado, cliente ou captura artificial. Capturas reais poderão ser avaliadas quando houver material autorizado e anonimizado.

Rode `npm run validate` e, contra a build local com headers, `node scripts/qa-motion.mjs`. Os scripts históricos de gravação de maquetes não representam a Home atual. Não há deploy nesta revisão.

## Revisão da abertura

A abertura agora usa fotografia de contexto industrial, não imagem do aplicativo. O catálogo, o formulário e as demais rotas mantêm o tratamento anterior. Esta rodada ajusta só a Home acima da dobra.
Interior industrial, foto disponibilizada no [catálogo Unsplash](https://unsplash.com/es/s/fotos/empresa-industrial), identificador de imagem `photo-1600683550547-2c38a96fb400). [Licença Unsplash](https://unsplash.com/license). A foto é ilustrativa; não mostra a interface do SGS, cliente, parceiro ou instalação da Gandra Tecnologia.
