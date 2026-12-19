# Roadmap TI — Hardware, Sistemas Embarcados & IA

Roadmap de estudo interativo, em português do Brasil, para quem quer aprender **eletrônica, firmware,
sistemas embarcados, Embedded Linux e IA aplicada (Edge AI)**, do básico até a primeira vaga.
Foi feito para um grupo de amigos estudar junto. Cada pessoa acompanha o próprio progresso no navegador,
sem conta e sem servidor.

É um app Next.js exportado como site estático. Ele funciona na Vercel e também como página estática
servida em qualquer subcaminho, inclusive dentro de um iframe com sandbox.

## O que tem dentro

Contagens da revisão de conteúdo `2026-12` (`src/content/meta.ts`), tiradas do próprio `CONTENT`
(`src/content/index.ts`):

| Item                                                                                                          | Quantidade                          |
| ------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Fases (da FASE 0 "Preparação e base científica" à FASE 10 "Carreira e conquista da vaga")                     | 11                                  |
| Trilhas temáticas (fundamentos, computação, hardware, embarcados, sinais e controle, segurança, IA, carreira) | 8                                   |
| Tópicos                                                                                                       | 77                                  |
| Subtópicos marcáveis                                                                                          | 699                                 |
| Horas estimadas (total · só essenciais)                                                                       | 1.484 h · 904 h                     |
| Perguntas de autoavaliação, com resposta                                                                      | 226                                 |
| Projetos de portfólio, todos com caminho por simulador                                                        | 12 (45 entregáveis)                 |
| Perguntas de entrevista (11 categorias)                                                                       | 60                                  |
| Termos do glossário                                                                                           | 198                                 |
| Cargos descritos                                                                                              | 8                                   |
| Itens do checklist de currículo, LinkedIn, GitHub e candidatura                                               | 21                                  |
| Links de estudo (todos para fontes oficiais)                                                                  | 331 (270 URLs únicas, 124 domínios) |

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

O app tem oito telas, escolhidas pelo menu lateral (em telas estreitas, pela barra inferior e pelo botão "Mais"):
**Início, Roadmap, Trilhas, Projetos, Carreira & Entrevistas, Glossário, Plano de estudo e Sobre**.
A busca global no topo encontra tópicos, projetos, termos e perguntas, inclusive digitando sem acento.

- **Progresso:** marque os subtópicos e o status de cada tópico (a fazer, em andamento, concluído) e escreva
  anotações. Tudo fica salvo **só neste navegador, neste endereço**, no `localStorage`. Não há conta nem
  envio de dados. Aba anônima, outro navegador ou outro endereço começam do zero. Se o navegador bloquear
  o armazenamento, o app continua funcionando e avisa que o progresso vale só enquanto a página estiver
  aberta.
- **Plano de estudo:** escolha horas por semana, escopo (só essenciais, essenciais e diferenciais, ou
  tudo) e data de início. O plano monta as semanas respeitando os pré-requisitos e reserva tempo para
  revisão espaçada.
- **Exportar e importar:** o botão **Dados** (topo da tela) e a tela **Sobre** permitem:
  - **Baixar JSON**;
  - **Copiar JSON**, para quando o download é bloqueado, como dentro de um iframe;
  - **Importar** escolhendo um arquivo ou colando o texto. Você vê uma prévia antes de confirmar, e o
    progresso atual vai para um backup. O limite é de 1 MB.

  O JSON contém as suas anotações pessoais. Guarde-o e não compartilhe.
- **Backup e recomeço:** em **Sobre** ficam **Restaurar backup** (troca o progresso atual pelo backup) e
  **Zerar progresso** (faz backup antes de zerar).

### Vindo do HTML antigo (v1)

Quem usava a versão anterior (um único arquivo HTML) não perde nada:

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
- **Tailwind CSS 4**, com tokens em `@theme` e tema escuro único.
- Ícones `lucide-react`. Fontes Manrope e JetBrains Mono via `next/font`, servidas pelo próprio site.
- Qualidade:
  - **Biome** para lint e formatação;
  - **Vitest** com Testing Library e jsdom para testes unitários e de integração;
  - **Playwright** (Chromium) para os testes e2e do export.
- O pós-build `scripts/relativize-export.mjs` torna todos os caminhos de `out/` relativos, para o site
  funcionar num subcaminho desconhecido ([ADR 0001](docs/adr/0001-export-estatico-relativo.md)).

As versões exatas estão em `package.json`.

## Rodar localmente

Requisitos: Node.js `>= 20.9.0` e npm.

```bash
npm ci
npm run dev        # http://localhost:3210  (a porta 3000 não é usada de propósito)
```

| Script                            | O que faz                                                                                                   |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `npm run dev`                     | servidor de desenvolvimento na porta 3210                                                                   |
| `npm run build`                   | `next build` + relativização de `out/` (é este o build que vai para produção)                               |
| `npm run preview`                 | serve `out/` em `http://127.0.0.1:3211/preview/sub/`, simulando um subcaminho                               |
| `npm run lint` / `npm run format` | Biome (checar / formatar)                                                                                   |
| `npm run typecheck`               | `tsc --noEmit`                                                                                              |
| `npm test` / `npm run test:watch` | Vitest                                                                                                      |
| `npm run verify:export`           | confere que todo asset de `out/` resolve sob um subcaminho (rode depois do build)                           |
| `npm run test:e2e`                | Playwright contra `out/` servido em `/x/y/` na porta 3211, incluindo o cenário de iframe sandbox            |
| `npm run links:check`             | manual, usa a rede: testa se os links do conteúdo respondem (alguns sites oficiais bloqueiam robôs com 403) |
| `npm run check`                   | cadeia completa: lint, typecheck, testes, build, verify:export e e2e                                        |

`npm run check` precisa passar antes de qualquer entrega. O `preview` e o `test:e2e` usam a mesma porta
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
  components/       interface: telas (views), layout, tópico, UI base e a ilustração SVG do herói
  test/             setup do Vitest, testes de acessibilidade dos tokens e fixtures
scripts/            relativização do export, servidor estático de teste, verificador do export, checagem de links
e2e/                testes Playwright e a página host com iframe sandbox
docs/adr/           decisões de arquitetura (ADRs)
docs/pipeline/      relatórios do pipeline de engenharia, mapa legado e fixtures da migração
referencias/        HTML v1 original e imagens de inspiração visual
```

A navegação usa uma rota só (`/`), com telas escolhidas por `#hash` simples: `#roadmap`,
`#topico-<id>`, `#projeto-<id>`, `#termo-<id>`, `#pergunta-<id>`. `next/link`, `next/navigation`,
`next/dynamic`, `next/image` e `next/script` são bloqueados pelo lint
([ADR 0006](docs/adr/0006-rota-unica-e-hash.md)).

## Contribuir com conteúdo

O conteúdo é código TypeScript tipado em `src/content/`:

| Arquivo                                                   | Conteúdo                                                                                                   |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `blueprint.ts`                                            | lista fechada dos tópicos: id, fase, trilha, prioridade, horas, ordem, título, pré-requisitos e `legacyId` |
| `topics/fase-00.ts` … `topics/fase-10.ts`                 | o corpo de cada tópico (`defineTopic(id, { ... })`): resumo, subtópicos, recursos, desafio, autoavaliação  |
| `projectBlueprint.ts` + `projects.ts`                     | metadados e corpo dos projetos (`defineProject`)                                                           |
| `interview.ts`, `glossary.ts`, `roles.ts`, `checklist.ts` | perguntas, termos, cargos e checklist                                                                      |
| `phases.ts`, `tracks.ts`, `meta.ts`                       | fases, trilhas e a revisão do conteúdo                                                                     |
| `linkPolicy.ts`                                           | allowlist de domínios permitidos nos links                                                                 |
| `content.test.ts`                                         | testes de integridade e das regras editoriais                                                              |

Regras:

- **Links ([ADR 0007](docs/adr/0007-politica-de-conteudo-e-links.md)):** só `https` e só domínios de
  `linkPolicy.ts`: documentação oficial, fabricantes, organismos de norma e governo, instituições
  educacionais abertas. Incluir um domínio novo exige um comentário de uma linha justificando. Nada de
  blogs, Medium, vídeos de terceiros, lojas ou encurtadores.
- **Texto:** português do Brasil e tecnicamente preciso. Não pode ter:
  - preços, estatísticas sem fonte, salários ou promessas de emprego;
  - depoimentos;
  - rótulos datados como "Edição 2026";
  - versões de software fixas no texto (use "versão estável vigente").

  Código inline vai entre crases.
- **Ids estáveis ([ADR 0004](docs/adr/0004-ids-estaveis-e-estado-v2.md)):** o progresso é guardado por
  id, não por posição.
  - **Nunca renomeie nem reutilize** o id de um tópico, subtópico, projeto, entregável, pergunta, termo
    ou item de checklist publicado.
  - Subtópico novo recebe `<id-do-tópico>--<slug>` e mantém esse id mesmo se for movido para outro
    tópico.
  - Pode reordenar e reescrever o texto à vontade, desde que o sentido do item continue o mesmo.
  - Um id removido não apaga o progresso de ninguém: o estado salvo guarda o id desconhecido à parte
    (`orphaned`). Mesmo assim, evite remover.
- **Mapa legado:** os 23 tópicos, 120 subtópicos e 7 itens de checklist da v1 estão em
  `docs/pipeline/migracao/legacy-map.json`, espelhado em `src/infrastructure/migration/legacyMap.ts` e
  no campo `legacyRef` dos subtópicos herdados.
  - Não altere esses ids nem os `legacyRef`. Os testes falham se houver divergência:
    `src/content/content.test.ts` compara conteúdo × JSON, e
    `src/infrastructure/migration/migrateV1.test.ts` compara `.ts` × JSON.
  - Para conferir o contrato isoladamente, rode `node docs/pipeline/migracao/verify-legacy-map.mjs`.
- **Mudar o blueprint** (horas, fase, pré-requisitos, novo tópico) é decisão de arquitetura. O grafo
  de pré-requisitos precisa continuar acíclico, e o pré-requisito precisa estar na mesma fase ou numa
  anterior.
- Durante a escrita, `CONTENT_PARTIAL=1 npm test` valida só o que já existe. Antes de entregar, rode
  `npm run check` sem a variável e, se mexeu em links, `npm run links:check`.

## Documentação

- [`docs/RUNBOOK.md`](docs/RUNBOOK.md): operação, publicação e problemas conhecidos.
- [`docs/adr/`](docs/adr/): decisões de arquitetura (export relativo, TypeScript e Biome, Tailwind, ids
  estáveis, validação da importação, rota única, política de conteúdo, migração v1→v2 e recuperação do
  armazenamento).
- [`docs/pipeline/`](docs/pipeline/): relatórios do pipeline de engenharia que construiu esta versão
  (consulta, arquitetura, migração, execução, auditoria e fechamento).

## Licença

Ainda não definida (o pacote está marcado como `private` no `package.json`).
