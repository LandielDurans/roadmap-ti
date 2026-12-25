# 09 — Guia dos executores de conteúdo (áreas novas)

Leia nesta ordem, e só isto, antes de escrever:
1. este guia;
2. `docs/adr/0007-politica-de-conteudo-e-links.md`;
3. o `blueprint.ts`, o `phases.ts`, o `categories.ts` e o `domains.ts` da sua área em `src/content/areas/<área>/`;
4. **a régua de qualidade**: `src/content/topics/fase-09.ts` linhas 1 a 170, e uma amostra curta de `projects.ts`, `interview.ts`, `glossary.ts`, `roles.ts` ou `checklist.ts` em `src/content/`, conforme o que você for escrever;
5. tipos em `src/domain/content.ts` (interfaces `Topic`, `Project`, `InterviewQuestion`, `GlossaryTerm`, `Role`, `ChecklistItem`).

## Escritor único
Edite só os arquivos listados na sua tarefa. Se faltar um domínio oficial, acrescente uma linha com justificativa no `domains.ts` da sua área (releia o arquivo antes; outro agente da área também pode tocar nele). Não mexa em `blueprint.ts`, `phases.ts`, `tracks.ts`, `area.ts` nem em testes: se achar erro ali, relate. Não rode `git commit`, `git push`, `npm run build` nem `npm run dev` (há outros agentes no mesmo diretório).

## Formato do tópico
Um arquivo por fase, com o nome da constante que já existe no esqueleto:

```ts
import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BE_FASE_00: Topic[] = [
  defineTopic("be-como-estudar-back-end", {
    summary: "…", why: "…",
    subtopics: [{ id: "be-como-estudar-back-end--slug-curto", text: "…" }],
    tools: ["…"], resources: [{ kind: "documentacao", title: "…", url: "https://…", free: true, lang: "en" }],
    ai: { strategy: "…", prompt: "…" },
    challenge: "…", mastery: ["…"], selfCheck: [{ question: "…", answer: "…" }],
  }),
];
```

- A ordem dos tópicos segue o blueprint. Título, horas, trilha e pré-requisitos vêm de lá: não repita.
- **Subtópicos:** pelo menos o `subtopicTarget`. Cada um é uma unidade estudável e específica ("Índices B-tree: quando o PostgreSQL usa, índice composto e ordem das colunas"), nunca um rótulo vazio ("Índices").
- **why:** o problema real que o tópico resolve. Sem porcentagem, sem número de mercado.
- **ai.prompt:** pronto para copiar, com contexto, tarefa, regras de verificação e lacunas `[entre colchetes]`. **ai.strategy:** como usar IA neste assunto sem terceirizar o julgamento.
- **challenge:** executável em casa, com entregável verificável.
- **mastery:** 3 a 5 critérios que se observa ("Explica…", "Corrige…", "Mede…").
- **selfCheck:** 2 ou 3 perguntas que testam entendimento, com resposta completa e correta.
- **resources:** 3 a 5, gratuitos primeiro, em português quando houver oficial. `kind`: documentacao, datasheet-manual, curso, livro-livre, ferramenta, norma, especificacao, video.
- Tamanho: cerca de 5 a 7 KB por tópico. Denso e concreto, sem enchimento.

## Regras de texto (o teste cobra)
- Português do Brasil, direto, para quem está aprendendo. Explique a sigla na primeira vez. Frases curtas.
- Texto puro: nada de HTML, `**negrito**`, títulos ou emoji. Código inline entre `crases` (sempre em par). Bloco cercado só dentro de `ai.prompt`.
- Sem preço, salário, promessa de emprego, estatística sem fonte ou "100% gratuito".
- Versão não envelhece: "virtual threads (desde o Java 21)" pode, é fato histórico; "a versão atual é X" não pode, diga "a LTS vigente". Nunca escreva id fixo de modelo (`claude-…-5`): fale da família (Opus, Sonnet, Haiku) e aponte a página oficial de modelos.
- Não invente: comando, classe, flag, URL, número de norma ou nome de lei só entra se você tiver certeza ou tiver conferido na fonte. O que muda rápido (Claude, MCP, Spring AI, GraphRAG, certificações, leis) confira na documentação oficial antes de escrever.

## Ids das outras coleções
- Todos com o prefixo da área: pergunta `be-hashmap-por-dentro`, termo `be-idempotencia`, cargo `be-dev-java-junior`, checklist `be-cv-uma-pagina`. Entregável de projeto é slug simples, sem prefixo.
- **Perguntas:** 36 a 42 na área, pelo menos 3 por categoria de `categories.ts`, resposta em 2 a 4 parágrafos com exemplo e armadilha, 2 ou 3 `followUps`, `level` junior ou pleno.
- **Glossário:** 75 a 95 termos, em ordem alfabética por `term` (sem acento, minúsculas), definição de 1 a 3 frases que ensina, `seeAlso` só com ids do próprio glossário.
- **Projetos:** os 8 do blueprint, com `defineProject`. `withoutHardware` aqui descreve o ambiente mínimo para fazer em casa. Pelo menos 4 entregáveis.
- **Cargos:** 6 a 8. **Checklist:** 16 a 20 itens, nos 4 grupos (`curriculo`, `linkedin`, `github`, `candidatura`), específicos da área.

## Verificação (obrigatória antes de encerrar)
Rode por arquivo pronto, em paralelo quando der, sem deixar comando lento bloqueando:
- `npx biome check --write <seus arquivos>`
- `npx tsc --noEmit` (ignore erro em arquivo de outro dono, mas relate se persistir)
- `AREA=<área> AREA_PARTIAL=1 npx vitest run src/content/areas`
- `LINKS_CONCURRENCY=12 LINKS_TIMEOUT=8000 node scripts/check-links.mjs <seu arquivo ou pasta>`: 404 é erro seu, corrija. 403 ou timeout de site oficial pode ser bloqueio a robô: confirme a URL por outro caminho ou troque por uma que responda.

## Relatório final (curto)
Status (🟢🟡🔴), arquivos e contagens, resultado real dos quatro comandos, URLs que ficaram sem confirmação, fatos que você não conseguiu conferir e qualquer erro percebido no blueprint.
