# Auditoria: skills cirúrgicas, economia, pensamento e conteúdo (IA-C)

## 1. Escopo auditado
Li por inteiro, sem editar nada no projeto:
- `S` = `src/content/areas/ia/topics/ia-fase-03-skills.ts`
- `P1` = `src/content/areas/ia/topics/ia-fase-01-pensamento.ts`
- `C2` = `src/content/areas/ia/topics/ia-fase-02-conteudo.ts`
- `PJ` = `src/content/areas/ia/projects-ampliacao.ts`

Também li o guia 09, a seção IA-C do 11 e os cinco tópicos antigos de comparação. A documentação foi aberta hoje. O Claude Code local é o 2.1.358.

**Base de cada achado:**
- **F** = confirmado na fonte.
- **E** = executado por mim, sem chamada paga. O roteiro rodou contra um `claude` falso; `claude plugin validate` rodou em pastas de rascunho.
- **J** = juízo de leitura.

## 2. Achados

| # | Sev. | Onde | Problema (trecho) | Evidência | Correção pronta |
|---|---|---|---|---|---|
| 1 | 🔴 | S:267-271, 274, 278 | O teste de gatilho manda rodar `claude -p "FRASE" --output-format stream-json --verbose` sem modo de permissão, sem cópia e sem teto. Cada frase executa a **tarefa inteira no projeto real**, só para saber se a skill entrou. São 36 execuções por versão, até 4 versões, mais 48 de validação: até 192. | F: o `allowed-tools` da skill vale em `-p` mesmo em pasta nunca confiada ([skills](https://code.claude.com/docs/en/skills)). O próprio guia manda parar cedo para reduzir tempo e custo ([optimizing-descriptions](https://agentskills.io/skill-creation/optimizing-descriptions)). Conta: J. | Trocar o comando por `claude -p "FRASE" --output-format stream-json --verbose --permission-mode dontAsk --max-turns 3`. Acrescentar: "Rode numa cópia descartável do projeto, nunca nele. Aqui só interessa se a skill foi chamada: o limite de voltas corta a tarefa, e terminar em `error_max_turns` é esperado. Se ela costuma entrar depois de explorar arquivos, aumente o limite. Uma versão que já falha na primeira passada não precisa das outras duas." |
| 2 | 🔴 | S:605-610 com 627 e 482 | O roteiro calcula mediana e faixa **misturando todos os casos** de cada braço. Depois a regra manda escrever "sem diferença demonstrada" quando as faixas se sobrepõem. Casos de tamanhos diferentes quase sempre se sobrepõem, então skill boa é reprovada. | E: simulei 3 casos com 30% de economia em todos. Saída: `com` de 0,7 a 21,42; `sem` de 0,98 a 30,6. Por caso, as faixas nem se tocam. PJ:40 pede "por caso": contradição. | Usar o roteiro da seção 3, que imprime por caso. Em S:627: "Compare dentro de cada caso. Se as faixas do mesmo caso se sobrepõem, escreva 'sem diferença demonstrada' naquele caso. Nunca junte casos diferentes numa faixa só." |
| 3 | 🟡 | S:580-603 contra 494 e 634 | O desafio exige "duas transcrições comentadas", mas o roteiro joga fora os eventos, grava só o texto final e usa `--no-session-persistence`. A entrega é impossível como descrita. O tópico anterior (S:400) também pede transcrições. | F: a ajuda da CLI diz "Don't save sessions to disk". E: a pasta de saída só tem `.md` e `medidas.json`. | Gravar `r.stdout` em `.jsonl` por rodada (seção 3). Em S:494, acrescentar: "O roteiro guarda cada uma em `.jsonl`." |
| 4 | 🟡 | S:585-586, 603 | Uma rodada com erro aborta tudo, e `medidas.json` só é gravado no fim. Limite de uso na rodada 17 perde as 16 já pagas. Também contradiz S:486, que manda anotar `is_error`. Não há teto de voltas nem tempo. | E: falha simulada na 17ª deixou 16 textos e nenhuma medida. F: `--max-turns` não tem limite por padrão ([CLI](https://code.claude.com/docs/en/cli-reference)). | Seção 3: grava a cada rodada, registra o erro e usa `--max-turns`. Citar `--max-budget-usd` como teto opcional. |
| 5 | 🟡 | S:569, 619; PJ:12, 21, 60 | `LIBERADAS` é feita sob medida para a skill. Com `dontAsk`, o braço sem skill é negado quando tenta outro caminho (por exemplo, escrever um script), e isso **infla** o ganho. E, na `ia-p09`, a skill tem script, mas cada cópia fica num caminho temporário diferente, então regra com caminho fixo não casa. | F: `dontAsk` nega o que pediria licença ([modos](https://code.claude.com/docs/en/permission-modes)); as negações saem em `permission_denials` ([SDK](https://code.claude.com/docs/en/agent-sdk/typescript)); `${CLAUDE_SKILL_DIR}` funciona no corpo e em `allowed-tools` ([skills](https://code.claude.com/docs/en/skills)). Viés: J. | S:619: "Adapte SKILL e LIBERADAS com o que uma pessoa liberaria para a tarefa **sem** a skill. Rodada com negação é suspeita: leia a transcrição antes de contar." Em S:352 e PJ:20: "No Claude Code, chame o script por `${CLAUDE_SKILL_DIR}/scripts/nome.py` e repita o caminho em `allowed-tools`: `Bash(python3 "${CLAUDE_SKILL_DIR}/scripts/nome.py" *)`." No `.ts`, dentro de crase, escapar `\${`. |
| 6 | 🟡 | S:148, 36 | "Remova uma linha por vez e refaça a tarefa: se nada piorar, a linha fica fora." Até 40 execuções de **uma** rodada cada. Contradiz S:482 e S:652 (uma rodada não prova nada) e apaga a armadilha rara que aquele pedido não exercita. | J, por contradição interna. O guia manda testar só quando há dúvida ([best-practices](https://agentskills.io/skill-creation/best-practices)). | "Corte primeiro, sem rodar nada, o que não tem erro de origem. Depois teste por bloco: tire metade do corpo e rode três vezes o caso que motivou cada linha cortada. Piorou, devolva a metade e divida de novo. Nunca julgue uma armadilha com um pedido que não passa por ela." |
| 7 | 🟡 | S:49, 148, 698, 757; PJ:32 | `claude plugin validate` é vendido como quem "acha cabeçalho com erro" e serve "para barrar cabeçalho inválido". Ele só reprova YAML quebrado. | E (2.1.358): passaram, **mesmo com `--strict`**, `allowed_tools` e `disable_model_invocation` com sublinhado, nome com maiúscula, nome diferente da pasta e descrição acima de 1.024. Sem `description` dá aviso e saída 0; só `--strict` reprova. F: campo desconhecido é ignorado sem erro ([skills](https://code.claude.com/docs/en/skills)). | S:49: "`claude plugin validate --strict .claude/skills`, que acha YAML quebrado e descrição ausente". Acrescentar: "Ele não acusa campo com nome errado: `disable_model_invocation` passa calado, e a skill continua acionando sozinha. Confira os nomes na tabela oficial e teste a trava. Para skill que vai ao app ou à API, rode também `skills-ref validate`." |
| 8 | 🟡 | S:738-739, 673 | A auditoria só protege contra a pasta `.claude/skills/`. Se o pacote traz `CLAUDE.md`, `AGENTS.md` ou uma `.claude/` própria, o Claude Code pode **carregá-los como instrução** ao ler um arquivo ali. E o "só leitura" é apenas pedido em texto, contra a regra do próprio bloco (S:44, 165). | F: arquivos de subpasta entram quando o Claude lê algo ali ([memory](https://code.claude.com/docs/en/memory)); skills aninhadas também ([skills](https://code.claude.com/docs/en/skills)). `--safe-mode` desliga `CLAUDE.md`, skills, hooks e MCP ([debug](https://code.claude.com/docs/en/debug-your-config)). | S:738: "Antes, no terminal, liste arquivos ocultos e procure `CLAUDE.md`, `AGENTS.md` e `.claude/` no pacote: renomeie-os, porque podem entrar como instrução. Abra a sessão na pasta de cima com `claude --safe-mode --tools \"Read,Grep,Glob\"`: sem terminal nem edição, o 'só leitura' deixa de depender do modelo." |
| 9 | 🟡 | S:669 | "Há uma terceira" superfície, e o texto para no comando embutido. Falta a quarta, `hooks` no cabeçalho: rodam comando depois que a skill é chamada e ficam até o fim da conversa. `disableSkillShellExecution` não cobre isso. Falta dizer que basta **clonar** o repositório. | F: [hooks em skills](https://code.claude.com/docs/en/hooks#hooks-in-skills-and-agents); em `-p`, hooks e `allowed-tools` de skill do projeto valem sem diálogo de confiança ([permissions](https://code.claude.com/docs/en/permissions#what-runs-before-you-trust-a-folder)). | Acrescentar: "A quarta é `hooks` no cabeçalho: comandos que passam a rodar depois que a skill é chamada e continuam até o fim da conversa; `disableAllHooks` desliga. Nada disso exige instalar: skill dentro de repositório clonado já vale, e `claude -p` não pergunta se você confia na pasta." |
| 10 | 🟡 | S:677, 783 | `disallowed-tools` aparece como trava equivalente a `deny` e sandbox. Ele só vale **até o fim daquela resposta**. Barrar `Edit` também não impede um script Python de gravar. | F: "for the rest of that turn" ([skills](https://code.claude.com/docs/en/skills#frontmatter-reference)); script que abre o arquivo escapa da regra ([permissions](https://code.claude.com/docs/en/permissions)). | Fim de S:783: "`disallowed-tools` vale só até o fim da resposta em que a skill entrou, e quem escreveu a skill pode tirá-lo. Regra `deny` vale na sessão inteira, mas um script ainda pode gravar. Para garantia, sandbox com escrita limitada." |
| 11 | 🟡 | S:820 | "Mudar o esforço no meio pode invalidar o cache": desatualizado para os modelos atuais e desencoraja uma economia. | F: em Fable 5.1+, Opus 5.5+, Sonnet 5.5+ e Haiku 5.5, com assinatura ou chave de API, o cache fica intacto por padrão ([prompt-caching](https://code.claude.com/docs/en/prompt-caching#changing-effort-level)). | "Nos modelos recentes o Claude Code troca o esforço sem perder o cache, então baixe no meio quando a parte difícil acabou; nos antigos ele pede confirmação, porque a conversa é relida do zero. Trocar de **modelo** no meio sempre perde o cache." |
| 12 | 🟡 | S:824 | Falta Fable, que a área já ensina em `ia-fase-02.ts:12`. Faltam também as duas alavancas oficiais que mais mudam a escolha: versão mais nova da mesma família e modelo mais forte com esforço menor. | F: "start with the newest Claude Opus model at its default effort"; na medição da Anthropic, Opus em `low` empatou com Sonnet no padrão por quase o mesmo gasto por tarefa resolvida ([cost](https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence#compare-models-on-cost-per-task)). | "Haiku para volume com saída fácil de conferir, Sonnet para trabalho bem definido, Opus como ponto de partida para agente e código, Fable quando o Opus com mais esforço ainda não basta. Antes de descer de família, teste a versão mais nova da mesma e o modelo mais forte com esforço menor: às vezes ele termina com menos voltas. Compare por tarefa concluída, somando repetições e o seu tempo de correção." |
| 13 | 🟡 | S:832 | "Pausa longa" sem número. O leitor vem de `ia-fase-04.ts:695`, que fala em 5 minutos, e aqui o caso comum é outro. Falta o conselho que economiza: compactar **antes** de sair. | F: conversa principal dura 1 hora na assinatura, dentro do plano, e 5 minutos com chave de API ou créditos extras. `/compact` sai mais caro com o cache vencido ([cache-lifetime](https://code.claude.com/docs/en/prompt-caching#cache-lifetime)). | "O cache da conversa dura cerca de 1 hora na assinatura e 5 minutos com chave de API ou créditos extras. Vai parar e continuar depois? Rode `/compact` antes de sair, com o cache quente; na volta ele relê tudo pelo preço cheio. Não vai continuar? `/clear`." |
| 14 | 🟡 | S:486, 589-593 | `usage` não conta tokens de subagente, mas `total_cost_usd` conta. Se uma rodada abrir um subagente, a tabela mostra poucos tokens e custo alto. | F: [cost-tracking](https://code.claude.com/docs/en/agent-sdk/cost-tracking), "the `usage` field undercounts". | S:486: trocar "em `usage`" por "em `modelUsage`, que inclui subagentes (o campo `usage` só conta a conversa principal)". Código na seção 3. |
| 15 | 🟡 | S:270, 471, 498; `ia-fase-03.ts:315` | O tópico antigo ensina "acrescente `--bare`"; aqui é "não use", e o roteiro não explica. Além disso, `--bare` **vai virar o padrão de `-p`**. Quando mudar, o conjunto guardado "para daqui a seis meses" dará zero acionamentos, e uma skill boa parecerá inútil. | F: "will become the default for `-p` in a future release" ([headless](https://code.claude.com/docs/en/headless#start-faster-with-bare-mode)). | Em S:619 ou 625: "Este roteiro depende de o `claude -p` carregar skills, então não use `--bare` aqui. A documentação avisa que esse modo será o padrão no futuro: se o braço com skill der zero acionamentos, confira isso antes de culpar a descrição." |
| 16 | 🟡 | S:273-275 | Cada falha é tratada como defeito da redação. Antes disso, a descrição pode nem ter chegado ao modelo: YAML quebrado (dois-pontos seguidos de espaço bastam), corte pelo orçamento ou campo `paths`. O leitor gastaria 4 versões à toa. | F: YAML inválido carrega a skill sem descrição; orçamento cheio remove descrições ([troubleshooting](https://code.claude.com/docs/en/skills#skill-not-triggering)). | Novo `<passo_0>`: "Antes de gastar execução, confirme que a descrição chega ao modelo: rode `claude plugin validate --strict` na pasta de skills, veja `/skill-doctor` e `/doctor` (custo da lista) e procure `paths` ou `disable-model-invocation` no cabeçalho. Só mexa no texto se isso estiver certo." |
| 17 | 🟡 | PJ:17; S:462, 836, 925 | A conta "casos x rodadas x braços" esquece o teste de gatilho (16 x 3 = 48) e o terceiro braço (versão cortada). O total real vai de 102 a 138 execuções. E o bloco nunca pergunta se **medir** se paga. Para quem quer gastar o mínimo, é a ideia que mais falta. | J (conta feita com PJ:13, 36, 40, 44). | PJ:17: "Conta completa: casos x rodadas x 3 braços (sem, com, cortada) + frases x 3. A linha de base já é o braço sem skill: não rode duas vezes." Novo subtópico: "Ponto de equilíbrio: some o gasto de criar e medir e divida pelo que a skill economiza por uso. Se ela só se paga em um ano, meça menos (três casos, uma rodada, ler as transcrições) ou não crie. Avaliação completa é para skill diária, de equipe ou de erro caro." |
| 18 | 🟡 | S:498, 657, 693 | Ensina que instrução antiga atrapalha modelo novo, mas não cita a ferramenta pronta para isso. | F: `/doctor prompt-audit [caminho]` procura instrução de modelo antigo, referência quebrada e contradição em `CLAUDE.md` e skills, e não altera nada sem pedido ([memory](https://code.claude.com/docs/en/memory#audit-your-instruction-files)). | Em S:498: "Ao trocar de modelo, comece por `/doctor prompt-audit .claude/skills/nome`: ele aponta ordem escrita para modelo antigo e contradição, e só edita se você pedir. Depois rode os casos." |
| 19 | ⚪ | S:478 | `claude -p "/context"`, sem as opções do braço, mostra a skill ligada sempre: o `off` do roteiro só existe no `--settings`. A lista também pode vir com só as 10 maiores. | F: [changelog](https://code.claude.com/docs/en/changelog), "each list keeps its 10 largest rows". O corte em `-p` eu não testei. | "confira cada braço com o mesmo `--settings` do roteiro e `claude -p \"/context all\"`". |
| 20 | ⚪ | S:16 | Faltam as palavras proibidas no nome. Uma skill `claude-notas` funciona no Claude Code e viola a regra de nomes do app e da API. | F: [best-practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices#skill-structure), "Cannot contain reserved words". | Após "igual ao nome da pasta": "e sem `claude` nem `anthropic`, reservados no app e na API". |

## 3. Roteiro corrigido (resolve 2, 3, 4 e 14; parte do 5)
Testei contra um `claude` falso: sem falha, com falha nas rodadas 3 e 17 e com saída vazia. Não tem crase nem `${`, então pode ser colado direto no `.ts`. Se a tarefa grava arquivo, some `Edit,Write` a `FERRAMENTAS`.

```python
import json, shutil, statistics as st, subprocess, tempfile, time
from pathlib import Path

SKILL, RODADAS, MODELO, ESFORCO, MAX_VOLTAS = "nota-de-versao", 3, "sonnet", "medium", "30"
FERRAMENTAS = "Read,Bash,Skill"
LIBERADAS = f"Read,Skill({SKILL}),Bash(git log *),Bash(git show *),Bash(git diff *)"
CONFIG = {"com": {}, "sem": {"skillOverrides": {SKILL: "off"}}}
CAMPOS = ("entrada_nova", "entrada_do_cache", "saida", "custo_estimado", "voltas", "segundos")
saidas = Path("saidas") / time.strftime("%Y%m%d-%H%M%S")
saidas.mkdir(parents=True)

def rodar(pedido, braco, base):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as pasta:
        copia = shutil.copytree("repo-teste", Path(pasta) / "repo")
        r = subprocess.run(
            ["claude", "-p", pedido, "--model", MODELO, "--effort", ESFORCO,
             "--tools", FERRAMENTAS, "--max-turns", MAX_VOLTAS,
             "--permission-mode", "dontAsk", "--allowedTools", LIBERADAS,
             "--settings", json.dumps(CONFIG[braco]), "--no-session-persistence",
             "--output-format", "stream-json", "--verbose"],
            cwd=copia, capture_output=True, text=True, stdin=subprocess.DEVNULL)
    Path(f"{base}.jsonl").write_text(r.stdout, encoding="utf-8")  # a transcrição da rodada
    eventos = [json.loads(linha) for linha in r.stdout.splitlines() if linha.startswith("{")]
    fim = [e for e in eventos if e.get("type") == "result"]
    if not fim or fim[-1]["is_error"]:
        motivo = (fim[-1].get("result") or fim[-1]["subtype"]) if fim else r.stderr[-300:]
        return {"erro": motivo or "sem resultado"}
    Path(f"{base}.md").write_text(fim[-1]["result"], encoding="utf-8")
    blocos = [b for e in eventos if e.get("type") == "assistant" for b in e["message"]["content"]]
    soma = lambda campo: sum(m[campo] for m in fim[-1]["modelUsage"].values())
    return {
        "erro": None, "negadas": len(fim[-1]["permission_denials"]),
        "acionou": any(b.get("name") == "Skill" and b["input"].get("skill") == SKILL for b in blocos),
        "voltas": fim[-1]["num_turns"], "segundos": fim[-1]["duration_ms"] / 1000,
        "entrada_nova": soma("inputTokens") + soma("cacheCreationInputTokens"),
        "entrada_do_cache": soma("cacheReadInputTokens"), "saida": soma("outputTokens"),
        "custo_estimado": fim[-1]["total_cost_usd"]}

medidas = []
for caso in sorted(Path("casos").glob("*.txt")):
    for n in range(RODADAS):
        for braco in (["com", "sem"] if n % 2 == 0 else ["sem", "com"]):
            m = rodar(caso.read_text(encoding="utf-8"), braco, saidas / f"{caso.stem}-{n + 1}-{braco}")
            medidas.append({"caso": caso.stem, "rodada": n + 1, "braco": braco, **m})
            (saidas / "medidas.json").write_text(json.dumps(medidas, indent=2), encoding="utf-8")

for caso in sorted({m["caso"] for m in medidas}):
    for braco in CONFIG:
        todas = [m for m in medidas if m["caso"] == caso and m["braco"] == braco]
        grupo = [m for m in todas if not m["erro"]]
        print(caso, braco, "válidas", len(grupo), "de", len(todas),
              "| acionou", sum(m["acionou"] for m in grupo), "| negadas", sum(m["negadas"] for m in grupo))
        for campo in CAMPOS if grupo else ():
            v = [m[campo] for m in grupo]
            print(f"  {campo}: mediana {round(st.median(v), 4)}, de {round(min(v), 4)} a {round(max(v), 4)}")
```


## 4. O que está bom
- **`P1` e `C2`:** sem achado; as afirmações sobre os 8 estudos do arXiv batem com os resumos, e os prompts obrigam a pessoa a pensar antes.
- **`S`, números conferidos e certos:**
  - Skills: 64, 1.024, 1.536, 1% da janela, 500 linhas, índice acima de 100 linhas, corte 60/40 e seis campos aceitos no app e na API.
  - Comportamento: precedência organização > pessoal > projeto; API sem rede e sem instalar pacote.
  - Medição da Anthropic: teste das 1.862 linhas e a tática `low` seguido de `high`.
- **Molde `nota-de-versao`:** 29 linhas, cabeçalho válido, e serve mesmo de exemplo.

## 5. Veredito
🔴 **Bloqueado até corrigir 1 e 2.** O 1 executa e gasta no projeto real sem freio. O 2 faz o leitor reprovar uma skill que funciona. Os itens 3, 4 e 14 saem na mesma troca de roteiro. Os demais são trocas de texto, e a base conceitual é sólida.

## 6. Não conferido
- **Execução real:** nada rodou com modelo. Não testei `claude -p "/context"` (nem se é gratuito), a contagem com `--max-turns 3`, `--tools` junto de `--allowedTools`, nem `${CLAUDE_SKILL_DIR}` em `dontAsk`. Peça a quem está rodando o roteiro que confirme esses quatro.
- **`--safe-mode` e `AGENTS.md`:** a documentação cita `CLAUDE.md`, não `AGENTS.md`. Por isso a correção 8 manda renomear antes.
- **Validador:** o resultado do item 7 é da 2.1.358 e pode mudar. Não rodei `skills-ref`.
- **Plugins:** não instalei `skill-creator` nem rodei `claude plugin eval`; só li a documentação e a ajuda.
- **Fontes lidas só em parte:** os estudos, só pelo resumo. Dos links em português testei 200 em quase todos, mas só procurei os termos-chave em `pt/skills`; as citações acima vêm das páginas em inglês.
- **Sem fonte no texto:** a frase de P1:285, de que a mesmice "acontece até entre modelos diferentes", não tem fonte entre os recursos do tópico. Não procurei uma.
- **Fora do escopo:** build, testes, Biome e checagem de links do projeto não foram rodados.

## Adendo do orquestrador: execução real do roteiro (25/12/2026)
Projeto de brinquedo com oito commits e duas tags, 1 caso, 1 rodada por braço, modelo `sonnet`, esforço `medium`.

- **Funciona de verdade:** a skill acionou no braço `com` e não no `sem`; medidas, `.md` e `.jsonl` foram gravados.
- **Defeito do roteiro da seção 3:** `--tools "Read,Bash,Skill"` tira a ferramenta de busca (`ToolSearch`). Sem ela, as ferramentas de todos os conectores da conta deixam de ser carregadas sob demanda e entram inteiras na janela. Nesta máquina foram 315 ferramentas de MCP: a entrada nova passou de cerca de 36 mil para 378 mil tokens por rodada, e o custo estimado, de 0,17 para 1,68.
- **Correção provada:** acrescentar `--strict-mcp-config` antes de `--tools`. A entrada nova caiu para cerca de 17 mil tokens e o custo estimado para 0,08, sem mudar o acionamento.
- **Dúvidas da seção 6 respondidas:** `claude -p "/context all" --settings '…'` respeita o `skillOverrides` de cada braço (a skill aparece no `com` e some no `sem`). `--max-turns 3` registra a chamada da skill e termina em `error_max_turns`; o pedido negativo ("explica o que é changelog") não acionou e terminou em `success`. `--tools` junto de `--allowedTools` funciona. `${CLAUDE_SKILL_DIR}` em `dontAsk` não foi testado.
- São números de uma máquina e uma rodada: provam o defeito, não servem de promessa de economia.
- **`${CLAUDE_SKILL_DIR}` em `dontAsk`, testado depois (Claude Code local, `sonnet`, uma skill de brinquedo com script):** a variável é substituída e a regra casa. Mas a skill que declara `allowed-tools` foi negada inteira até liberar `Skill(nome)` em `--allowedTools`; sem `allowed-tools`, a skill entrou e o script é que foi negado. Com `Skill(nome)` ou `Skill` liberada, zero negações e resposta certa. A regra está na [referência de ferramentas](https://code.claude.com/docs/en/tools-reference): a `Skill` pode pedir aprovação quando a skill define `allowed-tools`, `disallowed-tools` ou `hooks`, e `dontAsk` nega o que pediria aprovação. Uma rodada por combinação.
