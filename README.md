# Roadmap TI — Hardware, Back-end, Front-end, IA e Cibersegurança

Cinco roadmaps de estudo interativos, em português do Brasil, do zero ao avançado. Foram feitos para um
grupo de amigos estudar junto. Cada pessoa escolhe um ou mais roadmaps e acompanha o próprio progresso
no navegador, sem conta e sem servidor.

- **Hardware, Embarcados & Edge AI:** eletrônica, firmware, Embedded Linux e IA rodando no próprio
  dispositivo. Todo projeto tem um caminho por simulador, para quem ainda não tem placa.
- **Back-end Java & IA:** Java, Spring, dados, sistemas distribuídos e IA em produção do lado do servidor.
- **Front-end com IA:** pensamento crítico e criativo, design, HTML, CSS, TypeScript, React e telas feitas
  com IA e para produtos com IA.
- **IA na prática: Claude, RAG & GraphRAG**, em três camadas:
  - Usar: prompt, Claude, skills cirúrgicas e economia de tokens;
  - Construir: API, RAG, grafos, agentes, MCP e avaliação;
  - Modelos por dentro: treinar, comprimir e servir um modelo.
- **Cibersegurança: do zero ao nível de Estado:** defesa, hacking ético, red team e defesa nacional,
  sempre com escopo e autorização.

Cada roadmap tem abas, cores e ilustração próprias.

É um app Next.js exportado como site estático. Ele funciona na Vercel e também como página estática
servida em qualquer subcaminho, inclusive dentro de um iframe com sandbox.

## O que tem dentro

Contagens da revisão de conteúdo `2026-12` (`src/content/meta.ts`), tiradas do próprio `CONTENT`
(`src/content/index.ts`) em 25/12/2026:

| Item                            | Hardware | Back-end | Front-end |    IA | Ciber | Total |
| ------------------------------- | -------: | -------: | --------: | ----: | ----: | ----: |
| Fases                           |       11 |       10 |        10 |    14 |    11 |    56 |
| Trilhas                         |        8 |       10 |         9 |    12 |    10 |    49 |
| Tópicos                         |       77 |       60 |        54 |    87 |    68 |   346 |
| Subtópicos marcáveis            |      699 |      490 |       509 |   719 |   571 | 2.988 |
| Horas estimadas                 |    1.484 |    1.229 |       652 | 1.166 | 1.215 | 5.746 |
| Horas só dos tópicos essenciais |      904 |    1.005 |       532 |   714 |   687 | 3.842 |
| Projetos de portfólio           |       12 |        8 |         8 |    11 |    10 |    49 |
| Perguntas de entrevista         |       60 |       40 |        42 |    56 |    44 |   242 |
| Termos do glossário             |      198 |       95 |        95 |   146 |   105 |   639 |
| Cursos e certificações          |        0 |       14 |        21 |    35 |    26 |    96 |
| Cargos descritos                |        8 |        7 |         8 |     8 |     8 |    39 |
| Itens do checklist de carreira  |       21 |       20 |        20 |    19 |    19 |    99 |

Cada tópico traz:

- resumo e "por que importa";
- subtópicos marcáveis;
- ferramentas e recursos gratuitos primeiro;
- como usar IA para estudar o tema, com um prompt pronto para copiar;
- um mini-desafio verificável;
- critérios de "dominei" e perguntas de autoavaliação;
- pré-requisitos.

As horas são estimativas didáticas para planejar o estudo. Não são medições.

## Como usar

O site abre na **escolha de roadmap**. Cada roadmap tem sete telas: início, roadmap, trilhas, projetos,
carreira, glossário e plano de estudo. O nome das abas muda com o tema: o roadmap do Back-end é o "Pipeline
de estudo", e o do Front-end, o "Storyboard". Em telas estreitas, a navegação fica na barra inferior e no
botão "Mais". A tela **Sobre** e o botão **Dados** valem para o site inteiro. A busca no topo procura em
todos os roadmaps, com o atual primeiro, inclusive digitando sem acento.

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
- **Exportar e importar:** o botão **Dados** (topo da tela) e a tela **Sobre** permitem:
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
  3. Na versão nova, importe o arquivo ou cole o JSON em **Dados**.
  4. Confira a prévia e confirme.
- **Continuou usando a v1 depois de migrar:** se a v1 estiver no mesmo navegador e endereço, use
  **Sobre → Trazer progresso da versão anterior**. A ação também mostra uma prévia e faz backup antes.

## Stack

- **Next.js 16** (App Router) com `output: "export"`: site 100% estático, sem backend.
- **React 19** e **TypeScript 5.9** estrito.
- **Tailwind CSS 4**, com tokens em `@theme`. O tema é escuro, com cores próprias por roadmap.
- Ícones `lucide-react`. Fontes Manrope e JetBrains Mono via `next/font`, servidas pelo próprio site.
- Qualidade:
  - **Biome** para lint e formatação;
  - **Vitest** com Testing Library e jsdom para testes unitários e de integração;
  - **Playwright** (Chromium) para os testes e2e do export.
- O pós-build `scripts/relativize-export.mjs` torna todos os caminhos de `out/` relativos, para o site
  funcionar num subcaminho desconhecido ([ADR 0001](docs/adr/0001-export-estatico-relativo.md)).
- O conteúdo dos cinco roadmaps vai num arquivo só. Em rede lenta, a primeira abertura demora: tempos
  medidos e melhoria sugerida no [ADR 0010](docs/adr/0010-multiplas-areas.md).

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
| `npm run test:e2e`                                 | Playwright contra `out/` servido em `/x/y/` na porta 3211, incluindo o cenário de iframe sandbox                                                                               |
| `npm run ids:freeze`                               | grava os ids novos na lista que protege o progresso salvo                                                                                                                      |
| `npm run links:check`                              | manual, usa a rede: testa se os links do conteúdo respondem (alguns sites oficiais bloqueiam robôs com 403). Só uma parte: `node scripts/check-links.mjs src/content/areas/ia` |
| `npm run package:claude` / `npm run verify:claude` | gera e confere `dist-claude/`, o pacote de `out/` sem caminhos iniciados por `_` (RUNBOOK §3.4)                                                                                |
| `npm run check`                                    | cadeia completa: variáveis de ambiente, lint, typecheck, testes, build, verify:export, package:claude, verify:claude e e2e                                                     |

`npm run check` precisa passar antes de qualquer entrega. Ele se recusa a rodar com `AREA`, `AREA_PARTIAL` ou
`CONTENT_PARTIAL` no ambiente, porque essas variáveis afrouxam os testes de conteúdo. O `preview` e o `test:e2e` usam a mesma porta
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
  application/      progresso (reducer, store, provider), busca, plano semanal, filtros, rotas por #hash
  infrastructure/   storage seguro, persistência, migração v1→v2, importação/exportação, clipboard
  components/       interface: telas (views), layout, identidade das áreas (area), tópico, UI base e ilustrações SVG
  test/             setup do Vitest, testes de acessibilidade dos tokens e fixtures
scripts/            relativização do export, servidor estático de teste, pacote do Claude, verificadores e checagem de links
e2e/                testes Playwright e a página host com iframe sandbox
docs/adr/           decisões de arquitetura (ADRs)
docs/pipeline/      relatórios do pipeline de engenharia, mapa legado e fixtures da migração
referencias/        HTML v1 original e imagens de inspiração visual
```

A navegação usa uma rota só (`/`), com telas escolhidas por `#hash` simples: `#inicio` (escolha de roadmap),
`#<área>` (`#backend`), `#<área>-<tela>` (`#ciber-plano`), `#topico-<id>`, `#projeto-<id>`, `#termo-<id>` e
`#pergunta-<id>`. Os links antigos, como `#roadmap`, abrem Hardware. `next/link`, `next/navigation`,
`next/dynamic`, `next/image` e `next/script` são bloqueados pelo lint
([ADR 0006](docs/adr/0006-rota-unica-e-hash.md)).

## Contribuir com conteúdo

O conteúdo é código TypeScript tipado. Hardware fica direto em `src/content/`; os outros roadmaps, em
`src/content/areas/<área>/` (`backend`, `frontend`, `ia`, `ciber`):

| O quê                                                                                 | Hardware (`src/content/`)                 | Outros (`src/content/areas/<área>/`) |
| ------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------ |
| Nome, abas e textos das telas                                                         | `areas/hardware/area.ts`                  | `area.ts`                            |
| Lista fechada de tópicos: id, fase, trilha, prioridade, horas, ordem e pré-requisitos | `blueprint.ts`                            | `blueprint.ts`                       |
| Corpo dos tópicos (`defineTopic`)                                                     | `topics/fase-00.ts` … `fase-10.ts`        | `topics/<prefixo>fase-NN.ts`         |
| Projetos (`defineProject`)                                                            | `projectBlueprint.ts` + `projects.ts`     | `blueprint.ts` + `projects.ts`       |
| Perguntas de entrevista                                                               | `interview.ts`                            | `questions.ts` + `categories.ts`     |
| Glossário, cargos e checklist                                                         | `glossary.ts`, `roles.ts`, `checklist.ts` | os mesmos nomes                      |
| Cursos e certificações                                                                | ainda não tem                             | `courses.ts`                         |
| Fases e trilhas                                                                       | `phases.ts`, `tracks.ts`                  | `phases.ts`, `tracks.ts`             |
| Domínios permitidos nos links                                                         | `linkPolicy.ts`                           | `domains.ts`                         |
| Testes de integridade e regras editoriais                                             | `content.test.ts`                         | `../areas.test.ts`                   |

Na IA, parte do conteúdo fica em arquivos `*-ampliacao.ts` e em `projects-modelos.ts`. Formato, tamanhos e
regras de texto: [guia de conteúdo](docs/pipeline/09-guia-conteudo-areas.md). Para criar um roadmap novo, siga a
lista do [ADR 0010](docs/adr/0010-multiplas-areas.md).

Regras:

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
  - Id novo começa com o prefixo da área: `be-`, `fe-`, `ia-` ou `cs-`. Hardware não tem prefixo.
  - **Nunca renomeie nem reutilize** o id de um tópico, subtópico, projeto, entregável, pergunta, termo
    ou item de checklist publicado.
  - Subtópico novo recebe `<id-do-tópico>--<slug>` e mantém esse id mesmo se for movido para outro
    tópico.
  - Pode reordenar e reescrever o texto à vontade, desde que o sentido do item continue o mesmo.
  - Um id removido não apaga o progresso de ninguém: o estado salvo guarda o id desconhecido à parte
    (`orphaned`) e o devolve ao lugar se ele voltar a existir. Mesmo assim, evite remover.
  - Ao criar tópico, projeto, pergunta ou item de checklist, rode `npm run ids:freeze`. A lista em
    `src/content/saved-ids.json` só cresce, e um teste falha se um id gravado sumir.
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
  armazenamento e múltiplos roadmaps).
- [`docs/pipeline/`](docs/pipeline/): relatórios do pipeline de engenharia que construiu esta versão
  (consulta, arquitetura, migração, execução, auditoria e fechamento) e a ampliação para cinco roadmaps
  (documentos 09 a 13, com os relatórios em `auditoria/`).
- [`CHANGELOG.md`](CHANGELOG.md): o que mudou em cada versão.
