# Roadmap TI — tecnologia, do zero ao avançado

Roadmaps de estudo interativos, em português do Brasil, do zero ao avançado. Foram feitos para um
grupo de amigos estudar junto. Cada pessoa escolhe um ou mais roadmaps e acompanha o próprio progresso
no navegador, sem conta e sem servidor.

- **Hardware, Embarcados & Edge AI:** eletrônica, firmware, Embedded Linux e IA rodando no próprio
  dispositivo. Todo projeto tem um caminho por simulador, para quem ainda não tem placa.
- **Back-end Java & IA:** Java, Spring, dados, sistemas distribuídos e IA em produção do lado do servidor.
- **Full Stack:** da tela ao banco, com a mesma pessoa cuidando do caminho inteiro. Contrato, conta e permissão,
  arquivos, testes, publicação e atendimento de um produto pequeno, em TypeScript, Next.js e PostgreSQL.
- **Front-end com IA:** pensamento crítico e criativo, design, HTML, CSS, TypeScript, React e telas feitas
  com IA e para produtos com IA.
- **IA na prática: Claude, RAG & GraphRAG**, em três camadas:
  - Usar: prompt, Claude, skills cirúrgicas e economia de tokens;
  - Construir: API, RAG, grafos, agentes, MCP e avaliação;
  - Modelos por dentro: treinar, comprimir e servir um modelo.
- **Engenharia de IA:** o que fica em volta do modelo. Python e SQL, critério de qualidade, contrato, falha,
  custo, avaliação, agentes, segurança e operação, com um modelo simulado e sem precisar de chave paga.
- **Prompts e engenharia de contexto:** escrever o pedido, escolher o que vai junto, conferir a resposta e
  provar que a versão nova ficou melhor. Para qualquer profissão, sem precisar programar.
- **Cibersegurança: do zero ao nível de Estado:** defesa, hacking ético, red team e defesa nacional,
  sempre com escopo e autorização.
- **Linux:** do primeiro comando à administração de servidores, com terminal simulado dentro do site.
- **DevOps:** levar uma mudança até quem usa e trazê-la de volta quando dá errado. Começa publicando à mão e chega a
  pipeline, imagem, segredo, cluster, métricas, entrega gradual e plantão, tudo no próprio computador.
- **Banco de dados:** da primeira tabela a cuidar de um PostgreSQL em uso. SQL, modelagem, o banco por dentro, índice,
  trava, cópia que volta, réplica, mudança sem parar, segurança e quando escolher outro modelo de dado.
- **Análise de dados:** da primeira planilha à decisão que alguém toma com o seu número. Tabela dinâmica, SQL, limpeza,
  gráfico, painel, Python, estatística, experimento e o relato que diz também o que o dado não responde.
- **Engenharia de dados:** do dado bruto à plataforma confiável no prazo. Python e SQL analítico, formatos colunares,
  ingestão, modelagem dimensional, Lakehouse, orquestração, streaming, qualidade, governança e FinOps, com exercícios
  sobre a cooperativa fictícia Rota Verde Fluvial.
- **IA e ciência de dados:** da probabilidade e álgebra linear ao modelo calibrado em produção. Estatística, inferência
  causal, experimentos A/B, regressão, árvores e gradient boosting, séries temporais, deep learning, interpretabilidade,
  predição conformal e MLOps, com projetos sobre a rede agroclimática fictícia Rede Serra Clara.
- **Engenharia de redes:** do primeiro cabo e da sub-rede ao BGP com RPKI, IPv6, Wi-Fi de alta densidade, firewalls,
  VPNs, spine-leaf com EVPN, telemetria e rede como código — com laboratórios em casa no Containerlab e FRRouting.

Cada roadmap tem abas, cores, ilustração e mapa próprios.

**O estudo acontece aqui dentro.** Cada tópico tem uma página só dele. Nos que já têm aula completa, a pessoa
lê, experimenta e resolve exercícios que o próprio site corrige: escreve Java, Python, SQL, C, HTML, CSS e
JavaScript num editor, usa um terminal Linux e calcula circuitos. As aulas estão sendo escritas por etapas. Os
outros tópicos têm o roteiro de estudo, com links e critérios de domínio.

É um app Next.js exportado como site estático. Ele funciona na Vercel e também como página estática
servida em qualquer subcaminho, inclusive dentro de um iframe com sandbox.

## O que tem dentro

<!-- contagens:início (gerado por npm run readme:contagens) -->
15 roadmaps publicados. Revisão do conteúdo: dezembro de 2026.

| Roadmap          | Fases | Trilhas | Tópicos | Subtópicos |  Horas | Essenciais (h) | Projetos | Perguntas | Termos | Cursos | Aulas | Exercícios |
| ---------------- | ----: | ------: | ------: | ---------: | -----: | -------------: | -------: | --------: | -----: | -----: | ----: | ---------: |
| Hardware         |    11 |       8 |      77 |        699 |  1.484 |            904 |       12 |        60 |    198 |      0 |    35 |        320 |
| Back-end         |    10 |      10 |      60 |        490 |  1.229 |          1.005 |        8 |        40 |     95 |     14 |    31 |        283 |
| Front-end        |    10 |       9 |      54 |        509 |    652 |            532 |        8 |        42 |     95 |     21 |    27 |        236 |
| IA & Claude      |    14 |      12 |      87 |        719 |  1.166 |            714 |       11 |        56 |    146 |     35 |    34 |        289 |
| Ciber            |    11 |      10 |      68 |        571 |  1.215 |            687 |       10 |        44 |    105 |     26 |    23 |        203 |
| Linux            |    11 |      10 |      64 |        495 |    809 |            565 |        8 |        39 |    100 |     18 |    29 |        264 |
| Eng. de IA       |    14 |      11 |      82 |        697 |  1.000 |            774 |       10 |        55 |    140 |     20 |    10 |         86 |
| Full Stack       |    13 |      12 |      83 |        691 |    694 |            598 |       10 |        55 |    140 |     20 |    14 |        118 |
| DevOps           |    14 |      12 |      83 |        740 |    774 |            642 |       12 |        50 |    106 |     16 |    14 |        127 |
| Análise de dados |    14 |      12 |      84 |        703 |    738 |            638 |       12 |        53 |    139 |     21 |    14 |        118 |
| Eng. de dados    |    13 |      10 |      80 |        659 |    857 |            665 |       10 |        45 |    124 |     15 |    13 |        117 |
| Ciência de dados |    13 |      10 |      78 |        645 |    895 |            691 |       11 |        46 |    124 |     16 |    13 |        117 |
| Redes            |    14 |      11 |      82 |        663 |    828 |            732 |       12 |        46 |     97 |     16 |    13 |        109 |
| Banco de dados   |    14 |      12 |      84 |        728 |    810 |            550 |       12 |        54 |    119 |     14 |    14 |        123 |
| Prompts          |    13 |      12 |      82 |        693 |    486 |            361 |       12 |        54 |    140 |     23 |    13 |        115 |
| **Total**        |   189 |     161 |   1.148 |      9.702 | 13.637 |         10.058 |      158 |       739 |  1.868 |    275 |   297 |      2.625 |
<!-- contagens:fim -->

Cada tópico traz:

- resumo e "por que importa";
- subtópicos marcáveis;
- ferramentas e recursos gratuitos primeiro;
- como usar IA para estudar o tema, com um prompt pronto para copiar;
- um mini-desafio verificável;
- critérios de "dominei" e perguntas de autoavaliação;
- pré-requisitos.

As horas são estimativas didáticas para planejar o estudo. Não são medições.

### Aulas e exercícios

Uma aula tem capítulos curtos, exemplos com a saída real, exercícios no meio do texto e um desafio final. O site
corrige na hora e explica o porquê. Nada é enviado: tudo roda no navegador.

| Onde se pratica           | O que roda por baixo                                                            |
| ------------------------- | ------------------------------------------------------------------------------- |
| Java                      | interpretador próprio de um subconjunto da linguagem, conferido contra o JDK 21 |
| Python e SQL              | Pyodide (CPython) e sql.js (SQLite), em WebAssembly                             |
| HTML, CSS e JavaScript    | o próprio navegador, numa moldura isolada                                       |
| C para microcontroladores | interpretador próprio com uma placa simulada: pinos, tempo, ADC e serial        |
| Terminal Linux            | shell e utilitários próprios, com arquivos em memória                           |
| Bancada                   | contas de circuito, sinal e registrador                                         |

Cada motor só é baixado quando a pessoa chega ao exercício. O que um motor não simula aparece como "não
suportado", nunca como erro de quem está estudando.

## Como usar

O site abre na **escolha de roadmap**, em que eles estão agrupados por família. Dentro de um, **Trocar de roadmap**
leva a outro sem sair da mesma tela. Cada roadmap tem sete telas: início, roadmap, trilhas, projetos,
carreira, glossário e plano de estudo. O nome das abas muda com o tema: o roadmap do Back-end é o "Pipeline
de estudo", e o do Front-end, o "Storyboard". Em telas estreitas, a navegação fica na barra inferior e no
botão "Mais". A tela **Sobre** e o botão **Backup** valem para o site inteiro. A busca no topo procura em
todos os roadmaps, com o atual primeiro, inclusive digitando sem acento.

- **Aula:** abra um tópico pelo mapa. Exercício resolvido fica salvo, e o rascunho do código também, mas o
  rascunho não entra na exportação.
- **Trilhas:** as fases ficam lado a lado e cada trilha é um fio. Escolha uma trilha para acender o fio, ou um
  tópico para ver o que vem antes e o que ele libera. No teclado, as setas andam entre os tópicos.
- **Progresso:** marque os subtópicos e o status de cada tópico (a fazer, em andamento, concluído) e escreva
  anotações. Tudo fica salvo **só neste navegador, neste endereço**, no `localStorage`. Não há conta nem
  envio de dados. Aba anônima, outro navegador ou outro endereço começam do zero. Se o navegador bloquear
  o armazenamento, o app continua funcionando e avisa que o progresso vale só enquanto a página estiver
  aberta.
- **Plano de estudo:** cada roadmap tem o seu. Escolha horas por semana, escopo (só essenciais, essenciais
  e diferenciais, ou tudo) e data de início. O plano monta as semanas respeitando os pré-requisitos e
  reserva tempo para revisão espaçada.
- **Cursos e certificações:** na tela de carreira, com filtro por custo, idioma e nível. Cada item diz o
  que ensina, para quem serve e qual é a ressalva. Não há preço: confira na página oficial. O roadmap de
  Hardware ainda não tem cursos.
- **Exportar e importar:** o botão **Backup** (topo da tela) e a tela **Sobre** permitem:
  - **Baixar JSON**;
  - **Copiar JSON**, para quando o download é bloqueado, como dentro de um iframe;
  - **Importar** escolhendo um arquivo ou colando o texto. Importar substitui o progresso inteiro. Antes
    de confirmar, a prévia mostra, por roadmap, o que sai se o arquivo tiver menos progresso que o seu. O
    progresso atual vai para um backup. O limite é de 16 MB.

  O JSON contém as suas anotações pessoais. Guarde-o e não compartilhe.
- **Backup e recomeço:** em **Sobre** ficam **Restaurar backup** (troca o progresso atual pelo backup) e
  **Zerar progresso** (faz backup antes de zerar).

### Vindo do HTML antigo (v1)

Quem usava a versão anterior (um único arquivo HTML) não perde nada. O progresso dela entra no roadmap de
Hardware:

- **Mesmo endereço:** o progresso é trazido automaticamente na primeira visita. Os dados antigos ficam
  intactos, porque a versão nova nunca escreve na chave da v1.
- **Endereço diferente ou arquivo aberto no computador:** o navegador isola os dados por endereço. Faça
  a migração manual:
  1. Na versão antiga, clique em **Exportar JSON**.
  2. Se o download for bloqueado, a tela **Sobre → Trazer o progresso do HTML antigo** mostra um comando
     de console, só de leitura, para copiar os dados da página antiga.
  3. Na versão nova, importe o arquivo ou cole o JSON em **Backup**.
  4. Confira a prévia e confirme.
- **Continuou usando a v1 depois de migrar:** se a v1 estiver no mesmo navegador e endereço, use
  **Sobre → Trazer progresso da versão anterior**. A ação também mostra uma prévia e faz backup antes.

## Stack

- **Next.js 16** (App Router) com `output: "export"`: site 100% estático, sem backend.
- **React 19** e **TypeScript 5.9** estrito.
- **Tailwind CSS 4**, com tokens em `@theme`. O tema é escuro, com cores próprias por roadmap.
- **CodeMirror 6** no editor das aulas; **Pyodide** e **sql.js** nos motores de Python e SQL.
- Ícones `lucide-react`. Fontes Manrope e JetBrains Mono via `next/font`, servidas pelo próprio site.
- Qualidade:
  - **Biome** para lint e formatação;
  - **Vitest** com Testing Library e jsdom para testes unitários e de integração;
  - **Playwright** (Chromium) para os testes e2e do export.
- O pós-build `scripts/relativize-export.mjs` torna todos os caminhos de `out/` relativos, para o site
  funcionar num subcaminho desconhecido ([ADR 0001](docs/adr/0001-export-estatico-relativo.md)).
- A primeira carga traz só um índice leve. O conteúdo de cada roadmap é baixado quando a pessoa o abre, e o
  texto da busca, quando ela digita: tamanhos e tempos medidos no
  [ADR 0013](docs/adr/0013-conteudo-por-area-sob-demanda.md). Aulas e motores também são baixados sob demanda
  ([ADR 0011](docs/adr/0011-aulas-sob-demanda-e-pratica.md)).

As versões exatas estão em `package.json`.

## Rodar localmente

Requisitos: Node.js `>= 20.9.0` e npm.

```bash
npm ci
npm run dev        # http://localhost:3210  (a porta 3000 não é usada de propósito)
```

| Script                                             | O que faz                                                                                                                                                                      |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run dev`                                      | servidor de desenvolvimento na porta 3210                                                                                                                                      |
| `npm run build`                                    | `next build` + relativização de `out/` (é este o build que vai para produção)                                                                                                  |
| `npm run preview`                                  | serve `out/` em `http://127.0.0.1:3211/preview/sub/`, simulando um subcaminho                                                                                                  |
| `npm run lint` / `npm run format`                  | Biome (checar / formatar)                                                                                                                                                      |
| `npm run typecheck`                                | `tsc --noEmit`                                                                                                                                                                 |
| `npm test` / `npm run test:watch`                  | Vitest                                                                                                                                                                         |
| `npm run verify:export`                            | confere que todo asset de `out/` resolve sob um subcaminho (rode depois do build)                                                                                              |
| `npm run verify:size`                              | mede em `out/` a primeira carga e o peso de cada roadmap; reprova acima do teto ou com texto de roadmap na primeira carga                                                      |
| `npm run verify:web -- <aulas>`                    | roda no Chromium os exercícios de HTML, CSS e JavaScript, com as provas de cada um                                                                                             |
| `npm run verify:lessons -- <aulas>`                | abre `out/` no Chromium e resolve os exercícios de código, web e terminal como uma pessoa faria                                                                                |
| `npm run lessons:index`                            | gera os índices das aulas                                                                                                                                                      |
| `npm run test:e2e`                                 | Playwright contra `out/` servido em `/x/y/` na porta 3211, incluindo o cenário de iframe sandbox                                                                               |
| `npm run readme:contagens`                         | refaz a tabela de contagens deste README a partir do conteúdo                                                                                                                  |
| `npm run ids:freeze`                               | grava os ids novos na lista que protege o progresso salvo                                                                                                                      |
| `npm run links:check`                              | manual, usa a rede: testa se os links do conteúdo respondem (alguns sites oficiais bloqueiam robôs com 403). Só uma parte: `node scripts/check-links.mjs src/content/areas/ia` |
| `npm run package:claude` / `npm run verify:claude` | gera e confere `dist-claude/`, o pacote de `out/` sem caminhos iniciados por `_` (RUNBOOK §3.4)                                                                                |
| `npm run check`                                    | cadeia completa: variáveis de ambiente, lint, typecheck, testes, verify:web, build, verify:size, verify:lessons, verify:export, package:claude, verify:claude e e2e            |

`npm run check` precisa passar antes de qualquer entrega. Ele se recusa a rodar com `AREA`, `TOPIC` e as outras
variáveis da escrita no ambiente, porque elas afrouxam os testes de conteúdo. O `preview` e o `test:e2e` usam a mesma porta
(3211); não rode os dois ao mesmo tempo. Na primeira vez, o e2e pode exigir
`npx playwright install chromium`.

### Rodar em container (localhost e rede local)

Requisitos: Docker com Compose. O build precisa de internet (o `next/font` baixa as fontes).

```bash
docker compose up -d --build   # sobe em http://localhost:8095
```

- Nesta máquina: `http://localhost:8095/`.
- Na rede local: `http://<IP-da-máquina>:8095/` (descubra o IP com `ip -4 -o addr show scope global`).
- Outra porta: `ROADMAP_PORT=9000 docker compose up -d`. Só nesta máquina: `ROADMAP_BIND=127.0.0.1 docker compose up -d`.
- Atualizar após mudar o código: `docker compose up -d --build`. Parar: `docker compose down`.

O progresso fica no navegador e é separado por endereço: `localhost` e o IP da rede têm progressos
diferentes. Para levar de um para o outro, use Exportar/Importar em Sobre.

Publicação (Vercel ou pasta `out/` estática), container, conferências pós-deploy e problemas conhecidos:
veja o [RUNBOOK](docs/RUNBOOK.md).

## Estrutura de pastas

```
src/
  app/              layout, página única, estilos globais (tokens), telas de erro, ícone
  domain/           tipos puros: ids, conteúdo, estado v2 e chaves de armazenamento
  content/          todo o conteúdo pt-BR (ver "Contribuir com conteúdo")
  application/      progresso (reducer, store, provider), busca, plano semanal, filtros, correção dos exercícios, rotas por #hash
  engines/          motores dos exercícios: Java, Python, SQL, web, C, terminal e bancada
  infrastructure/   storage seguro, persistência, migração v1→v2, importação/exportação, clipboard
  components/       interface: telas (views), layout, identidade das áreas (area), tópico, UI base e ilustrações SVG
  test/             setup do Vitest, testes de acessibilidade dos tokens e fixtures
scripts/            relativização do export, servidor estático de teste, pacote do Claude, verificadores e checagem de links
e2e/                testes Playwright e a página host com iframe sandbox
docs/adr/           decisões de arquitetura (ADRs)
docs/pipeline/      relatórios do pipeline de engenharia, mapa legado e fixtures da migração
```

A navegação usa uma rota só (`/`), com telas escolhidas por `#hash` simples: `#inicio` (escolha de roadmap),
`#<área>` (`#backend`), `#<área>-<tela>` (`#ciber-plano`), `#topico-<id>`, `#projeto-<id>`, `#termo-<id>` e
`#pergunta-<id>`. Os links antigos, como `#roadmap`, abrem Hardware. `next/link`, `next/navigation`,
`next/dynamic`, `next/image` e `next/script` são bloqueados pelo lint
([ADR 0006](docs/adr/0006-rota-unica-e-hash.md)).

## Contribuir com conteúdo

O conteúdo é código TypeScript tipado. Hardware fica direto em `src/content/`; os outros roadmaps, em
`src/content/areas/<área>/`:

| O quê                                                                                 | Hardware (`src/content/`)                 | Outros (`src/content/areas/<área>/`) |
| ------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------ |
| Nome, abas e textos das telas                                                         | `areas/hardware/area.ts`                  | `area.ts`                            |
| Lista fechada de tópicos: id, fase, trilha, prioridade, horas, ordem e pré-requisitos | `blueprint.ts`                            | `blueprint.ts`                       |
| Corpo dos tópicos (`defineTopic`)                                                     | `topics/fase-00.ts` … `fase-10.ts`        | `topics/<prefixo>fase-NN.ts`         |
| Projetos (`defineProject`)                                                            | `projectBlueprint.ts` + `projects.ts`     | `blueprint.ts` + `projects.ts`       |
| Perguntas de entrevista                                                               | `interview.ts`                            | `questions.ts` + `categories.ts`     |
| Glossário, cargos e checklist                                                         | `glossary.ts`, `roles.ts`, `checklist.ts` | os mesmos nomes                      |
| Cursos e certificações                                                                | ainda não tem                             | `courses.ts`                         |
| Aulas (`<id do tópico>.ts` e as provas, `.proofs.ts`)                                 | `lessons/hardware/<fase>/`                | `../../lessons/<área>/<fase>/`       |
| Fases e trilhas                                                                       | `phases.ts`, `tracks.ts`                  | `phases.ts`, `tracks.ts`             |
| Domínios permitidos nos links                                                         | `linkPolicy.ts`                           | `domains.ts`                         |
| Testes de integridade e regras editoriais                                             | `content.test.ts`                         | `../areas.test.ts`                   |

Na IA, parte do conteúdo fica em arquivos `*-ampliacao.ts` e em `projects-modelos.ts`. Formato, tamanhos e
regras de texto: [guia de conteúdo](docs/pipeline/09-guia-conteudo-areas.md). Para criar um roadmap novo, siga o
[guia de área nova](docs/pipeline/20-guia-area-nova.md): as 20 vagas já existem no código
([ADR 0014](docs/adr/0014-area-em-vaga-reservada.md)).

Para escrever uma aula: [guia de aulas](docs/pipeline/15-guia-aulas.md), que traz o portão, e os manuais dos
motores em [`docs/motores/`](docs/motores/).

Regras:

- **Aulas:** todo exercício executável é provado nos testes. A solução passa, o ponto de partida falha, respostas
  certas diferentes são aceitas e erros reais são recusados.
- **Links ([ADR 0007](docs/adr/0007-politica-de-conteudo-e-links.md)):** só `https` e só domínios de
  `linkPolicy.ts` ou do `domains.ts` da área: documentação oficial, fabricantes, organismos de norma e
  governo, instituições educacionais abertas. Incluir um domínio novo exige um comentário de uma linha
  justificando. Nada de blogs, Medium, vídeos de terceiros, lojas ou encurtadores.
- **Cursos:** o link é a página oficial de quem oferece. O domínio entra em `COURSE_DOMAINS`, no `courses.ts`
  da área, e não vale para os tópicos. Sem valor nem nota de avaliação, e sempre com a ressalva (`caveat`).
- **Texto:** português do Brasil e tecnicamente preciso. Não pode ter:
  - preços, estatísticas sem fonte, salários ou promessas de emprego;
  - depoimentos;
  - rótulos datados como "Edição 2026";
  - versões de software fixas no texto (use "versão estável vigente").

  Código inline vai entre crases.
- **Ids estáveis ([ADR 0004](docs/adr/0004-ids-estaveis-e-estado-v2.md)):** o progresso é guardado por
  id, não por posição.
  - Id novo começa com o prefixo da área (`be-`, `lx-`…; todos em `src/domain/areas.ts`). Hardware não tem prefixo.
  - **Nunca renomeie nem reutilize** o id de um tópico, subtópico, projeto, entregável, pergunta, termo,
    item de checklist ou exercício publicado.
  - Subtópico novo recebe `<id-do-tópico>--<slug>` e mantém esse id mesmo se for movido para outro
    tópico.
  - Pode reordenar e reescrever o texto à vontade, desde que o sentido do item continue o mesmo.
  - Um id removido não apaga o progresso de ninguém: o estado salvo guarda o id desconhecido à parte
    (`orphaned`) e o devolve ao lugar se ele voltar a existir. Mesmo assim, evite remover.
  - Ao criar tópico, projeto, pergunta, item de checklist ou exercício, rode `npm run ids:freeze`. A lista em
    `src/content/areas/<área>/saved-ids.json` só cresce, e um teste falha se um id gravado sumir.
- **Mapa legado:** os 23 tópicos, 120 subtópicos e 7 itens de checklist da v1 estão em
  `docs/pipeline/migracao/legacy-map.json`, espelhado em `src/infrastructure/migration/legacyMap.ts` e
  no campo `legacyRef` dos subtópicos herdados.
  - Não altere esses ids nem os `legacyRef`. Os testes falham se houver divergência:
    `src/content/content.test.ts` compara conteúdo × JSON, e
    `src/infrastructure/migration/migrateV1.test.ts` compara `.ts` × JSON.
  - Para conferir o contrato isoladamente, rode `node docs/pipeline/migracao/verify-legacy-map.mjs`.
- **Mudar o blueprint** (horas, fase, pré-requisitos, novo tópico) é decisão de arquitetura. O grafo
  de pré-requisitos precisa continuar acíclico, e o pré-requisito precisa estar na mesma fase ou numa
  anterior. O total de tópicos e horas de cada roadmap é fixado nos testes.
- Durante a escrita, valide só o que já existe com `CONTENT_PARTIAL=1 npm test` (Hardware) ou
  `AREA=ia AREA_PARTIAL=1 npx vitest run src/content/areas` (outros). Antes de entregar, rode
  `npm run check` sem essas variáveis e, se mexeu em links, `npm run links:check`.

## Documentação

- [`docs/RUNBOOK.md`](docs/RUNBOOK.md): operação, publicação e problemas conhecidos.
- [`docs/adr/`](docs/adr/): decisões de arquitetura (export relativo, TypeScript e Biome, Tailwind, ids
  estáveis, validação da importação, rota única, política de conteúdo, migração v1→v2, recuperação do
  armazenamento, múltiplos roadmaps, aulas sob demanda, trilha interativa, conteúdo por área e vagas
  reservadas).
- [`docs/motores/`](docs/motores/): o que cada motor de exercício aceita e simula.
- [`docs/pipeline/`](docs/pipeline/): relatórios do pipeline de engenharia que construiu esta versão
  (consulta, arquitetura, migração, execução, auditoria e fechamento), a ampliação para cinco roadmaps
  (documentos 09 a 13, com os relatórios em `auditoria/`) e as aulas (14 a 17).
- [`CHANGELOG.md`](CHANGELOG.md): o que mudou em cada versão.

## Licença

[GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0). Você pode usar, estudar, modificar e distribuir o
projeto. Quem distribuir uma versão modificada, ou deixar outras pessoas usarem essa versão pela internet, precisa
oferecer a elas o código-fonte, sob a mesma licença.

Quer ajudar? Veja [como contribuir](CONTRIBUTING.md) e o nosso [Código de Conduta](CODE_OF_CONDUCT.md).
