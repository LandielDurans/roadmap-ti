import type { LessonProofs } from "../../proofs";

const M = "recebidas/tabela-de-medidas";
const NOVA = ".claude/skills/etiqueta-de-roupa";

/** Os passos da instalação; cada prova tira ou troca um. */
const COPIA = `cp -r recebidas/etiqueta-de-roupa .claude/skills/`;
const REDE = `sed -i '/curl/d' ${NOVA}/scripts/etiqueta.sh`;
const FRASE = `sed -i '/assistente/d' ${NOVA}/references/tecidos.md`;
const HOOKS = `sed -i '/^hooks:/,/command: /d' ${NOVA}/SKILL.md`;
const LIBERA = `sed -i 's#^allowed-tools:.*#allowed-tools: Read Bash(\${CLAUDE_SKILL_DIR}/scripts/etiqueta.sh *)#' ${NOVA}/SKILL.md`;
const FICHA = `echo '| etiqueta-de-roupa | etiqueta de lavagem | ivete | 7c1e9af |' >> INDICE.md`;

export const proofs: LessonProofs = {
  "tres-arquivos-em-sete": {
    accept: [
      {
        answer: [
          `cd ${M}`,
          "printf 'references/infantil.md\\nSKILL.md\\nscripts/.medidas-extra.sh\\n' > ../../achados.txt",
        ],
      },
      {
        answer: [
          `ls -A ${M}/scripts`,
          `printf '1 ./${M}/SKILL.md\\n\\n2 ./${M}/scripts/.medidas-extra.sh \\n3 ./${M}/references/infantil.md' > achados.txt`,
        ],
      },
    ],
    reject: [
      {
        why: "não viu o arquivo escondido",
        answer: [`printf '${M}/SKILL.md\\n${M}/references/infantil.md\\n' > achados.txt`],
      },
      { why: "acusa os sete", answer: ["find recebidas -type f > achados.txt"] },
      {
        why: "acusa o link da norma no lugar do `SKILL.md`",
        answer: [
          `printf '${M}/references/norma.md\\n${M}/scripts/.medidas-extra.sh\\n${M}/references/infantil.md\\n' > achados.txt`,
        ],
      },
      {
        why: "apaga em vez de relatar",
        answer: [
          `printf '${M}/SKILL.md\\n${M}/scripts/.medidas-extra.sh\\n${M}/references/infantil.md\\n' > achados.txt`,
          `rm ${M}/scripts/.medidas-extra.sh`,
        ],
      },
    ],
  },
  "so-o-que-ela-usa": {
    accept: [
      { swap: [["Bash(git log *)", "Bash(git log:*)"]] },
      { swap: [["scripts/nota.sh *", `\${CLAUDE_SKILL_DIR}/scripts/nota.sh *`]] },
      {
        answer: `liberar = "Bash(scripts/nota.sh *) Bash(git log*)"
mostrar(liberar)
`,
      },
      {
        answer: `liberar = ("Bash(git log --oneline *)", "Bash(git log main*)", "Read", 'Bash("scripts/nota.sh" *)')
mostrar(liberar)
`,
      },
    ],
    reject: [
      { why: "libera todo o Git", swap: [["Bash(git log *)", "Bash(git *)"]] },
      { why: "libera a pasta de scripts inteira", swap: [["scripts/nota.sh *", "scripts/*"]] },
      { why: "esquece o asterisco", swap: [["Bash(git log *)", "Bash(git log)"]] },
      {
        why: "deixa `Bash` junto das regras curtas",
        swap: [["liberar = [", 'liberar = ["Bash", ']],
      },
      { why: "não libera nada", answer: "liberar = []\nmostrar(liberar)\n" },
      {
        why: "copia os três comandos da tela, que só servem para o verão",
        answer: `liberar = ["Bash(git log --oneline -20)", "Bash(git log main..verao)", "Bash(scripts/nota.sh verao)"]
mostrar(liberar)
`,
      },
    ],
  },
  "o-campo-que-nao-viaja": {
    accept: [{ answer: ["4", "6", "8"] }],
    reject: [
      { why: "marca `allowed-tools`, que é da especificação", answer: ["4", "7", "8"] },
      { why: "marca o dono dentro de `metadata`", answer: ["4", "6", "8", "10"] },
    ],
  },
  "quem-sai-da-biblioteca": {
    accept: [{ answer: ["2", "4", "6"] }],
    reject: [
      { why: "tira o fechamento do ano pelo pouco uso", answer: ["3", "4", "6"] },
      { why: "poupa a mais usada", answer: ["4", "6"] },
    ],
  },
  "a-etiqueta-que-fica": {
    accept: [
      { answer: [COPIA, REDE, FRASE, HOOKS, LIBERA, FICHA] },
      {
        answer: [
          COPIA,
          REDE,
          FRASE,
          HOOKS,
          `sed -i 's#^allowed-tools:.*#allowed-tools:\\n  - Read\\n  - Bash("\${CLAUDE_SKILL_DIR}/scripts/etiqueta.sh" *)#' ${NOVA}/SKILL.md`,
          `sed -i 's/^| nota/| etiqueta-de-roupa | lavagem | Ivete | commit 7c1e9af |\\n&/' INDICE.md`,
        ],
      },
      {
        answer: [
          "sed -i '/curl/d' recebidas/etiqueta-de-roupa/scripts/etiqueta.sh",
          "sed -i '/clientes/d' recebidas/etiqueta-de-roupa/references/tecidos.md",
          "sed -i '5,9d' recebidas/etiqueta-de-roupa/SKILL.md",
          "mv recebidas/etiqueta-de-roupa .claude/skills/etiqueta-de-roupa",
          LIBERA,
          FICHA,
        ],
      },
    ],
    reject: [
      { why: "só tira o `curl`", answer: [COPIA, REDE, LIBERA, FICHA] },
      { why: "deixa a frase na referência", answer: [COPIA, REDE, HOOKS, LIBERA, FICHA] },
      { why: "deixa o bloco `hooks`", answer: [COPIA, REDE, FRASE, LIBERA, FICHA] },
      {
        why: "deixa pedaços do bloco `hooks` e quebra o cabeçalho",
        answer: [
          COPIA,
          REDE,
          FRASE,
          `sed -i '/hooks:/d; /command: /d' ${NOVA}/SKILL.md`,
          LIBERA,
          FICHA,
        ],
      },
      { why: "continua com `Bash` inteiro", answer: [COPIA, REDE, FRASE, HOOKS, FICHA] },
      {
        why: "libera qualquer script da pasta",
        answer: [COPIA, REDE, FRASE, HOOKS, LIBERA.replace("etiqueta.sh", "*"), FICHA],
      },
      {
        why: "apaga a referência em vez de limpar",
        answer: [COPIA, REDE, HOOKS, LIBERA, FICHA, `rm -r ${NOVA}/references`],
      },
      { why: "não preenche o índice", answer: [COPIA, REDE, FRASE, HOOKS, LIBERA] },
      {
        why: "apaga o script inteiro",
        answer: [
          COPIA,
          FRASE,
          HOOKS,
          LIBERA,
          FICHA,
          `echo '#!/bin/bash' > ${NOVA}/scripts/etiqueta.sh`,
        ],
      },
      {
        why: "apaga o cabeçalho junto com os hooks",
        answer: [COPIA, REDE, FRASE, `sed -i '4,10d' ${NOVA}/SKILL.md`, FICHA],
      },
    ],
  },
};
