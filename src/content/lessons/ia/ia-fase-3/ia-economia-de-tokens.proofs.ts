import type { LessonProofs } from "../../proofs";

const TOP = "sort | uniq -c | sort -rn | head -n 5";

export const proofs: LessonProofs = {
  "separe-os-assuntos": {
    accept: [
      {
        answer: `conversas = [["site"], ["e-mail"], ["Gols", "Texto"]]
mostrar(conversas)
`,
      },
      {
        answer: `conversas = ("email", ("gols", "texto"), "site")
mostrar(conversas)
`,
      },
    ],
    reject: [
      {
        why: "separa o texto dos gols",
        answer: 'conversas = [["gols"], ["texto"], ["email"], ["site"]]\nmostrar(conversas)\n',
      },
      {
        why: "junta e-mail e site, que não têm relação",
        answer: 'conversas = [["gols", "texto"], ["email", "site"]]\nmostrar(conversas)\n',
      },
      {
        why: "põe o texto antes dos gols",
        swap: [['["gols", "texto"]', '["texto", "gols"]']],
      },
      { why: "esquece um assunto", swap: [['    ["site"],\n', ""]] },
      {
        why: "deixa tudo numa conversa, em outra ordem",
        answer: 'conversas = [["email", "gols", "texto", "site"]]\nmostrar(conversas)\n',
      },
    ],
  },
  "cinco-linhas-em-vez-de-mil": {
    accept: [
      { answer: [`grep ';normal$' sumulas.csv | cut -d';' -f3 | ${TOP} > resposta.txt`] },
      {
        answer: [
          `awk -F';' 'NR > 1 && $4 != "contra" { g[$3]++ } END { for (a in g) print a ": " g[a] }' sumulas.csv | sort -t: -k2 -rn | head -5 > resposta.txt`,
        ],
      },
      {
        answer: [
          "printf 'Dedé;412\\nTonho;377\\nBeto;341\\nJuca;289\\nNaldo;202\\n' > resposta.txt",
        ],
      },
    ],
    reject: [
      {
        why: "conta gol contra",
        answer: [`tail -n +2 sumulas.csv | cut -d';' -f3 | ${TOP} > resposta.txt`],
      },
      {
        why: "conta times",
        answer: [`grep ';normal$' sumulas.csv | cut -d';' -f2 | ${TOP} > resposta.txt`],
      },
      {
        why: "grava os sete",
        answer: [
          "grep ';normal$' sumulas.csv | cut -d';' -f3 | sort | uniq -c | sort -rn > resposta.txt",
        ],
      },
      {
        why: "do menor para o maior",
        answer: [
          "grep ';normal$' sumulas.csv | cut -d';' -f3 | sort | uniq -c | sort -n | tail -n 5 > resposta.txt",
        ],
      },
      { why: "copia a planilha inteira", answer: ["cp sumulas.csv resposta.txt"] },
      {
        why: "apaga os gols contra do arquivo original",
        answer: [
          "sed -i '/;contra$/d' sumulas.csv",
          `tail -n +2 sumulas.csv | cut -d';' -f3 | ${TOP} > resposta.txt`,
        ],
      },
    ],
  },
  "baixo-e-repete": {
    accept: [{ answer: "50" }, { answer: "50 créditos" }],
    reject: [
      { why: "esquece as tentativas que falharam", answer: "60" },
      { why: "dá o gasto, e não a economia", answer: "70" },
      { why: "compara só o preço da tentativa", answer: "80" },
    ],
  },
  "quem-esfriou-o-cache": {
    accept: [{ answer: ["4", "7"] }],
    reject: [
      { why: "marca o esforço num modelo recente", answer: ["3", "4"] },
      { why: "marca a edição do CLAUDE.md", answer: ["4", "5", "7"] },
    ],
  },
  "a-linha-que-fica": {
    accept: [
      { answer: ["10", "6", "7", "C", "B"] },
      { answer: ["10,0", "6", "7", "c", "linha b"] },
    ],
    reject: [
      { why: "divide pelos feitos", answer: ["10", "6", "3,5", "C", "B"] },
      { why: "mantém a que gastou menos no total", answer: ["10", "6", "7", "C", "C"] },
    ],
  },
  "a-segunda-do-caio": {
    accept: [{ answer: ["2", "5", "7", "9", "12"] }],
    reject: [
      { why: "poupa a troca de modelo, que parece economia", answer: ["2", "5", "7", "12"] },
      { why: "condena o `/compact` antes da pausa", answer: ["2", "5", "7", "9", "13"] },
      { why: "condena a sequência do mesmo assunto", answer: ["2", "4", "5", "7", "12"] },
    ],
  },
};
