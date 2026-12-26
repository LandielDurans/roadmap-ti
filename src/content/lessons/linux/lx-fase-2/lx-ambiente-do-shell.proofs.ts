import type { LessonProofs } from "../../proofs";

const REPRODUZIR = "env -i PATH=/usr/bin:/bin bash ~/relatorio.sh";
const PASTA = "/home/ana/ferramentas/bin";

const EDITOR = "echo 'export EDITOR=nano' >> ~/.profile";
const APELIDO = "echo \"alias hoje='date +%F'\" >> ~/.bashrc";
const FUNCAO = 'echo \'novapasta() { mkdir -p "$1" && cd "$1"; }\' >> ~/.bashrc';
const LOJA = "echo 'export LOJA_URL=http://10.0.0.21' | sudo tee /etc/profile.d/loja.sh";

export const proofs: LessonProofs = {
  "o-relatorio-das-tres": {
    accept: [
      // Caminho completo no script.
      {
        answer: [
          "env -i HOME=$HOME PATH=/usr/bin:/bin /home/ana/relatorio.sh",
          `sed -i 's|^somar|${PASTA}/somar|' ~/relatorio.sh`,
        ],
      },
      // O PATH na própria agenda, que o cron lê.
      {
        answer: [REPRODUZIR, `(echo 'PATH=${PASTA}:/usr/bin:/bin'; crontab -l) | crontab -`],
      },
      // Reescreve o script inteiro.
      {
        answer: [
          "cd ~ && env -i PATH=/usr/bin:/bin bash relatorio.sh",
          `cat > relatorio.sh <<'FIM'\n#!/bin/bash\nPATH=$PATH:$HOME/ferramentas/bin\nsomar "$HOME/vendas.txt" > "$HOME/relatorio.txt"\nFIM`,
        ],
      },
    ],
    reject: [
      {
        why: "o ajuste no `~/.bashrc` não chega ao cron",
        answer: [REPRODUZIR, `echo 'export PATH="${PASTA}:$PATH"' >> ~/.bashrc`],
      },
      {
        why: "rodou o script à mão, e o cron continua falhando",
        answer: [REPRODUZIR, "./relatorio.sh"],
      },
      {
        why: "perdeu o resto do `PATH`, e o próprio `somar` não acha o `awk`",
        answer: [REPRODUZIR, `sed -i '2i export PATH=${PASTA}' relatorio.sh`],
      },
      {
        why: "copiou o programa para uma pasta do sistema",
        answer: [REPRODUZIR, `sudo cp ${PASTA}/somar /usr/bin/somar`],
      },
      {
        why: "corrigiu sem reproduzir a falha",
        answer: [`sed -i '2i export PATH="${PASTA}:$PATH"' relatorio.sh`],
      },
      {
        why: "escreveu o total fixo, que não acompanha as vendas, e matou a agenda",
        answer: [REPRODUZIR, "crontab -r", "echo 480 > relatorio.txt"],
      },
    ],
  },
  "quatro-ajustes-quatro-lugares": {
    accept: [
      { answer: [EDITOR, APELIDO, FUNCAO, LOJA] },
      // Apelidos no arquivo separado que o `~/.bashrc` do Ubuntu lê.
      {
        answer: [
          "printf 'EDITOR=nano\\nexport EDITOR\\n' >> ~/.profile",
          "cat > ~/.bash_aliases <<'FIM'\nalias hoje='date +%Y-%m-%d'\nnovapasta() {\n  mkdir -p -- \"$1\"\n  cd -- \"$1\"\n}\nFIM",
          "sudo bash -c 'echo \"LOJA_URL=http://10.0.0.21; export LOJA_URL\" > /etc/profile.d/enderecos.sh'",
        ],
      },
    ],
    reject: [
      {
        why: "a variável só no `~/.bashrc` não chega ao login sem alguém digitando",
        answer: ["echo 'export EDITOR=nano' >> ~/.bashrc", APELIDO, FUNCAO, LOJA],
      },
      {
        why: "sem `export`, os programas não recebem",
        answer: ["echo 'EDITOR=nano' >> ~/.profile", APELIDO, FUNCAO, LOJA],
      },
      {
        why: "tudo definido na sessão, nada gravado",
        answer: [
          "export EDITOR=nano",
          "alias hoje='date +%F'",
          'novapasta() { mkdir -p "$1" && cd "$1"; }',
          LOJA,
        ],
      },
      {
        why: "a função quebra o nome com espaço",
        answer: [
          EDITOR,
          APELIDO,
          "echo 'novapasta() { mkdir -p $1 && cd $1; }' >> ~/.bashrc",
          LOJA,
        ],
      },
      {
        why: "um apelido não recebe argumento no meio",
        answer: [EDITOR, APELIDO, "echo \"alias novapasta='mkdir -p && cd'\" >> ~/.bashrc", LOJA],
      },
      {
        why: "o `>` apagou o que o `~/.bashrc` já tinha",
        answer: [EDITOR, "echo \"alias hoje='date +%F'\" > ~/.bashrc", FUNCAO, LOJA],
      },
      {
        why: "o `~/.bash_profile` novo cala o `~/.profile`",
        answer: ["echo 'export EDITOR=nano' > ~/.bash_profile", APELIDO, FUNCAO, LOJA],
      },
      {
        why: "`LOJA_URL` só na conta da ana",
        answer: [EDITOR, APELIDO, FUNCAO, "echo 'export LOJA_URL=http://10.0.0.21' >> ~/.profile"],
      },
      {
        why: "arquivo sem `.sh` no fim não é lido",
        answer: [
          EDITOR,
          APELIDO,
          FUNCAO,
          "echo 'export LOJA_URL=http://10.0.0.21' | sudo tee /etc/profile.d/loja",
        ],
      },
      {
        why: "imprime uma saudação a cada sessão",
        answer: [EDITOR, APELIDO, FUNCAO, LOJA, "echo 'echo Bem-vinda' >> ~/.bashrc"],
      },
    ],
  },
  "o-diagnostico-da-conferencia": {
    accept: [
      {
        answer:
          "Causa 1: quem roda à noite recebe um PATH curto, sem a pasta .local/bin da ana, e por isso o shell não acha baixar-lotes.\nCausa 2: a lista de clientes está em ordem de pt_BR e o comm compara em C. Para ele, está desordenada.\nReproduzir: env -i HOME=/home/ana PATH=/usr/bin:/bin bash ~/conferencia.sh\nCorreção: chamar /home/ana/.local/bin/baixar-lotes pelo caminho completo, pôr LC_ALL=C no topo e refazer o sort dos dois arquivos.\nConferir: repito o env -i acima e espero echo $? igual a 0, sem mensagens.",
      },
      {
        answer:
          '1. Causa 1: o cron não lê o ~/.profile, então o PATH dele não tem /home/ana/.local/bin.\n2. Causa 2: a ordenação depende do locale. À tarde era português, de madrugada não há LANG.\n3. Reproduzir: `env -i PATH="/usr/bin:/bin" /home/ana/conferencia.sh`\n4. Correção: no script, e não no .bashrc: export PATH="$PATH:$HOME/.local/bin"; export LC_ALL=pt_BR.UTF-8 para ficar igual à sessão.\n5. Conferir: o comando do passo 3 termina sem erro, e a próxima execução do cron não escreve nada no registro.',
      },
      {
        answer:
          "Causa 1: variável PATH diferente. Na agenda só valem /usr/bin e /bin.\nCausa 2: o sort de cada contexto usou um LC_COLLATE diferente.\nReproduzir: env - PATH=/bin:/usr/bin bash /home/ana/conferencia.sh 2> erros.txt\nCorreção: duas linhas depois do shebang, PATH=/home/ana/.local/bin:/usr/bin:/bin e export LC_ALL='C', mais um sort novo em clientes.txt.\nConferir: erros.txt vazio depois de rodar de novo, e o resultado igual ao que sai na sessão.",
      },
    ],
    reject: [
      {
        why: "põe a correção num arquivo que o cron não lê",
        swap: [
          [
            'no começo do script, export PATH="/home/ana/.local/bin:$PATH" e export LC_ALL=C',
            'no ~/.bashrc, export PATH="/home/ana/.local/bin:$PATH" e export LC_ALL=C',
          ],
        ],
      },
      {
        why: "a correção apaga o resto do `PATH`",
        swap: [['export PATH="/home/ana/.local/bin:$PATH"', "export PATH=/home/ana/.local/bin"]],
      },
      {
        why: "só trata o programa que falta, e o idioma fica como está",
        swap: [
          [" e export LC_ALL=C, e ordenar de novo clientes.txt ali dentro, antes do comm", ""],
        ],
      },
      {
        why: "reproduz com o ambiente da sessão, que é justamente o que funciona",
        swap: [["env -i PATH=/usr/bin:/bin bash", "bash"]],
      },
      {
        why: "culpa o arquivo, sem dizer o que muda a ordem",
        swap: [
          [
            "clientes.txt foi ordenado em pt_BR.UTF-8 e os lotes são ordenados sem idioma definido, que equivale a C; as duas ordens diferem em acento e maiúscula.",
            "o arquivo clientes.txt está corrompido e precisa ser baixado de novo.",
          ],
        ],
      },
      {
        why: "não diz como provar antes da madrugada",
        swap: [
          [
            "rodar o mesmo env -i, ver status 0 e nenhuma linha no erro, e comparar a saída com a da sessão.",
            "esperar até amanhã e ver.",
          ],
        ],
      },
    ],
  },
};
