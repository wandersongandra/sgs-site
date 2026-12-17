# Design System — SGS Segurança (Redesign Comercial SaaS v2)

## Benchmark e Direção Visual
- **Referência estudada:** Sistema SGG (`https://sgg.net.br/`), avaliado em desktop (`1440x900`) e mobile (`390x844`).
- **Direção adotada:** SaaS B2B brasileiro de alto padrão comercial — abertura em azul oceânico profundo (`#051A2E` → `#0B2E4E` → `#164C7B`) ancorada na cor oficial da SGS (`#1D5B8D`), alternando com faixas claras de alto contraste (`#FFFFFF`, `#F1F5F9`, `#F8FAFC`) e faixas escuras de destaque com cartões translúcidos.
- **Zero estética genérica de IA:** sem brilhos neon, sem partículas flutuantes, sem gradientes roxos, sem fotos stock genéricas e sem métricas ou depoimentos inventados.

## Paleta e Contraste (WCAG AA+)
- **Azul SGS (primária):** `#1D5B8D` (hover `#164770`)
- **Azul Oceânico (faixas escuras / hero / cards de dor):** `#051A2E`, `#07223B`, `#0D3558`, `#164C7B`
- **Superfícies claras:** `#FFFFFF`, `#F1F5F9`, `#F8FAFC`
- **Tipografia:** `#0F2740` (títulos), `#334E68` (corpo), `#FFFFFF` e `#D8E7F5` (sobre escuro)
- **CTA único (WhatsApp):** `#15803D` (hover `#116932`) com texto `#FFFFFF`

## Tipografia Local (`@fontsource-variable`)
- **Display:** `Archivo Variable`
- **Corpo:** `Plus Jakarta Sans Variable`
- **Técnica/Badges:** `JetBrains Mono Variable`

## Arquitetura de Seções
1. **Header fixo adaptativo:** vidro azul escuro sobre o hero; transiciona suavemente para branco sólido com borda sutil ao rolar.
2. **Hero split acima da dobra:** proposta de valor objetiva, CTA único do WhatsApp (`553186937268`), 4 pílulas de destaque e prévia realista do painel web + cartão móvel de campo.
3. **Dores operacionais e pilares (`#produto`):** 4 cartões azul-marinho profundos + 3 pilares reais de valor.
4. **Perfis de uso (`#perfis`):** 5 cartões brancos elevados sobre cinza suave (`Gestores`, `Técnicos de segurança`, `Administradores`, `Auditores`, `Equipes operacionais`).
5. **Destaques estruturais e Fluxo em 4 etapas (`#fluxo`):** faixa azul oceânica com dados reais da plataforma (22 módulos, 5 frentes, modo offline, multi-empresa isolado) + etapas 01–04.
6. **Vitrine interativa dos 22 módulos (`#modulos`):** 5 abas com suporte a teclado (`tablist`) + cartões com ícones em bloco escuro + prévia de tela contextualizada por frente.
7. **Modo Offline em campo (`#offline`):** faixa escura dividida com simulador interativo ("Simular sem internet" / "Restaurar conexão") e 3 níveis reais de suporte offline.
8. **Sophie IA (`#sophie`):** 6 capacidades reais + janela de conversa ilustrativa do assistente SGS.
9. **Segurança e LGPD (`#seguranca`):** 4 cartões arquiteturais sobre isolamento, LGPD, 2FA/permissões e auditoria.
10. **Perguntas frequentes (`#perguntas`):** acordeão limpo com 9 perguntas factuais (+ JSON-LD `FAQPage`).
11. **Fechamento e Rodapé (`#contato`):** banner azul oceânico com "Planos sob consulta", CTA magnético do WhatsApp e rodapé corporativo ("SGS Segurança — Gandra Tecnologia").
