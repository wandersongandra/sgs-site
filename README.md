# SGS Segurança — site comercial

Astro 5 em modo estático. Este repositório não é o aplicativo SGS e não faz deploy em VPS. Mantém a base visual Blue Command e o movimento acessível da Home. Inclui 23 páginas comerciais (12 módulos) e página 404.

## Rodar localmente

```sh
npm ci
npm run validate
npm run dev -- --host 127.0.0.1
```

`npm run validate` executa tipos, lint de alegações comerciais, build, testes do receptor com serviços simulados e verificações no HTML de todas as páginas. Os testes não enviam e-mail real.

## Cloudflare Pages

- Comando: `npm run build`; saída: `dist`; diretório raiz: a raiz do repositório.
- A Pages Function fica em `functions/api/lead.ts`, com invocação restrita por `dist/_routes.json`. Não configurar fallback global de SPA: rotas desconhecidas devem devolver HTTP 404.
- Prévias ficam com `PUBLIC_INDEXABLE=false` (padrão), robots bloqueado, índice e sitemap vazios e header de noindex. Configure `PUBLIC_INDEXABLE=true` **somente no ambiente de produção e depois da autorização**. Valide robots, sitemap, canonical e status no domínio final. 404 mantém meta noindex em ambos.
- A CSP sai de `src/config/security.mjs`. O build reúne hashes dos scripts inline executáveis de **todo o HTML** em `dist` e verifica o limite das linhas. Atributos de estilo inline são bloqueados; o único estilo crítico inline é protegido por hash. O motion usa atualizações CSSOM, verificadas localmente com a CSP aplicada. A infraestrutura pode injetar conteúdo extra; verifique a política na prévia.
- Configure as variáveis do `.env.example` com contextos separados. `PUBLIC_TURNSTILE_SITE_KEY` é pública e necessária no build. Turnstile, chave do Resend, remetente de domínio verificado e caixa de destino são configurações de operação. Nunca inclua segredos em variáveis `PUBLIC_*`, arquivos versionados ou mensagens. Sem a site key, os canais alternativos são exibidos em vez do formulário.
- Em `LEAD_ALLOWED_ORIGINS`, use origens HTTPS exatas, separadas por vírgula, sem barra final. Não autorize todas as prévias. Registre o mesmo hostname no widget Turnstile; o receptor compara a origem, o hostname e a ação. Teste prévia com credenciais separadas e caixa de testes, sem usar dados de pessoas reais.

## WAF e operação do formulário

No domínio da zona Cloudflare, configurar regra **Rate Limiting** para o host público e a rota de formulário. Exemplo de expressão, a ajustar ao plano: `http.host eq "sgsseguranca.com.br" and http.request.method eq "POST" and http.request.uri.path eq "/api/lead"`. Comece com um limite conservador por IP (ex.: 5 por minuto, se o plano oferecer essa janela), revise efeitos em redes compartilhadas e monitore os bloqueios. O código não mantém contadores em memória. A prévia e o domínio técnico não devem ter bindings de produção; a lista de origens bloqueia uso sem configuração explícita.

O backend valida o Turnstile e só devolve sucesso após o Resend aceitar o pedido. Aceite do Resend não é prova de entrega na caixa postal: antes do lançamento, confirme entrega com um teste autorizado no ambiente adequado e valide na caixa de destino. Não registrar dados de leads, tokens ou conteúdo de pedidos em logs. A política publicada precisa refletir os responsáveis, fornecedores e prazos de retenção efetivos.

## Provas visuais

Os exemplos existentes têm legenda de dados fictícios. Capturas reais e PDFs exigem revisão de anonimização e aprovação; não copiar arquivos de clientes ou documentos do aplicativo para este repositório.

## Dependências e aprovação de produção

A arquitetura aprovada mantém Astro 5. A auditoria de dependências pode apontar avisos na cadeia de build dessa versão; não a trate como aprovada. Abra uma avaliação separada da versão corrigida do Astro se o registro não oferecer correção na linha 5. Não rode o servidor de desenvolvimento exposto à internet. A Pages Function não executa Astro nem processamento de imagens em runtime; ela recebe somente o JSON estrito e limitado descrito acima. Isso reduz a superfície, mas não elimina o risco na estação e no pipeline de build. Não liberar produção até avaliar e decidir explicitamente o risco.

Consulte o [checklist de lançamento](DEPLOY-CHECKLIST.md) e a [triagem de dependências](SECURITY-DEPENDENCIES.md). Nenhum deles autoriza merge, publicação ou atualização de DNS.
