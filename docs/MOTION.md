# Motion e microinterações

O site usa três modos explícitos no `BaseLayout.astro`. A camada de interação estrutural é nativa e pequena; GSAP, ScrollTrigger e Lenis ficam restritos à Home.

## Modos de carregamento

| Modo | Rotas | Implementação |
| --- | --- | --- |
| `full` | `/` | `src/scripts/motion.ts`: GSAP, ScrollTrigger, Lenis, entrada do hero, revelações e CTA magnético. |
| `lite` | `/modulos/` e detalhes publicados | `src/scripts/motion-lite.ts`: apenas `IntersectionObserver` e classes CSS para revelação sutil. |
| `none` | `/privacidade/`, `/termos/`, `404` | Nenhum script de motion é carregado. A interação estrutural continua disponível. |

## Atributos usados

- `data-hero-enter`: grupo de conteúdo que recebe a entrada inicial na Home.
- `data-reveal`: bloco que pode receber a revelação por `opacity` e `transform`.
- `data-magnetic`: CTA que recebe deslocamento magnético somente com `hover: hover`, `pointer: fine` e motion habilitado.
- `data-header` e `data-section-link`: estado do cabeçalho e navegação por âncoras.
- `data-menu-toggle`, `data-mobile-drawer` e `data-mobile-link`: drawer móvel, foco e fechamento por navegação.
- `data-mod-tab` e `data-mod-panel`: abas de módulos com teclado e evento de troca para a animação opcional da Home.
- `data-offline-toggle`, `data-sync-card`, `data-sync-pill`, `data-sync-sub`, `data-sync-footer` e `data-sync-state`: simulador de conexão; é uma mudança de conteúdo, não um efeito de motion.

## Acessibilidade e fallback

- `prefers-reduced-motion: reduce` não inicia Lenis, não inicia o CTA magnético e mantém os blocos revelados.
- A classe `motion-ready` só é usada para habilitar o estado inicial das revelações. Se o JavaScript não carregar, o conteúdo permanece visível.
- Foco visível, semântica de tabs, contenção de foco do drawer e estados `aria-*` são mantidos pela camada nativa de interação.
- O drawer usa `inert` no conteúdo de fundo enquanto aberto e restaura o foco ao botão que o acionou.

## Composição do CTA magnético

O deslocamento usa as propriedades `--mag-x` e `--mag-y`, compostas no mesmo `transform` CSS do hover lift (`--btn-lift`). O código não escreve `style.transform`. O retângulo é medido em `pointerenter`, invalidado em `resize`/`scroll` e as propriedades são escritas em um único `requestAnimationFrame` por quadro. A classe temporária `is-magnetic-active` remove a transição de `transform` durante o rastreamento para evitar arrasto; `pointerleave`, `pointercancel` e `blur` removem o deslocamento e devolvem a transição suave.

## Política de performance

- A Home é a única rota que carrega GSAP/ScrollTrigger/Lenis.
- Hub e detalhes carregam somente o observador nativo de interseção.
- Páginas legais e 404 não carregam JavaScript de motion.
