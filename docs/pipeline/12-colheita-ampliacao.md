# 12 · Colheita da ampliação (Agente 7, dev-colheita)

Data: 2026-12-25 · Situação: rascunho · Entrega: cinco roadmaps, front-end com IA e cursos (docs 09 a 11, ADR 0010).
Destino: o mesmo livro de ocorrências da colheita anterior (`07-colheita.md`), que fica fora deste repositório. Não alterei código, conteúdo nem outros docs.

**Status: 🟢.** Total 13 avaliados · 12 novas · 0 incrementadas · 1 não registrado · Erros 0.
Os 12 candidatos recebidos viraram 13, porque o nº 3 tinha duas causas raiz.

Fontes:
- `auditoria/estado.md`, `auditoria/ia-skills.md` (com o adendo), `auditoria/ia-ampliacao.md`, `auditoria/frontend-fases-0-a-2.md` e `auditoria/frontend-fases-6-a-9.md`;
- código, testes e ADRs 0005, 0008 e 0010;
- registros de execução da sessão, documentação oficial e a issue do PyTorch, abertos hoje.

Antes de gravar, conferi cada evidência. Onde deu, refiz o teste no Chromium local ou fiz um controle negativo numa cópia fora do repositório. Nenhuma entrada traz caminho pessoal, token ou e-mail.

## Entradas novas (Ocorrências: 1)

| Chave | Status | Evidência conferida |
|---|---|---|
| `claude-cli-tools-sem-toolsearch-carrega-mcp` | ✅ | `auditoria/ia-skills.md:128-129` (36 mil → 378 mil tokens; 17 mil com `--strict-mcp-config`). A [documentação de MCP](https://code.claude.com/docs/en/mcp#configure-tool-search) descreve o efeito. Uma rodada por braço |
| `claude-cli-dontask-nega-skill-com-allowed-tools` | ✅ | `auditoria/ia-skills.md:132`, uma rodada por combinação. A causa **está** documentada, em duas páginas (ver Correções) |
| `quarentena-de-id-desconhecido-sem-volta` | ✅ | `auditoria/estado.md`, #1. `validateState.ts:108` (`restore`), `importState.test.ts:280,290,310,328`. Controle negativo: sem `restore()`, 2 testes falham |
| `importar-substitui-tudo-apaga-parte-nova` | ✅ | `auditoria/estado.md`, #8. `importLoss.ts:77`, `DataPanel.tsx:58`, `importLoss.test.ts:62`, `DataPanel.test.tsx:37` |
| `limite-de-leitura-menor-que-o-gravado` | ✅ | `auditoria/estado.md`, #3 (1.088.385 bytes). `safeJson.ts:9`, `persistence.test.ts:330,341`. Controle negativo: com 1 MB de volta, o teste falha com `v2-corrompida` |
| `teste-xss-script-innerhtml-nao-executa` | ✅ | `auditoria/frontend-fases-6-a-9.md`, #2. Refeito: `<script>` não mudou o título, `<img onerror>` mudou. Texto corrigido em `fe-fase-08.ts:464,467` |
| `react-autofocus-dialog-showmodal` | ✅ | Mesmo relatório, #3. Refeito com React 19.3.1: `autoFocus` em "Cancelar", foco em "Excluir". O app já fazia certo (`Dialog.tsx:132`); o erro estava em `frontend/questions.ts:392` |
| `torchrun-gloo-reinicio-trava-store-compartilhado` | ✅ | [Issue 201560](https://github.com/pytorch/pytorch/issues/201560), aberta hoje. Registro da sessão, PyTorch 2.16: retomaram 3, 1 e 0 de 8; com o contorno, 16 de 16. `ia-fase-13.ts:279,339` |
| `torchrun-omp-num-threads-so-com-varios-processos` | ✅ | `auditoria/ia-ampliacao.md`, #2. Condição `nproc_per_node > 1` lida em `run.py` da versão 2.16. `ia-fase-13.ts:339` |
| `file-url-sem-limite-de-rede-e-modulo-bloqueado` | ✅ | `auditoria/frontend-fases-0-a-2.md`, #1. Refeito em `file://`: carga quase imediata com a rede limitada e módulo bloqueado por CORS. `fe-fase-00.ts:32,618` |
| `botao-que-some-perde-o-foco` | ✅ | `RoadmapView.tsx:28`, `CoursesSection.tsx:140,152`, `views.test.tsx:60,459,468`. Refeito: o foco vai para o `body`. Controle negativo: sem o `focus()`, 2 testes falham |
| `variavel-de-teste-parcial-afrouxa-portao` | ✅ | `auditoria/estado.md`, #5. `check-env.mjs:4` sai com 1 para cada variável e 0 sem nenhuma; `areas.test.ts:92` falha com `AREA=ciberr` e com `AREA_PARTIAL=1` sozinha |

## Correções ao que foi pedido
- **`allowed-tools` em `dontAsk`:** o adendo diz que a documentação não descreve o caso. Descreve, em duas partes: a [tabela de ferramentas](https://code.claude.com/docs/en/tools-reference) diz que a `Skill` pode pedir aprovação para skill com `allowed-tools`, `disallowed-tools` ou `hooks`; a página de [modos](https://code.claude.com/docs/en/permission-modes) diz que `dontAsk` nega o que pediria aprovação.
- **Teste de mais de 1 MB:** a primeira versão tinha 991.129 bytes, mas não passou em falso. A asserção de tamanho já estava no teste e o reprovou. Causa do tamanho: a fixture tem 26 tópicos, e não os 70 pedidos no `slice`. A lição registrada é que essa asserção funcionou.
- **Reinício do `torchrun`:** são dois fatos. O padrão de não reiniciar é comportamento documentado e entrou como nota; a causa raiz da entrada é o travamento com `gloo`.
- **Erros graves da auditoria:** contei 17 🔴 nos onze relatórios gravados até o fim desta colheita, perto das "duas dezenas" do pedido.

## Incrementadas
Nenhuma. Comparei as causas com as 48 entradas que já existiam. Há parentesco, sem repetição, em dois casos, ligados por "Relacionada": `iframe-sandbox-opaco-fontes-cors` (origem opaca) e `set-e-pipe-mascara-falha` (portão verde sem conferir).

## Avaliados e não registrados

| Item | Motivo |
|---|---|
| Auditores que leem e executam acham erro grave que o teste de forma não pega | É método, não causa raiz, e já é regra do papel `dev-auditor`. A evidência é real: 17 🔴, por exemplo no front-end, que passava em 12 de 12 testes de área quando a auditoria achou o exercício em `file://`. As lições reaproveitáveis entraram em entradas próprias |

## Fica para a próxima colheita
`auditoria/ia-modelos-do-zero.md` foi gravado durante este trabalho. Os achados #1 (embedding compartilhado sem ajuste da inicialização) e #2 (defeitos que não mostram o sintoma com Adam) são candidatos, mas não conferi a evidência nem a correção.

## Índice e frontmatter
- 12 linhas novas no índice. São 60 chaves no índice e 60 entradas no corpo, sem repetição e com contadores iguais.
- Data de atualização do livro: 2026-12-25. Continua como rascunho. Nenhuma entrada antiga foi alterada.
