import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "ed06-terminal-estrutura": {
    accept: [
      {
        answer: [
          "mkdir -p src tests sql data/raw data/out",
          "mv /home/ana/rota-verde/pipeline.py /home/ana/rota-verde/src/",
          "mv /home/ana/rota-verde/manifestos.csv /home/ana/rota-verde/data/raw/",
        ],
      },
    ],
    reject: [
      {
        why: "copiou com cp em vez de mover, deixando os arquivos originais na raiz",
        answer: [
          "mkdir -p src tests sql data/raw data/out",
          "cp pipeline.py src/pipeline.py",
          "cp manifestos.csv data/raw/manifestos.csv",
        ],
      },
      {
        why: "esqueceu de criar data/out",
        answer: [
          "mkdir -p src tests sql data/raw",
          "mv pipeline.py src/pipeline.py",
          "mv manifestos.csv data/raw/manifestos.csv",
        ],
      },
    ],
  },
  "ed06-lacunas-venv": {
    accept: [{ answer: ["venv", "source", "dev"] }, { answer: ["venv", ".", "dev"] }],
    reject: [
      { why: "tentou executar o script activate sem source", answer: ["venv", "bash", "dev"] },
    ],
  },
  "ed06-terminal-gitignore": {
    accept: [
      {
        answer: [
          "cat > .gitignore <<'FIM'\n# Python\n.venv/\n__pycache__/\n# Segredos e dados\n.env\ndata/raw/\n*.db\nFIM",
        ],
      },
    ],
    reject: [
      {
        why: "usou .env* e acabou bloqueando .env.example",
        answer: [
          "printf '.venv/\\n__pycache__/\\n.env\\n.env*\\ndata/raw/\\n*.db\\n' > .gitignore",
        ],
      },
      {
        why: "esqueceu de ignorar *.db",
        answer: ["printf '.venv/\\n__pycache__/\\n.env\\ndata/raw/\\n' > .gitignore"],
      },
    ],
  },
  "ed06-achar-segredo-env": {
    accept: [{ answer: ["4", "7"] }, { answer: ["7", "4"] }],
    reject: [
      { why: "marcou apenas uma das duas linhas problemáticas", answer: ["7"] },
      { why: "marcou linha que lê os.environ corretamente", answer: ["4", "5", "7"] },
    ],
  },
  "ed06-desafio-preparar-repo": {
    accept: [
      {
        answer: [
          "mkdir -p data/raw scripts",
          "mv manifestos_brutos.csv data/raw/",
          "printf '*.db\\ndata/raw/\\n.env\\n.venv/\\n' > .gitignore",
          "printf 'DIRETORIO_DADOS=\\nDB_HOST=\\nPORTO_PADRAO=\\n' > .env.example",
          `cat > scripts/checar_env.sh <<'FIM'\n#!/bin/bash\n[ -n "\${DB_HOST:-}" ] && [ -n "\${PORTO_PADRAO:-}" ] && [ -n "\${DIRETORIO_DADOS:-}" ]\nFIM`,
          "chmod 755 scripts/checar_env.sh",
        ],
      },
    ],
    reject: [
      {
        why: "preencheu valor literal em .env.example em vez de deixar vazio",
        answer: [
          "mkdir -p data/raw scripts",
          "mv manifestos_brutos.csv data/raw/",
          "printf '.venv/\\n.env\\ndata/raw/\\n*.db\\n' > .gitignore",
          "printf 'DB_HOST=localhost\\nPORTO_PADRAO=\\nDIRETORIO_DADOS=\\n' > .env.example",
          `cat > scripts/checar_env.sh <<'FIM'\n#!/bin/bash\n[ -n "\${DB_HOST:-}" ] && [ -n "\${PORTO_PADRAO:-}" ] && [ -n "\${DIRETORIO_DADOS:-}" ]\nFIM`,
          "chmod +x scripts/checar_env.sh",
        ],
      },
      {
        why: "script preguiçoso que sai sempre com 0 sem checar variáveis ausentes",
        answer: [
          "mkdir -p data/raw scripts",
          "mv manifestos_brutos.csv data/raw/",
          "printf '.venv/\\n.env\\ndata/raw/\\n*.db\\n' > .gitignore",
          "printf 'DB_HOST=\\nPORTO_PADRAO=\\nDIRETORIO_DADOS=\\n' > .env.example",
          "printf '#!/bin/bash\\nexit 0\\n' > scripts/checar_env.sh",
          "chmod +x scripts/checar_env.sh",
        ],
      },
      {
        why: "esqueceu de dar permissão de execução ao script",
        answer: [
          "mkdir -p data/raw scripts",
          "mv manifestos_brutos.csv data/raw/",
          "printf '.venv/\\n.env\\ndata/raw/\\n*.db\\n' > .gitignore",
          "printf 'DB_HOST=\\nPORTO_PADRAO=\\nDIRETORIO_DADOS=\\n' > .env.example",
          `cat > scripts/checar_env.sh <<'FIM'\n#!/bin/bash\n[ -n "\${DB_HOST:-}" ] && [ -n "\${PORTO_PADRAO:-}" ] && [ -n "\${DIRETORIO_DADOS:-}" ]\nFIM`,
        ],
      },
    ],
  },
};
