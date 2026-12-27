---
situacao: rascunho
---

# ADR 0013 — Conteúdo de cada área baixado sob demanda

- Status: rascunho até a validação humana · Data: 2026-12-26 · Substitui, no [ADR 0010](0010-multiplas-areas.md), o "pacote único"

## Contexto
O texto dos seis roadmaps descia inteiro na primeira visita: 1.873.587 B comprimidos. Com 20 áreas passaria de 5 MB. O site também abre por `file://` e como página do Claude, onde `fetch` de arquivo local falha ou é bloqueado.

## Decisão
- **A primeira carga leva um índice, não o texto.** `src/app/page.tsx` monta no build ids, títulos, horas e identidade de tudo (`packSiteIndex`) e entrega ao app. Não há arquivo gerado para commitar, então o índice não envelhece.
- **O conteúdo da área vem por `import()`**, junto com os desenhos dela e, uma vez só, com as telas de área (`src/components/area/openArea.ts`). `import()` funciona em subcaminho, iframe, `file://` e página do Claude. `fetch` de conteúdo é proibido.
- **Progresso, importação, migração e links usam só o índice.** Por isso os ids de subtópico ficam na primeira carga: sem eles, a validação trataria item salvo como desconhecido.
- **`useSite()` é o índice; `useContent()` é a área aberta** e só vale abaixo de `AreaGate`. O lint barra `@/content` no código do navegador.
- **Busca em três camadas:** títulos de tudo; texto das áreas já abertas; e o texto das outras, em `busca/<área>.<hash>.js`, pedido por `<script>` quando a pessoa começa a digitar.
- **Falha de rede aparece na tela**, com "Tentar de novo" e "Recarregar a página". A área é pedida antes do clique quando a pessoa aponta para um link.
- **`npm run verify:size` guarda o ganho.** Reprova se a primeira carga passar de 430.000 B + 13.500 B por área publicada, se houver texto de área nos arquivos iniciais ou se uma área passar de 340.000 B.

## Medido
Em 2026-12-26, com seis áreas. Primeira carga comprimida: de 1.873.587 B para **458.039 B**, com teto de 511.000. Cada área pesa de 188 a 318 KB ao ser aberta, e o texto da busca, 551 KB, só desce para quem busca.

Tempo até o conteúdo aparecer, em segundos: mediana de 3 aberturas intercaladas (menor e maior), 390 × 844, processador 4 vezes mais lento, numa máquina em uso.

| Rede | Endereço | Antes | Depois |
|---|---|---:|---:|
| 4G bom | Link de um tópico | 4,0 (2,9 a 5,0) | 3,4 (2,6 a 4,1) |
| 4G bom | Página de uma área | 4,8 (4,0 a 7,5) | 3,0 (2,5 a 4,2) |
| 4G lento | Link de um tópico | 11,3 (11,3 a 11,4) | 6,2 (6,2 a 7,4) |
| 4G lento | Página de uma área | 12,7 (11,4 a 13,1) | 5,2 (5,1 a 5,6) |

Em 4G lento o ganho é claro. Em 4G bom as faixas se cruzam: dá para dizer que não piorou, não quanto melhorou.

## Alternativas
- **JSON por área com `fetch`:** não funciona em `file://` nem em iframe sem CORS.
- **Uma rota por área:** quebra os links por `#` já compartilhados e o pacote de uma página só.
- **Lista de palavras na busca, em vez do texto:** perdeu 4.704 de 12.243 resultados em 2.366 buscas de várias palavras.

## Consequências
- Abrir uma área pela primeira vez espera a rede. Depois fica em memória até recarregar.
- Aba aberta durante uma publicação pode pedir um arquivo que não existe mais: o botão de recarregar resolve.
- O índice cresce com as áreas. Com 20, a primeira carga estimada fica dentro do teto, e o portão avisa antes.
- O pacote do Claude passa de 256 arquivos quando as 20 áreas tiverem aulas, e o servidor de lá recebe 256 por envio. `verify:claude` diz quantos envios são.
