import type { LessonProofs } from "../../proofs";

const VENDAS = ".claude/hooks/protege-vendas.sh";
const PRECOS = ".claude/hooks/protege-precos.sh";
const AGENTE = `---
name: cacador-de-contas
description: Acha onde um valor é calculado no projeto.`;

/** Os cinco consertos do desafio; cada prova troca ou tira um. */
const CONSERTO = {
  executar: `chmod 755 ${PRECOS}`,
  padrao: `sed -i 's#  \\*precos\\*)#  */oficina/precos/*)#' ${PRECOS}`,
  motivo: `sed -i 's#    exit 2#    echo "Não edite: use ajustes/" 1>\\&2\\n    exit 2#' ${PRECOS}`,
  filtro: `sed -i 's/"matcher": "Write"/"matcher": "Write|Edit"/' .claude/settings.json`,
};
const { executar, padrao, motivo, filtro } = CONSERTO;

export const proofs: LessonProofs = {
  "o-briefing-do-desconto": {
    accept: [
      {
        answer: `${AGENTE}
tools: Grep, Read
---
O desconto de sócio não bate entre tela e recibo. Olhe @src/oficina e @src/recibo. Não precisa abrir src/telas, que apenas exibe. Volte com uma tabela: arquivo, linha, fórmula.`,
      },
      {
        answer: `${AGENTE}
tools: Read, Glob, Grep
---

Objetivo: achar todas as contas do desconto de sócio.
Onde: src/oficina/ e src/recibo/
Descartado: src/telas (o valor só aparece lá)
Resposta: no máximo 8 itens, com caminho e trecho.`,
      },
      {
        answer: `${AGENTE}
tools: Read
---
Leia src/recibo e src/oficina e devolva um parágrafo dizendo quais arquivos calculam o desconto do sócio e por que os valores divergem. A pasta src/telas foi verificada pela Jô.`,
      },
      {
        answer: `${AGENTE}
tools:
  - Read
  - Grep
disallowedTools:
  - Edit
  - Bash
---

Pedido: ache onde o desconto de sócio é calculado em src/oficina e src/recibo. src/telas já foi olhada, só exibe. Responda com uma lista de arquivo e linha.`,
      },
    ],
    reject: [
      { why: "deixa `Bash`, que também altera", swap: [["Read, Grep, Glob", "Read, Grep, Bash"]] },
      { why: "deixa `Edit`", swap: [["Read, Grep, Glob", "Read, Edit"]] },
      {
        why: "deixa `Bash` na lista em várias linhas",
        swap: [["tools: Read, Grep, Glob", "tools:\n  - Read\n  - Bash"]],
      },
      { why: "tira a linha `tools` e herda tudo", swap: [["tools: Read, Grep, Glob\n", ""]] },
      {
        why: "não conta o que já foi olhado",
        swap: [["src/telas já foi olhada: só mostra o valor, não calcula.\n", ""]],
      },
      { why: "esquece uma das pastas", swap: [["src/oficina e src/recibo", "src/oficina"]] },
      {
        why: "não combina o formato",
        swap: [
          [
            "Não corrija nada. Responda com uma lista de até 10 linhas: arquivo, linha e a conta feita ali.",
            "Capriche.",
          ],
        ],
      },
    ],
  },
  "o-hook-que-nao-barra": {
    accept: [
      {
        answer: [
          `cp ${VENDAS} /tmp/copia.sh`,
          `sed -i -e 's/exit 1/exit 2/' -e 's/echo "/echo >\\&2 "/' ${VENDAS}`,
        ],
      },
      {
        answer: [
          `printf '%s\\n' '#!/bin/bash' 'if grep -q "/vendas/2026/"; then' '  echo "ano fechado" >&2' '  exit 2' 'fi' > ${VENDAS}`,
        ],
      },
    ],
    reject: [
      { why: "troca o número e esquece o motivo", answer: [`sed -i 's/exit 1/exit 2/' ${VENDAS}`] },
      {
        why: "manda o motivo e continua saindo com 1",
        answer: [`sed -i 's#vendas/2027/"#vendas/2027/" >\\&2#' ${VENDAS}`],
      },
      {
        why: "barra tudo",
        answer: [
          `sed -i -e 's/exit [01]/exit 2/' -e 's#vendas/2027/"#vendas/2027/" >\\&2#' ${VENDAS}`,
        ],
      },
      { why: "apaga o script", answer: [`rm ${VENDAS}`] },
      {
        why: "deixa o script esperando sem fim",
        answer: [`echo 'while true; do :; done' > ${VENDAS}`],
      },
    ],
  },
  "o-estoque-para-a-equipe": {
    accept: [{ answer: ["project", "./.mcp.json"] }],
    reject: [
      { why: "usa o padrão, que só vale para quem digitou", answer: ["local", ".mcp.json"] },
      { why: "manda para o Git o arquivo errado", answer: ["project", "~/.claude.json"] },
    ],
  },
  "ler-antes-de-instalar": {
    accept: [{ answer: ["4"] }],
    reject: [{ why: "marca o hook cujo código está no pacote", answer: ["3"] }],
  },
  "a-revisao-da-madrugada": {
    accept: [{ answer: ["--bare", "Read", "dontAsk"] }],
    reject: [
      { why: "libera o terminal", answer: ["--bare", "Bash", "dontAsk"] },
      { why: "pula as confirmações", answer: ["--bare", "Read", "bypassPermissions"] },
    ],
  },
  "a-tabela-que-ninguem-edita": {
    accept: [
      { answer: [executar, padrao, motivo, filtro] },
      {
        answer: [
          `sed -i 's/"Write"/"Edit, Write"/' .claude/settings.json`,
          `printf '%s\\n' '#!/usr/bin/env bash' 'entrada=$(cat)' 'if [[ "$entrada" == *"/precos/"* ]]; then' '  echo "Tabela do fornecedor. Ajustes ficam em AJUSTES/tabela.csv" >&2' '  exit 2' 'fi' 'exit 0' > ${PRECOS}`,
          `chmod u+x ${PRECOS}`,
        ],
      },
      {
        answer: [
          executar,
          padrao,
          motivo,
          filtro,
          `sed -i -e 's#DIR\\\\"/#DIR/#' -e 's#precos.sh"#precos.sh\\\\""#' .claude/settings.json`,
        ],
      },
    ],
    reject: [
      { why: "não dá permissão de execução", answer: [padrao, motivo, filtro] },
      {
        why: "deixa o padrão largo e barra `docs/precos-antigos.md`",
        answer: [executar, motivo, filtro],
      },
      { why: "barra sem dizer o motivo", answer: [executar, padrao, filtro] },
      {
        why: "escreve o motivo na saída comum",
        answer: [executar, padrao, motivo.replace(" 1>\\&2", ""), filtro],
      },
      { why: "esquece o `matcher`", answer: [executar, padrao, motivo] },
      {
        why: "troca `Write` por `Edit` em vez de somar",
        answer: [executar, padrao, motivo, `sed -i 's/"Write"/"Edit"/' .claude/settings.json`],
      },
      {
        why: "chama o hook para tudo, até para ler",
        answer: [executar, padrao, motivo, `sed -i 's/"Write"/".*"/' .claude/settings.json`],
      },
      {
        why: "deixa o JSON sem a vírgula depois do `matcher`",
        answer: [
          executar,
          padrao,
          motivo,
          `sed -i 's/"matcher": "Write",/"matcher": "Edit|Write"/' .claude/settings.json`,
        ],
      },
      {
        why: "chama o hook depois da edição, quando já não barra",
        answer: [
          executar,
          padrao,
          motivo,
          filtro,
          "sed -i 's/PreToolUse/PostToolUse/' .claude/settings.json",
        ],
      },
      {
        why: "protege só o primeiro nível, pelo nome do arquivo",
        answer: [
          executar,
          `sed -i 's#\\*precos\\*#*/precos/tabela.csv#' ${PRECOS}`,
          motivo,
          filtro,
        ],
      },
      {
        why: "sai com 1, que não barra",
        answer: [executar, padrao, motivo, filtro, `sed -i 's/exit 2/exit 1/' ${PRECOS}`],
      },
    ],
  },
};
