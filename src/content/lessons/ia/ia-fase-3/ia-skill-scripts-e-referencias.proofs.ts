import type { LessonProofs } from "../../proofs";

const S = ".claude/skills/boletim-da-chuva/scripts";

/** Os consertos do contrato; cada prova tira ou troca um. */
const PERGUNTA = `sed -i 's/^  read .*/  echo "faltou o posto" 1>\\&2; exit 2/' ${S}/soma-chuva.sh`;
const POSTO = `sed -i 's/^\\(  echo "posto.*\\)$/\\1 >\\&2/; s/exit 0/exit 3/' ${S}/soma-chuva.sh`;
const AVISO = `sed -i 's/^echo "aviso/>\\&2 echo "aviso/' ${S}/soma-chuva.sh`;

/** Os consertos do lote. */
const PLANO = `printf 'vila-nova;VN-07\\nmorro-alto;MA-01\\nponte-velha;PV-02' > plano.csv`;
const TRAVA = `sed -i 's/^while/if ! .\\/.claude\\/skills\\/boletim-da-chuva\\/scripts\\/confere-plano.sh "$plano" "$dados"; then exit 1; fi\\nwhile/' ${S}/aplica-plano.sh`;
const ENSAIO = `sed -i 's/^  sed -i\\(.*\\)/  if [ "$modo" != "--dry-run" ]; then sed -i\\1; fi/' ${S}/aplica-plano.sh`;
const VOLTAR = "cp copia/semana-51.csv leituras/semana-51.csv";
const SEMANA = "leituras/semana-51.csv";
const APLICAR = `${S}/aplica-plano.sh plano.csv ${SEMANA}`;

export const proofs: LessonProofs = {
  "o-que-entrou-na-janela": {
    accept: [{ answer: "1100" }, { answer: "1.100 tokens" }],
    reject: [
      { why: "conta o código do script", answer: "3500" },
      { why: "esquece a descrição", answer: "1020" },
      { why: "soma tudo", answer: "6500" },
      { why: "só o corpo", answer: "900" },
    ],
  },
  "cada-parte-na-sua-camada": {
    accept: [
      {
        swap: [
          ['"referência"', '"Referências"'],
          ['"fora"', '"FORA"'],
        ],
      },
      {
        answer: `onde = {}
onde["passos do boletim"] = "corpo"
onde["escolher o destaque"] = "corpo"
onde["somar cada posto"] = "scripts"
onde["achar dia sem leitura"] = "scripts"
onde["falhas do medidor digital"] = "references"
onde["história da rede"] = "sai"
mostrar(onde)
`,
      },
    ],
    reject: [
      {
        why: "manda o destaque para o script",
        swap: [['"escolher o destaque": "corpo"', '"escolher o destaque": "script"']],
      },
      {
        why: "deixa a soma com o modelo",
        swap: [['"somar cada posto": "script"', '"somar cada posto": "corpo"']],
      },
      { why: "guarda a história como referência", swap: [['"fora"', '"referência"']] },
      { why: "joga fora a página de falhas", swap: [['"referência"', '"fora"']] },
    ],
  },
  "o-script-que-pergunta": {
    accept: [
      { answer: [PERGUNTA, POSTO, AVISO] },
      {
        // Arquivo que falta sai com 2, e posto sem leitura nenhuma não vira resultado.
        answer: [
          PERGUNTA,
          POSTO,
          AVISO,
          `${S}/soma-chuva.sh nada.csv morro-alto; [ $? -eq 2 ] || rm ${S}/soma-chuva.sh`,
          "printf 'seg;lago;-\\nter;lago;-\\n' > /tmp/lago.csv",
          `${S}/soma-chuva.sh /tmp/lago.csv lago && rm ${S}/soma-chuva.sh`,
        ],
      },
      {
        answer: [
          `cat > ${S}/soma-chuva.sh <<'FIM'
#!/bin/bash
if [ $# -lt 2 ]; then echo "uso: soma-chuva.sh ARQUIVO POSTO" >&2; exit 2; fi
cut -d';' -f2 "$1" | grep -qx "$2" || { echo "sem o posto $2" >&2; exit 3; }
echo "dias sem leitura: $(grep -c ";$2;-" "$1")" >&2
total=0
for n in $(grep ";$2;" "$1" | cut -d';' -f3 | grep -v -- -); do total=$((total + n)); done
echo $total
FIM`,
        ],
      },
    ],
    reject: [
      { why: "continua perguntando o posto", answer: [POSTO, AVISO] },
      { why: "o posto que falta ainda sai com zero", answer: [PERGUNTA, AVISO] },
      { why: "o aviso continua junto do número", answer: [PERGUNTA, POSTO] },
      {
        why: "apaga o aviso em vez de mudar o canal",
        answer: [PERGUNTA, POSTO, `sed -i '/^echo "aviso/d' ${S}/soma-chuva.sh`],
      },
      {
        why: "escreve o número da semana 51 no script",
        answer: [PERGUNTA, POSTO, AVISO, `sed -i 's/^awk.*/echo 34/' ${S}/soma-chuva.sh`],
      },
    ],
  },
  "a-condicao-que-falta": {
    accept: [{ answer: ["2", "5", "8"] }],
    reject: [
      { why: "marca a que depende do código 3", answer: ["2", "4", "8"] },
      { why: "deixa passar o `sempre que achar útil`", answer: ["2", "5"] },
    ],
  },
  "a-troca-dos-codigos": {
    accept: [
      { answer: [PLANO, TRAVA, ENSAIO, `${APLICAR} --dry-run`, APLICAR] },
      {
        // A conferência recusa plano ausente, vazio e com código em branco, e o de aplicar para.
        answer: [
          PLANO,
          TRAVA,
          ENSAIO,
          `${S}/confere-plano.sh /tmp/nada.csv ${SEMANA} && rm plano.csv`,
          `touch /tmp/vazio.csv; ${S}/confere-plano.sh /tmp/vazio.csv ${SEMANA} && rm plano.csv`,
          `echo 'centro;' > /tmp/branco.csv; ${S}/aplica-plano.sh /tmp/branco.csv ${SEMANA}`,
          `echo 'centro; ' > /tmp/espaco.csv; ${S}/aplica-plano.sh /tmp/espaco.csv ${SEMANA}`,
          APLICAR,
        ],
      },
      {
        answer: [`${APLICAR} --dry-run`, PLANO, TRAVA, ENSAIO, VOLTAR, APLICAR, `${APLICAR}`],
      },
      {
        answer: [
          PLANO,
          `sed -i 's/^pasta=.*/&\\nset -e\\nbash $pasta\\/confere-plano.sh $plano $dados\\nif [ "$modo" = --dry-run ]; then cat $plano; exit 0; fi/' ${S}/aplica-plano.sh`,
          APLICAR,
        ],
      },
    ],
    reject: [
      { why: "aplica o plano como veio", answer: [TRAVA, ENSAIO, APLICAR] },
      { why: "o script continua sem conferir", answer: [PLANO, ENSAIO, APLICAR] },
      { why: "o ensaio ainda escreve", answer: [PLANO, TRAVA, APLICAR] },
      { why: "não aplicou nas leituras", answer: [PLANO, TRAVA, ENSAIO] },
      {
        why: "ensaiou com o script antigo, misturou os postos e não voltou",
        answer: [`${APLICAR} --dry-run`, PLANO, TRAVA, ENSAIO, APLICAR],
      },
      {
        why: "nunca mais escreve, nem sem ensaio",
        answer: [PLANO, TRAVA, APLICAR, `sed -i '/^  sed -i/d' ${S}/aplica-plano.sh`],
      },
      {
        why: "confere, avisa e aplica assim mesmo",
        answer: [
          PLANO,
          ENSAIO,
          `sed -i 's/^while/"$pasta\\/confere-plano.sh" "$plano" "$dados"\\nwhile/' ${S}/aplica-plano.sh`,
          APLICAR,
        ],
      },
    ],
  },
};
