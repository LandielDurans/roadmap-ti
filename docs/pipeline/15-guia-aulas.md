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
- **Enunciado completo:** entrada, saída esperada, restrição. A pessoa não adivinha nome de método nem formato. Com três pedidos ou mais, use lista: linha começando com `- ` ou `1. ` no `prompt`.
- **Só peça o que já foi ensinado.** Confira no `blueprint.ts` o que vem antes. Se a linguagem só aparece em fase posterior, o exercício entrega o código e pede uma decisão nele, ou usa outro tipo. Desafio final nunca exige linguagem que a pessoa ainda não viu.
- **Cada verbo do `goal` tem um exercício em que a pessoa faz aquilo.** Reconhecer e ligar pares não contam como fazer. Se o `goal` diz "escreve", ela escreve; "mede", ela mede. Sem exercício, corte o verbo.
- **Cada exigência do enunciado tem um teste, e cada teste derruba uma solução errada que você escreveu e rodou.** Inclua empate, limite exato, repetido e ordem dos passos. Em acesso e exclusão, teste a revogação. Nome do teste em português diz o comportamento ("lista vazia devolve 0") e o `hint` aponta onde olhar. Dica ou explicação que descreve uma saída vem da execução.
- **Prove em `<id>.proofs.ts`.** Ao lado da aula, escreva respostas certas diferentes do gabarito (`accept`) e, para **cada frase do enunciado**, a resposta que a desobedece (`reject`, com `why`). O portão roda todas; modelo em `fe-layout-flex-e-grid.proofs.ts`, formato em `proofs.ts`. Inclua a solução preguiçosa: o menor esforço que passa em tudo. Se ela fica feia, ilegível ou igual à partida, falta teste. Se um `reject` passa, conserte o teste ou tire a exigência do enunciado, nunca a prova. `TOPIC=<id>` falha se a aula não estiver no índice: rode `npm run lessons:index` antes.
- **Todo número, palavra ou igualdade que o teste cobra está no enunciado.** "Use o que quiser" proíbe comparar valores. Limite numérico se testa dos dois lados (29 e 31, não só 20 e 40).
- **`terminal` se prova com comandos.** Em `reject`, ponha o atalho perigoso (`chmod -R 777`), o conserto que resolve um objetivo e quebra outro, e o acesso que sobrou. Cada objetivo confere o resultado, nunca o comando usado. Experimente com `node scripts/try-shell.mjs --aula <id>`; manual em `docs/motores/terminal.md`.
- **Regra de `texto` roda a cada tecla.** `[^\\n]*x[^\\n]*$` repetido por linha trava a página com cinco linhas longas. Procure com espiada: `(?:^(?=[^\\n]*x)[^\\n]*$[\\s\\S]*?){6}`. O portão corta em 300 ms por regra.
- **Confira esta lista antes de entregar.** Foi o que as auditorias mais acharam:
  - Python: `Counter` e `defaultdict` valem como dicionário, e a ordem das chaves não importa. Compare `dict(x)`, não o `repr`. Em JavaScript, compare campo a campo ou por `JSON.stringify` de um objeto que você monta.
  - "Em ordem" e "sem repetir" pedem um caso fora de ordem e um repetido. "O antigo deixa de valer" pede usar o antigo depois. "Devolve 0 no erro" pede errar depois de acertar.
  - C: tamanho igual ou maior que 128 (sinal), nome longo com `heap_em_uso()`, e o destino intacto quando a função recusa.
  - `sudo`: confira a lista inteira de `sudo -l -U conta`. `sudo -n` trata "pede senha" como "negado" e esconde a regra que sobrou.
  - Acesso: procure o que sobrou depois da solução (dono da pasta acima, link, `o+x`, grupo a mais, outro caminho até o arquivo).
  - Arquivo criado: a pessoa pode fazer cópia de segurança antes, usar outro nome ou caminho absoluto. Limite o `find` à pasta do exercício e confira o conteúdo.
  - **Ataque o seu gabarito, não só o teste.** É ele que a pessoa copia. Rode a solução-modelo com entrada ausente, pasta no lugar de arquivo, sem permissão, nome começando com `-`, com espaço, `.` e `..`, vazio e a segunda execução. Se ela falha calada ou sai com 0, conserte a solução e ponha o caso no teste. Script que apaga recusa também a pasta que contém a protegida.
  - Desafio final não cobra comando ou recurso que só aparece na dica: ensine antes, num bloco curto.
  - `numero`: se a fórmula ensinada dá valor negativo, o enunciado diz se quer o sinal. Medida lida na tela vale com todas as casas que a tela mostra. "Não arredonde" pede um teste com valor que muda se a função arredondar.
  - Python: quem escreve em português digita `0,5`, que vira tupla. O enunciado que pede decimal diz "com ponto". Em `prever`, aceite também a saída com vírgula.
  - Busca de nome dentro do texto acha pedaço de palavra ("cida" em "conhecida"): compare palavra inteira.
  - O exemplo do enunciado não pode ser uma resposta que reprova, nem sugerir uma.
  - Frase sobre o que o código velho faz ("não dava erro", "apagava tudo") também se executa antes de escrever.
  - Resposta em arquivo: uma linha por rótulo. Só procurar o valor aceita quem despeja o arquivo inteiro.
- **`texto` procura palavras; não julga.** Quando não acha um ponto, a tela diz "não achei" e a pessoa pode marcar "Meu texto já faz isso". Por isso a regra serve para lembrar do que falta, não para barrar. Prefira poucas regras (3 a 5), cada uma sobre uma parte pedida no enunciado, com palavras largas: verbo em várias pessoas e tempos, sinônimo, número por extenso, resposta em mais de uma linha. Em `accept`, três respostas boas com vocabulário diferente; em `reject`, a que esquece a parte. Regra que precisa de exceção em cima de exceção sai, ou o exercício muda de tipo. `mustNot` só para o erro central, e nunca pega a frase negada ("não escolha as melhores").
- **Se a correção importa mais que a escrita, não use `texto`.** Cálculo vai em `numero`, decisão em `quiz`, revisão em `achar-linha`, formulário em `lacunas`. No máximo um `texto` por aula, e desafio final em `texto` só quando escrever é o que a aula ensina.
- **A resposta não se entrega pela forma.** No `quiz`, a certa não é a mais longa: ressalva vai no `feedback`. No `associar`, os dois lados não repetem palavra, e pelo menos dois pares se confundem.
- `starter` roda ou compila, mas não passa. Traz a assinatura e um comentário curto do que falta.
- `hints`: de "o que olhar" até quase a resposta. `explain`: por que funciona, e o que muda no trabalho real.
- Opção errada de `quiz` é um erro que gente de verdade comete, e o `feedback` corrige a ideia, não só diz "incorreto".
- **Honestidade:** se o que se ensina não roda aqui (Spring, Kubernetes, GPU, chamada a modelo), não finja. Exercite a parte que dá para conferir (a lógica, a configuração em `lacunas`, a revisão em `achar-linha`) e diga na aula o que fazer na máquina da pessoa.
- Cibersegurança: prática só em alvo simulado ou próprio. Ataque aparece para ensinar defesa e detecção. Nada de malware, persistência ou evasão em receita.

- **Número de fabricante, norma ou medição leva a condição em que vale**, e a conta usa a mesma condição. A legenda só credita à fonte o que está nela.
- **Procedimento é completo ou diz o que deixou de fora**, na ordem do manual, inclusive o que o simulador esconde.
- **Frase de segurança tem fonte oficial aberta por quem escreve.** Sem ela, fica a forma mais prudente, e o relatório diz qual frase é dedução. Termo de norma ("baixa tensão") só no sentido da norma.
- **Estudo citado diz só o que mediu.** O que o leitor pode fazer com aquilo é opinião da aula, e o texto separa as duas coisas.
- **Perigo vai na mesma frase do insumo:** o álcool é inflamável, o forno não volta a servir comida, aquele borne não tem fusível.
- **O gabarito obedece ao que a aula prega:** contraste, foco, hierarquia, tratamento de erro. É ele que a pessoa vai copiar.

## Texto
- Português do Brasil, segunda pessoa, frase curta, verbo no lugar de substantivo. Sem emoji, sem travessão, sem HTML ou markdown. Código entre `crases`.
- Sem enchimento: "é importante ressaltar", "no mundo atual", "vamos mergulhar", elogio à pessoa, resumo do que acabou de dizer. Cada frase precisa ensinar algo.
- Não invente comando, classe, opção, norma ou número. O que muda rápido, confira na documentação oficial. Se não deu para conferir, não escreva.
- Sem link no texto (os links ficam nos recursos do tópico). Sem id fixo de modelo Claude.
- Evite o padrão que denuncia texto gerado: três itens sempre, "não é X, é Y", pergunta retórica em todo parágrafo, todo capítulo com a mesma forma. Varie conforme o assunto pede. Metáfora serve uma vez, para abrir a ideia; depois use o nome certo.

## Verificação
- `TOPIC=<id> npx vitest run src/content/lessons/<área>.test.ts`: roda a estrutura **e** as soluções nos motores.
- Aula com `web`: `npm run verify:web -- <id>`, que também roda as provas dela no navegador.
- `npx biome check --write <seus arquivos>` e `npx tsc --noEmit`.
- Saída de exemplo (`output`) e resposta de `prever` vêm da execução real, nunca de cabeça. O que o motor não roda, confira na ferramenta de verdade se ela existir nesta máquina (`java`, `gcc`, `python3`, `node`, `bash`) ou na documentação.
- Releia como quem não sabe: em que frase você se perderia?
