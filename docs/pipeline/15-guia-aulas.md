# 15 — Guia de escrita das aulas

A pessoa abre o tópico e estuda ali. Se ela precisar sair para entender, a aula falhou. Se ela ler tudo e não conseguir fazer nada novo, também.

## Antes de escrever
1. O tópico em `src/content/areas/<área>/topics/` (Hardware: `src/content/topics/`): subtópicos, desafio, critérios de domínio e autoavaliação. A aula ensina **isso**.
2. `src/domain/lesson.ts` (formato) e o manual do motor que você vai usar, em `docs/motores/`.
3. Uma aula-piloto, como régua: as que já existem em `src/content/lessons/`.
4. ADR 0007 (sem preço, estatística sem fonte ou promessa de emprego).

## Arquivo
`src/content/lessons/<área>/<fase>/<id-do-tópico>.ts`

```ts
import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = { topicId: "…", opening: "…", goal: "…", chapters: […], challenge: {…}, recap: […] };
```

Depois `npm run lessons:index`. Não edite `index.ts` nem `loaders.ts` à mão.

## Tamanho
- 3 a 8 capítulos, cada um cobrindo 1 a 3 subtópicos. Cada subtópico em exatamente um capítulo.
- 900 a 1.800 palavras de explicação (tópico de 4 h fica perto do piso; o de 20 h, do teto), mais exemplos e exercícios. O teste exige o mínimo; o mínimo não é a meta.
- 5 a 10 exercícios, de 3 tipos ou mais, e pelo menos 1 em que a pessoa **constrói** algo que a plataforma executa ou confere. Onde houver motor, prefira 2 ou 3.

## Como ensinar
- **Comece por um problema**, não pela definição. `opening`: uma cena específica que a pessoa reconhece, com uma pergunta ou falha no ar. O resto da aula responde.
- **Um degrau por vez:** ideia em linguagem comum, exemplo pequeno que funciona, o que acontece por baixo, onde quebra, prática. Termo novo é explicado na primeira vez.
- **Exemplo concreto antes da regra geral.** Dados plausíveis (pedidos, sensores, logs), não `foo` e `bar`.
- **Mostre o erro.** O que a pessoa vai fazer errado, como a mensagem aparece e como ler.
- **Pratique logo.** Depois de cada ideia importante, um exercício curto sobre ela. Nada de capítulo seguido de capítulo só com texto.
- **Suba a dificuldade:** `aquecimento` (reconhecer), `pratica` (fazer com apoio), `desafio` (combinar sem apoio). O desafio final usa o que a aula inteira ensinou.
- **`pense`** quando dá para prever antes de ver. Prever e errar ensina mais que ler certo.
- **Diagrama só se explica algo** que o texto não mostra: fluxo, camadas, memória, sequência, sinal. Nada de enfeite.
- Quem termina precisa conseguir o que está em `goal`. Escreva o `goal` primeiro.

## Exercícios
- **Escolha o tipo pelo que se aprende.** Código que roda para escrever código; `achar-linha` para revisar; `prever` para entender execução; `ordenar` para processo; `numero` para conta; `terminal` para operar; `circuito`, `sinal` e `registrador` para bancada; `texto` para prompt, skill e relatório (confere só a estrutura, e a tela avisa). `quiz` é para decisão com alternativas defensáveis, nunca para decorar definição. No máximo metade dos exercícios pode ser `quiz` ou `associar`. Em `achar-linha` a tela já numera as linhas: não escreva `1.` no texto.
- **Enunciado completo:** entrada, saída esperada, restrição. A pessoa não adivinha nome de método nem formato.
- **Testes que pegam a resposta errada comum**, com nome em português que diz o comportamento ("lista vazia devolve 0") e `hint` que aponta onde olhar.
- `starter` roda ou compila, mas não passa. Traz a assinatura e um comentário curto do que falta.
- `hints`: de "o que olhar" até quase a resposta. `explain`: por que funciona, e o que muda no trabalho real.
- Opção errada de `quiz` é um erro que gente de verdade comete, e o `feedback` corrige a ideia, não só diz "incorreto".
- **Honestidade:** se o que se ensina não roda aqui (Spring, Kubernetes, GPU, chamada a modelo), não finja. Exercite a parte que dá para conferir (a lógica, a configuração em `lacunas`, a revisão em `achar-linha`) e diga na aula o que fazer na máquina da pessoa.
- Cibersegurança: prática só em alvo simulado ou próprio. Ataque aparece para ensinar defesa e detecção. Nada de malware, persistência ou evasão em receita.

## Texto
- Português do Brasil, segunda pessoa, frase curta, verbo no lugar de substantivo. Sem emoji, sem travessão, sem HTML ou markdown. Código entre `crases`.
- Sem enchimento: "é importante ressaltar", "no mundo atual", "vamos mergulhar", elogio à pessoa, resumo do que acabou de dizer. Cada frase precisa ensinar algo.
- Não invente comando, classe, opção, norma ou número. O que muda rápido, confira na documentação oficial. Se não deu para conferir, não escreva.
- Sem link no texto (os links ficam nos recursos do tópico). Sem id fixo de modelo Claude.
- Evite o padrão que denuncia texto gerado: três itens sempre, "não é X, é Y", pergunta retórica em todo parágrafo, todo capítulo com a mesma forma. Varie conforme o assunto pede.

## Verificação
- `TOPIC=<id> npx vitest run src/content/lessons/<área>.test.ts`: roda a estrutura **e** as soluções nos motores.
- Aula com `web`: `npm run verify:web -- <id>`.
- `npx biome check --write <seus arquivos>` e `npx tsc --noEmit`.
- Saída de exemplo (`output`) e resposta de `prever` vêm da execução real, nunca de cabeça. O que o motor não roda, confira na ferramenta de verdade se ela existir nesta máquina (`java`, `gcc`, `python3`, `node`, `bash`) ou na documentação.
- Releia como quem não sabe: em que frase você se perderia?
