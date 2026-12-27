import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "uma-tarde-com-git": {
    accept: [
      { answer: ["diff", "checkout --", "add", "commit", "log"] },
      { answer: ["diff HEAD", "restore", "stage", "commit", "log"] },
    ],
    reject: [
      {
        why: "inverteu os dois gestos de salvar",
        answer: ["diff", "restore", "commit", "add", "log"],
      },
      { why: "o log não mostra o que mudou", answer: ["log", "restore", "add", "commit", "log"] },
      { why: "commit não volta o arquivo", answer: ["diff", "commit", "add", "commit", "log"] },
    ],
  },
  "o-que-nao-entra-na-foto": {
    accept: [{ answer: ["1", "3", "5"] }],
    reject: [
      { why: "deixou passar os dados de clientes", answer: ["1", "3"] },
      { why: "tirou a trava de versões", answer: ["1", "3", "5", "10"] },
      { why: "tirou o próprio .gitignore", answer: ["1", "2", "3", "5"] },
    ],
  },
  "tranque-a-chave": {
    accept: [
      { answer: ["chmod u=rw,go= .env", "printf '/.env\\n' >> .gitignore"] },
      { answer: ["cd ..", "chmod 0600 triagem/.env", "echo '**/.env' >> triagem/.gitignore"] },
      { answer: ["printf '__pycache__/\\n.venv\\n.env\\n' > .gitignore", "chmod go-rwx .env"] },
      { answer: ["cp .gitignore antes.txt", "echo '*.env' >> .gitignore", "chmod 600 .env"] },
    ],
    reject: [
      {
        why: "um > sozinho apagou as regras antigas",
        answer: ["chmod 600 .env", "echo '.env' > .gitignore"],
      },
      { why: "não mudou a permissão", answer: ["echo '.env' >> .gitignore"] },
      {
        why: "o grupo ainda lê",
        answer: ["chmod 640 .env", "echo '.env' >> .gitignore"],
      },
      {
        why: "a regra com barra no fim só vale para pasta",
        answer: ["chmod 600 .env", "echo '.env/' >> .gitignore"],
      },
      {
        why: "apagou a chave junto",
        answer: ["echo '' > .env", "chmod 600 .env", "echo '.env' >> .gitignore"],
      },
    ],
  },
  "traga-de-volta": {
    accept: [
      {
        answer:
          "CASO_B = dict(falha='recusa', semente=4)\nCASO_A = dict(falha='corte', semente=6)\ncomparar(CASO_A, CASO_B)\n",
      },
    ],
    reject: [
      {
        why: "a semente 3 dá o mesmo assunto, com outra demora",
        swap: [['"semente": 6', '"semente": 3']],
      },
      {
        why: "acertou a semente e errou a falha",
        swap: [['"falha": "corte"', '"falha": "torto"']],
      },
      {
        why: "no caso B, qualquer semente dá texto vazio, e a demora não bate",
        swap: [['"semente": 4', '"semente": 5']],
      },
      {
        why: "inverteu os casos",
        swap: [
          [
            'CASO_A = {"semente": 6, "falha": "corte"}',
            'CASO_A = {"semente": 4, "falha": "recusa"}',
          ],
          [
            'CASO_B = {"semente": 4, "falha": "recusa"}',
            'CASO_B = {"semente": 6, "falha": "corte"}',
          ],
        ],
      },
    ],
  },
  "ensaie-as-quatro": {
    accept: [
      { swap: [['QUANDO_NAO_LER = "uma pessoa lê"', 'QUANDO_NAO_LER = "tentar de novo"']] },
      { swap: [['FALHA = "torto"', "FALHA = 'torto'"]] },
    ],
    reject: [
      {
        why: "achou a falha e deixou o buraco",
        swap: [['QUANDO_NAO_LER = "uma pessoa lê"', "QUANDO_NAO_LER = None"]],
      },
      {
        why: "tapou o buraco e não disse qual falha o mostrou",
        swap: [['FALHA = "torto"', "FALHA = None"]],
      },
      {
        why: "escolheu uma falha que já tinha defesa",
        swap: [['FALHA = "torto"', 'FALHA = "corte"']],
      },
      {
        why: "mandou o texto ilegível como se fosse assunto",
        swap: [['QUANDO_NAO_LER = "uma pessoa lê"', 'QUANDO_NAO_LER = "assunto: outro"']],
      },
    ],
  },
  "quantas-cabem": {
    accept: [{ answer: "54" }, { answer: "54 mensagens" }],
    reject: [
      { why: "arredondou para cima: a 55ª passaria do limite", answer: "55" },
      { why: "usou o gasto do exemplo", answer: "64" },
      { why: "respondeu as que ficaram de fora", answer: "146" },
    ],
  },
  "monte-a-oficina": {
    accept: [
      {
        answer: [
          "mkdir -p triagem/{src,tests,dados,instrucoes}",
          "cd triagem",
          "printf '# Triagem\\n\\nuv run triagem\\n' > README.md",
          "printf '.venv/\\n.env\\n' > .gitignore",
          "touch .env",
          "chmod 600 .env",
          "printf 'CHAVE_DO_MODELO=\"chave-falsa-123\"\\n' > .env",
          "set -a; . ./.env; set +a",
        ],
      },
      {
        answer: [
          "mkdir -p ~/triagem/src ~/triagem/tests ~/triagem/dados ~/triagem/instrucoes",
          "echo 'uv run triagem' > ~/triagem/README.md",
          "echo '.env' > ~/triagem/.gitignore",
          "echo '.venv' >> ~/triagem/.gitignore",
          "echo 'export CHAVE_DO_MODELO=chave-falsa-123' > ~/triagem/.env",
          "chmod u=rw,go= ~/triagem/.env",
          "source ~/triagem/.env",
        ],
      },
    ],
    reject: [
      {
        why: "a variável não foi exportada",
        answer: [
          "mkdir -p triagem/{src,tests,dados,instrucoes}",
          "cd triagem",
          "echo 'uv run triagem' > README.md",
          "printf '.env\\n.venv\\n' > .gitignore",
          "echo 'CHAVE_DO_MODELO=chave-falsa-123' > .env",
          "chmod 600 .env",
          "CHAVE_DO_MODELO=chave-falsa-123",
        ],
      },
      {
        why: "o .env nasceu legível por outras contas e ficou assim",
        answer: [
          "mkdir -p triagem/{src,tests,dados,instrucoes}",
          "cd triagem",
          "echo 'uv run triagem' > README.md",
          "printf '.env\\n.venv\\n' > .gitignore",
          "echo 'CHAVE_DO_MODELO=chave-falsa-123' > .env",
          "export CHAVE_DO_MODELO=chave-falsa-123",
        ],
      },
      {
        why: "copiou a chave para o README",
        answer: [
          "mkdir -p triagem/{src,tests,dados,instrucoes}",
          "cd triagem",
          "echo 'CHAVE_DO_MODELO=chave-falsa-123 uv run triagem' > README.md",
          "printf '.env\\n.venv\\n' > .gitignore",
          "echo 'CHAVE_DO_MODELO=chave-falsa-123' > .env",
          "chmod 600 .env",
          "export CHAVE_DO_MODELO=chave-falsa-123",
        ],
      },
      {
        why: "o segundo > apagou a primeira regra",
        answer: [
          "mkdir -p triagem/{src,tests,dados,instrucoes}",
          "cd triagem",
          "echo 'uv run triagem' > README.md",
          "echo '.env' > .gitignore",
          "echo '.venv' > .gitignore",
          "echo 'CHAVE_DO_MODELO=chave-falsa-123' > .env",
          "chmod 600 .env",
          "export CHAVE_DO_MODELO=chave-falsa-123",
        ],
      },
    ],
  },
};
