# Interações do site SGS Segurança

O site não usa animação decorativa. O conteúdo fica visível sem JavaScript e permanece visível quando `prefers-reduced-motion: reduce` está ativo.

## Interações que existem

- `data-menu-toggle` abre e fecha o menu móvel, prende o foco no drawer e devolve o foco ao botão ao fechar.
- `data-offline-toggle` alterna a simulação de conexão e atualiza os estados da fila de campo.
- Links de seção usam âncoras nativas; o script ajusta o destino para a altura do cabeçalho.
- Links de seção ajustam a âncora para não ficar escondida atrás do cabeçalho fixo.

Não existem `data-reveal`, `data-magnetic`, abas de módulos, rolagem suave via biblioteca, carregamento de fontes externas ou bundle de motion separado. A única fonte carregada pelo layout é Archivo.

## Regra de acessibilidade

Nenhuma interação pode esconder informação essencial. O menu tem fallback com `hidden`, botões têm nome acessível e o CSS conserva foco visível. Em `prefers-reduced-motion: reduce`, transições são reduzidas a duração mínima e a rolagem volta ao comportamento padrão.

## Política de performance

`site-interactions.ts` usa apenas APIs nativas e é carregado uma vez por página. O documento de PT acima da dobra usa `loading="eager"`; o recorte de assinatura e QR Code usa `loading="lazy"`.
