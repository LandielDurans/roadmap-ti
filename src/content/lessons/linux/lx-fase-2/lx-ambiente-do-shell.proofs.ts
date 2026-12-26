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
      // Reproduz chamando só o programa que falta.
      {
        answer: [
          "env -i PATH=/usr/bin:/bin bash -c 'somar vendas.txt'",
          `sed -i 's|^somar|${PASTA}/somar|' ~/relatorio.sh`,
        ],
      },
      // O PATH na própria agenda, que o cron lê.
      {
        answer: [REPRODUZIR, `(echo 'PATH=${PASTA}:/usr/bin:/bin'; crontab -l) | crontab -`],
      },
      // Pede o perfil de login: na primeira linha do script, ou na agenda, de dois jeitos.
      { answer: [REPRODUZIR, "sed -i '1s|.*|#!/bin/bash -l|' relatorio.sh"] },
      {
        answer: [REPRODUZIR, "echo '*/5 * * * * bash -l /home/ana/relatorio.sh' | crontab -"],
      },
      {
        answer: [REPRODUZIR, "echo '*/5 * * * * bash -lc /home/ana/relatorio.sh' | crontab -"],
      },
      // Reescreve o script inteiro.
      {
        answer: [
          "cd ~ && env -i PATH=/usr/bin:/bin bash relatorio.sh",
          `cat > relatorio.sh <<'FIM'\n#!/bin/bash\nPATH=$PATH:$HOME/ferramentas/bin\nsomar "$HOME/vendas.txt" > "$HOME/relatorio.txt"\nFIM`,
        ],
      },
      // Reproduziu dentro de um shell com o ambiente do cron, e usou um link, que não é cópia.
      {
        answer: [
          "env -i PATH=/usr/bin:/bin bash",
          "bash /home/ana/relatorio.sh",
          "exit",
          "sudo ln -s /home/ana/ferramentas/bin/somar /usr/bin/somar",
        ],
      },
      // Reescreveu a linha da agenda com outros espaços.
      {
        answer: [
          REPRODUZIR,
          "echo '*/5  * * * *  PATH=/home/ana/ferramentas/bin:/usr/bin:/bin /home/ana/relatorio.sh' | crontab -",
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
        why: "chamou o `somar` pelo caminho completo: funcionou, e a falha não foi reproduzida",
        answer: [
          `env -i PATH=/usr/bin:/bin ${PASTA}/somar vendas.txt`,
          `sed -i 's|^somar|${PASTA}/somar|' ~/relatorio.sh`,
        ],
      },
      {
        why: "corrigiu sem reproduzir a falha",
        answer: [`sed -i '2i export PATH="${PASTA}:$PATH"' relatorio.sh`],
      },
      {
        why: "o script escreve o total fixo, que não acompanha as vendas",
        answer: [
          REPRODUZIR,
          "printf '#!/bin/bash\\necho 480 > /home/ana/relatorio.txt\\n' > relatorio.sh",
        ],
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
      // Testou a função com espaço antes de corrigir as aspas, e a pasta de teste ficou.
      {
        answer: [
          EDITOR,
          APELIDO,
          "echo 'novapasta() { mkdir $1 && cd $1; }' >> ~/.bashrc",
          "mkdir notas de abril 'notas de abril'",
          "sed -i '/^novapasta/d' ~/.bashrc",
          'echo \'novapasta() { mkdir "$1" && cd "$1"; }\' >> ~/.bashrc',
          LOJA,
        ],
      },
      // Funções que contam o que fizeram: o que vale é onde a sessão termina.
      {
        answer: [
          EDITOR,
          APELIDO,
          'echo \'novapasta() { mkdir -pv -- "$1" && cd -- "$1"; }\' >> ~/.bashrc',
          LOJA,
        ],
      },
      {
        answer: [
          EDITOR,
          APELIDO,
          'echo \'novapasta() { mkdir -p "$1" && cd "$1" && echo "agora em $PWD"; }\' >> ~/.bashrc',
          LOJA,
        ],
      },
      // Um `~/.bash_profile` que chama o perfil antigo não cala nada.
      {
        answer: [
          "printf '. ~/.profile\nexport EDITOR=nano\n' > ~/.bash_profile",
          APELIDO,
          FUNCAO,
          LOJA,
        ],
      },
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
        why: "a função cria a pasta e conta que entrou, mas não entra",
        answer: [
          EDITOR,
          APELIDO,
          'echo \'novapasta() { mkdir -p "$1" && echo "agora em $1"; }\' >> ~/.bashrc',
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
        why: "`LOJA_URL` entrou num arquivo que é do sistema, e não num novo",
        answer: [
          EDITOR,
          APELIDO,
          FUNCAO,
          "echo 'export LOJA_URL=http://10.0.0.21' | sudo tee -a /etc/profile.d/01-locale-fix.sh",
        ],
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
  "qual-precisa-de-conversao": {
    accept: [{ answer: ["1", "3"] }],
    reject: [
      { why: "marca também o que foi convertido duas vezes", answer: ["1", "3", "5"] },
      { why: "confunde os pares de UTF-8 com Latin-1", answer: ["2", "4"] },
      { why: "marca o que não tem acento, igual nas duas tabelas", answer: ["1", "3", "6"] },
    ],
  },
  "converta-o-cadastro": {
    accept: [
      { answer: ["iso88591", "utf8", ">", "-bc"] },
      { answer: ["latin1", "UTF-8", "-o", "-tx1z"] },
      { answer: ["ISO-8859-1", "UTF-8", ">", "-t cx1"] },
    ],
    reject: [
      { why: "inverte a origem e o destino", answer: ["UTF-8", "ISO-8859-1", ">", "-c"] },
      { why: "`od -b` mostra os números, e não os caracteres", answer: ["L1", "UTF-8", ">", "-b"] },
    ],
  },
};
