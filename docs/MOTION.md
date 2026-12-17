# Sistema de movimento

Tudo em `src/scripts/motion.ts` + classes em `global.css`. Bibliotecas: GSAP 3 + ScrollTrigger e Lenis (já eram dependências).

## Regras
- Só `transform` e `opacity` nas animações (compostas na GPU). Exceção pequena e isolada: `stroke-dashoffset` da assinatura SVG.
- `prefers-reduced-motion: reduce` → nenhuma animação, nenhum pin, nenhum Lenis, autoplay do console desligado, conteúdo todo visível.
- Sem JS → conteúdo todo visível (os estados iniciais só valem com `html.js`).
- Nada bloqueia a leitura: sem preloader e sem scroll sequestrado no mobile.

## Peças
| Efeito | Onde | Como |
| --- | --- | --- |
| Entrada cinética do hero | `.hero-title .w-in` | cada palavra sobe de uma máscara com `scaleX(1.25)→1` ("estica e assenta"), em cascata de 70 ms; linhas verticais da grade crescem; o console entra por último |
| Console de produto | `[data-console]` | 4 estados por `data-step`; telas trocam com translate/opacity; checklist marca item a item, assinatura se desenha, carimbo "ASSINADO" cai, barras do gráfico crescem. Autoplay de 4,2 s com barra de progresso, pausa no hover/foco, botão Pausar, para quando sai da tela |
| Inclinação 3D | `[data-tilt]` | o console acompanha o ponteiro (só ponteiro fino) |
| Hero recua | `initHeroScroll` | ao rolar, o hero escala para 0,94 e escurece enquanto a folha clara (`.sheet`) sobe por cima |
| Títulos com máscara | `[data-split]` | palavras sobem com leve rotação quando entram na tela (IntersectionObserver) |
| Revelações | `[data-reveal]` | fade + translate, em cascata nos grupos |
| Abas de módulos | `initModules` | indicador vertical desliza (desktop); itens entram em cascata |
| Jornada fixada | `initJourney` | desktop ≥1024×640: seção fixada, trilha anda na horizontal com scrub, numerais em paralaxe, trilho de progresso |
| Simulador offline | `initOffline` | chave liga/desliga; barras de sinal caem, cards reagem |
| Conversa da Sophie | `initChat` | mensagens entram em sequência com "digitando…" |
| Botões magnéticos | `[data-magnetic]` | seguem o ponteiro via `--mx/--my` |
| Header | `initHeader` | claro/escuro conforme a seção sob ele, esconde ao descer, progresso de leitura |
| Rolagem suave | Lenis | só desktop com ponteiro fino; âncoras levam o foco ao destino |

## Transições entre seções
O site é de uma página (rotas reais: `/` e `/404`), então não há View Transitions de rota. As passagens são a folha clara arredondada sobre o hero, a quebra escura da jornada e o fechamento escuro que recebe a última folha clara com cantos arredondados.
