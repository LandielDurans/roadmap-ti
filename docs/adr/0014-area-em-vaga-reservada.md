---
situacao: rascunho
---

# ADR 0014 — Área nova entra por uma vaga reservada, só com as pastas dela

- Status: rascunho até a validação humana · Data: 2026-12-26 · Substitui a lista "Para acrescentar uma área" do [ADR 0010](0010-multiplas-areas.md)

## Contexto
Integrar o Linux mexeu em 16 arquivos compartilhados. Com 14 áreas em branches ao mesmo tempo, cada merge conflitaria nos mesmos lugares. E o que faltava numa área (cor, personagem, título curto) só aparecia na tela ou num teste distante.

## Decisão
- **As 20 áreas já existem no código.** `src/domain/areas.ts` tem id, prefixo, família e cor de partida. Id de área, prefixos e categorias derivam dele.
- **Vaga reservada exporta `null`** e não aparece em lugar nenhum do site. Publicar é trocar o `null` pelo conteúdo, na pasta da área.
- **Os registros são fixos** e listam as 20 áreas: `src/content/areas/{loaders,specs}.ts`, `src/components/areas/{companions,themes,visuals}.ts`, `src/content/lessons/loaders.ts` e `src/app/styles/areas.css`. Nenhuma branch de área os edita.
- **O que falta não compila.** `PublishedArea` é o conjunto das áreas cujo conteúdo não é `null`. Para elas, os registros exigem `AreaSpec`, tema completo, personagem e desenhos. O título curto de cada fase (`Phase.short`) e as pontes (`bridges`) são campos obrigatórios.
- **A cara da área mora na pasta dela** (`src/components/areas/<id>/`). O tema é TypeScript, para o compilador cobrar cada cor, e vira um `<style>` no HTML. O `theme.css` guarda o que só ela usa.
- **Ligação entre áreas é ponte, não pré-requisito.** `bridges.ts` diz de qual tópico para qual, se prepara ou aprofunda, e por quê. O plano semanal não usa. Destino em vaga reservada é aceito e fica oculto até a área entrar. Se ela entrar sem aquele id, o teste reprova na branch dela, e quem publica corrige a ponte na pasta da outra área: é a única edição fora das próprias pastas.
- **Texto não se repete entre áreas.** Um teste recusa subtópico, resumo, resposta e definição iguais no site inteiro, e par de tópicos de áreas diferentes com mais de 5% dos trechos de cinco palavras em comum.

## Alternativas
- **Índice gerado e commitado:** as linhas são vizinhas, então conflitaria em todo merge.
- **Descobrir as pastas no build:** perde a verificação de tipos, e o erro apareceria só no site.

## Consequências
- Cinco famílias organizam a navegação, porque 20 cartões e 20 pílulas não cabem num celular. O endereço `#familia-<id>` leva direto a cada uma.
- Áreas parecidas precisam de fronteira escrita antes do texto: ver a seção 4 de [18-base-20-areas.md](../pipeline/18-base-20-areas.md).
- Despublicar é reverter o merge. O progresso fica guardado em `orphaned` e volta sozinho.
- Ícones novos continuam num arquivo comum (`src/components/ui/icons.tsx`). A base já traz 35 a mais para as reservadas escolherem.
- O passo a passo está em [20-guia-area-nova.md](../pipeline/20-guia-area-nova.md).
