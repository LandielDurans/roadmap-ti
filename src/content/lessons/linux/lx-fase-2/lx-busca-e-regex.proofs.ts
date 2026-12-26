import type { LessonProofs } from "../../proofs";

const NOMES = "grep -rliw erro logs > arquivos.txt";
const SOMA = "cat logs/*.log | grep -ciw erro > quantas.txt";
const CONTEXTO = "grep -C2 'disco cheio' 'logs/estoque antigo.log' > contexto.txt";

const PODA = "find entrada -path entrada/legal -prune -o -type f -name '*.log' -mtime +30";
const REVISAO = `${PODA} -print > revisao.txt`;

export const proofs: LessonProofs = {
  "onde-esta-o-erro": {
    accept: [
      {
        answer: [
          "cd logs",
          "grep -ilw erro *.log > ../arquivos.txt",
          "grep -hiw erro *.log | wc -l > ../quantas.txt",
          "grep -rn -A2 -B2 'disco cheio' . > ../contexto.txt",
        ],
      },
      {
        answer: [
          "find ~/logs -type f -exec grep -liE '(^|[^a-z])erro([^a-z]|$)' {} + > ~/arquivos.txt",
          "echo 3 > ~/quantas.txt",
          "tail -n +2 'logs/estoque antigo.log' | head -n 5 > contexto.txt",
        ],
      },
    ],
    reject: [
      {
        why: "sem `-w`, o arquivo que diz `0 erros` entra na lista",
        answer: ["grep -rli erro logs > arquivos.txt", SOMA, CONTEXTO],
      },
      {
        why: "sem `-i`, o `ERRO` maiúsculo fica de fora",
        answer: ["grep -rlw erro logs > arquivos.txt", SOMA, CONTEXTO],
      },
      {
        why: "guarda as linhas em vez dos nomes",
        answer: ["grep -riw erro logs > arquivos.txt", SOMA, CONTEXTO],
      },
      {
        why: "uma contagem por arquivo, sem somar",
        answer: [NOMES, "grep -ciw erro logs/*.log > quantas.txt", CONTEXTO],
      },
      {
        why: "só as linhas de depois, sem as de antes",
        answer: [NOMES, SOMA, "grep -A 4 'disco cheio' 'logs/estoque antigo.log' > contexto.txt"],
      },
    ],
  },
  "so-as-linhas-ativas": {
    accept: [
      { answer: ["grep -vE '^[[:space:]]*(#|$)' servidor.conf > ativas.txt"] },
      { answer: ["grep '^[[:space:]]*[^#[:space:]]' servidor.conf | tee ativas.txt"] },
      { answer: ["cat servidor.conf | awk 'NF && $1 !~ /^#/' > ativas.txt"] },
    ],
    reject: [
      {
        why: "tira qualquer linha com `#`, e a senha some",
        answer: ["grep -v '#' servidor.conf | grep '[^[:space:]]' > ativas.txt"],
      },
      {
        why: "o comentário com espaço na frente continua",
        answer: ["grep -v '^#' servidor.conf | grep '[^[:space:]]' > ativas.txt"],
      },
      {
        why: "a linha só de espaços continua",
        answer: ["grep -v '^[[:space:]]*#' servidor.conf | grep -v '^$' > ativas.txt"],
      },
      {
        why: "o comentário recuado com tab continua",
        answer: ["grep -v '^ *#' servidor.conf | grep '[^[:space:]]' > ativas.txt"],
      },
      {
        why: "muda a linha: apaga os espaços da frente",
        answer: [
          "grep -v '^[[:space:]]*#' servidor.conf | tr -d ' ' | grep '[^[:space:]]' > ativas.txt",
        ],
      },
    ],
  },
  "das-oito-as-dezoito": {
    accept: [
      {
        answer: [
          "cat > horario.regex <<'FIM'\n(^|[^0-9:])(08|09|10|11|12|13|14|15|16|17):[0-5][0-9]($|[^0-9:])\nFIM",
        ],
      },
      { answer: ["echo '(^| )(0[8-9]|1[0-7]):[0-5][0-9]( |$)' > horario.regex"] },
      {
        answer: [
          "echo '(^|[[:space:]])(0[89]|1[0-7]):([0-4][0-9]|5[0-9])([[:space:]]|$)' > ~/horario.regex",
        ],
      },
    ],
    reject: [
      {
        why: "sem cerca, casa dentro de um horário com segundos",
        answer: ["echo '(0[89]|1[0-7]):[0-5][0-9]' > horario.regex"],
      },
      {
        why: "o `\\b` não segura: dois-pontos também é fronteira",
        answer: ["echo '\\b(0[89]|1[0-7]):[0-5][0-9]\\b' > horario.regex"],
      },
      {
        why: "aceita 07, 18 e 19",
        answer: ["echo '(^|[^0-9:])[01][0-9]:[0-5][0-9]([^0-9:]|$)' > horario.regex"],
      },
      {
        why: "aceita minuto 60 para cima",
        answer: ["echo '(^|[^0-9:])(0[89]|1[0-7]):[0-9]{2}([^0-9:]|$)' > horario.regex"],
      },
      {
        why: "exige espaço dos dois lados, e perde o começo e o fim da linha",
        answer: ["echo ' (0[89]|1[0-7]):[0-5][0-9] ' > horario.regex"],
      },
      {
        why: "esquece a hora 17",
        answer: ["echo '(^|[^0-9:])(0[89]|1[0-6]):[0-5][0-9]([^0-9:]|$)' > horario.regex"],
      },
      {
        why: "copia os casos em vez de escrever a regra",
        answer: ["cp deve.txt horario.regex"],
      },
      {
        why: "a linha em branco no fim do arquivo casa com tudo",
        answer: ["printf '(^|[^0-9:])(0[89]|1[0-7]):[0-5][0-9]([^0-9:]|$)\\n\\n' > horario.regex"],
      },
    ],
  },
  "arquive-os-logs-velhos": {
    accept: [
      {
        answer: [
          "find ~/entrada -type f -name '*.log' -mtime +30 ! -path '*/legal/*' | tee ~/revisao.txt",
          "find ~/entrada -type f -name '*.log' -mtime +30 ! -path '*/legal/*' -exec mv {} ~/arquivo/ \\;",
        ],
      },
      {
        answer: [
          "find entrada -name '*.log' -mtime +30 | grep -v '/legal/' > revisao.txt",
          "tr '\\n' '\\0' < revisao.txt | xargs -0 mv -t arquivo",
        ],
      },
    ],
    reject: [
      {
        why: "moveu a auditoria, que não podia sair",
        answer: [
          "find entrada -type f -name '*.log' -mtime +30 > revisao.txt",
          "find entrada -type f -name '*.log' -mtime +30 -exec mv -t arquivo {} +",
        ],
      },
      {
        why: "levou os logs recentes junto",
        answer: [
          REVISAO,
          "find entrada -path entrada/legal -prune -o -type f -name '*.log' -exec mv -t arquivo {} +",
        ],
      },
      {
        why: "o nome com espaço ficou para trás",
        answer: [REVISAO, `${PODA} -print | xargs mv -t arquivo`],
      },
      {
        why: "copiou, e a entrada continua cheia",
        answer: [REVISAO, `${PODA} -exec cp -t arquivo {} +`],
      },
      {
        why: "não gravou a lista antes de mover",
        answer: [`${PODA} -exec mv -t arquivo {} +`, REVISAO],
      },
      {
        why: "sem o nome, o contrato velho vai junto",
        answer: [
          REVISAO,
          "find entrada -path entrada/legal -prune -o -type f -mtime +30 -exec mv -t arquivo {} +",
        ],
      },
      {
        why: "apagou em vez de arquivar",
        answer: [REVISAO, `${PODA} -delete`],
      },
    ],
  },
};
