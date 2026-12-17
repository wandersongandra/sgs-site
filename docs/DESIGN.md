# Design — redesign "Misto" (dez/2026)

Direção aprovada pelo Wanderson em 17/12/2026: **abertura escura de impacto + corpo claro e direto**.

## Princípios
- Visual de produto de SST sério, editorial e industrial. Sem neon, partículas, orbes, gradientes roxo/azul genéricos, fotos de banco de imagem, selos falsos ou grade de 6 cards com ícone.
- Só fatos que já existem no repositório (`src/data/content.ts`). Nenhum cliente, número, depoimento ou certificação inventada. Os dados das telas ilustrativas são fictícios e marcados como tal ("Interface ilustrativa com dados fictícios", "Exemplo de conversa").
- **CTA único: WhatsApp** `553186937268` (`src/config.ts` → `whatsappUrl()`). Sem formulários. "Sob consulta" aparece só no FAQ e no fechamento.

## Paleta (tokens em `src/styles/global.css`)
| Token | Valor | Uso |
| --- | --- | --- |
| `--blue` | `#1D5B8D` | Azul do sistema: âncora da marca, abas, números, links |
| `--blue-300` | `#8FB9DC` | Acento sobre fundo escuro |
| `--ink-950` / `--ink-900` | `#090D14` / `#101724` | Hero, jornada, fechamento, rodapé |
| `--paper` / `--white` | `#F6F7F9` / `#FFFFFF` | Corpo claro, alternando por seção |
| `--text` / `--muted` | `#0D1420` / `#485366` | Texto |
| `--wa` | `#0F7A41` | Botão WhatsApp (contraste AA com branco) |

## Tipografia (self-hosted via Fontsource, sem CDN)
- **Archivo Variable (eixo de largura)** — títulos. `font-stretch` 100–125% dá o tom industrial/editorial; os números da jornada usam 125% em contorno.
- **Plus Jakarta Sans Variable** — texto corrido (já era a fonte do site).
- **JetBrains Mono Variable** — rótulos, códigos de módulo (APR, PT, NC…), metadados.
- Pré-carregadas: Archivo latin wdth e Jakarta latin wght.

## Estrutura da página (`src/pages/index.astro`)
1. **Header** (`Header.astro`) — transparente sobre o escuro, vira vidro claro sobre o corpo, some ao descer e volta ao subir; barra de progresso de leitura; menu mobile em tela cheia com links numerados.
2. **Hero escuro** (`Hero.astro`) — título cinético palavra a palavra; console de produto interativo com as 4 etapas da jornada (Registra no campo → Assina e aprova → Vira evidência → Aparece nos indicadores), janela do app + celular, autoplay pausável.
3. **Para quem é** (`Roles.astro`) — primeira folha clara, que sobe por cima do hero com cantos arredondados; lista editorial numerada das 5 funções.
4. **Módulos** (`Modules.astro`) — abas WAI-ARIA com as 5 frentes e os 22 módulos; no desktop a lista de frentes fica fixa à esquerda com indicador deslizante.
5. **Jornada** (`Journey.astro`) — quebra escura; no desktop vira trilha horizontal fixada (pin) com numerais gigantes em contorno e trilho de progresso; no mobile, linha vertical.
6. **Offline** (`Offline.astro`) — simulador "Sem internet" que mostra o que continua funcionando (dados de `offlineCaps`).
7. **Sophie** (`Sophie.astro`) — conversa de exemplo que entra em sequência com indicador de digitação.
8. **Segurança e LGPD** (`Security.astro`) — livro-razão 2×2 numerado.
9. **FAQ** (`Faq.astro`) — 9 perguntas objetivas (base do JSON-LD FAQPage).
10. **Fechamento escuro** (`FinalCta.astro`) + **Rodapé** (`Footer.astro`).

## Arquivos
```
src/
  config.ts            dados do produto e whatsappUrl()
  data/content.ts      única fonte de conteúdo (módulos, FAQ, jornada…)
  layouts/BaseLayout   head, SEO, JSON-LD, fontes
  components/          uma seção por arquivo + LogoMark e WaIcon
  scripts/motion.ts    todo o comportamento e movimento
  styles/global.css    tokens + estilos por seção
scripts/qa-redesign.mjs  QA automatizado (axe, overflow, erros, screenshots)
```
