import type { LessonProofs } from "../../proofs";

/** Escreve o script e o deixa pronto para os objetivos. */
const script = (...linhas: string[]) => [
  "cat > ~/diagnostico.sh <<'FIM'",
  "#!/bin/bash",
  ...linhas,
  "FIM",
];
const ARGUMENTOS = 'if [ $# -ne 2 ]; then echo "uso: porta log" >&2; exit 1; fi';
const ARQUIVO = 'if [ ! -r "$2" ]; then echo "não li $2" >&2; exit 1; fi';
const PORTA =
  'if [ -n "$(ss -Hltn "sport = :$1")" ]; then echo "porta $1: ocupada"; else echo "porta $1: livre"; fi';
const FIM = 'tail -n 5 "$2"';

export const proofs: LessonProofs = {
  "o-que-mais-quebra": {
    accept: [
      {
        answer: [
          "awk '$3 == \"ERROR\"' log/app.log | cut -d ' ' -f 4- | sort | uniq -c | sort -k1,1nr > /home/ana/erros.txt",
        ],
      },
      {
        answer: [
          "cd log",
          "grep -w ERROR app.log | sed 's/.* ERROR //' | sort | uniq -c > ../tmp.txt",
          "sort -rn ../tmp.txt > ~/erros.txt",
        ],
      },
      // Quem começou com um arquivo de outra tentativa.
      {
        answer: [
          "grep ERROR log/app.log > ~/erros.txt",
          "grep ' ERROR ' log/app.log | cut -d' ' -f4- | sort | uniq -c | sort -rn > ~/erros.txt",
        ],
      },
    ],
    reject: [
      {
        why: "o livro TERROR NA SERRA entra na conta",
        answer: [
          "grep ERROR log/app.log | cut -d' ' -f4- | sort | uniq -c | sort -rn > ~/erros.txt",
        ],
      },
      {
        why: "sem `sort` antes, o `uniq` conta errado",
        answer: ["grep ' ERROR ' log/app.log | cut -d' ' -f4- | uniq -c | sort -rn > ~/erros.txt"],
      },
      {
        why: "a data continua nas linhas",
        answer: ["grep ' ERROR ' log/app.log | sort | uniq -c | sort -rn > ~/erros.txt"],
      },
      {
        why: "a menos frequente vem primeiro",
        answer: [
          "grep ' ERROR ' log/app.log | cut -d' ' -f4- | sort | uniq -c | sort -n > ~/erros.txt",
        ],
      },
      {
        why: "o resultado ficou na tela",
        answer: ["grep ' ERROR ' log/app.log | cut -d' ' -f4- | sort | uniq -c | sort -rn"],
      },
      {
        why: "aviso e informação também entraram",
        answer: ["cut -d' ' -f4- log/app.log | sort | uniq -c | sort -rn > ~/erros.txt"],
      },
    ],
  },
  "a-porta-ocupada": {
    accept: [
      { answer: ["kill -TERM 2300", "sleep 2", "./iniciar.sh"] },
      { answer: ["sudo systemctl stop pedidos-antigo", "./iniciar.sh"] },
      { answer: ["kill -15 $(pgrep -f rodar.sh)", "ls", "bash iniciar.sh"] },
      { answer: ["fuser -k -TERM 8080/tcp", "sleep 1", "./iniciar.sh"] },
    ],
    reject: [
      { why: "o `-9` perdeu os pedidos", answer: ["kill -9 2300", "./iniciar.sh"] },
      {
        why: "`fuser -k` sozinho também mata sem avisar",
        answer: ["fuser -k 8080/tcp", "./iniciar.sh"],
      },
      { why: "a versão nova não foi iniciada", answer: ["kill 2300"] },
      { why: "a porta continua ocupada", answer: ["./iniciar.sh"] },
    ],
  },
  "duas-recusas-seguidas": {
    accept: [
      { answer: ["sudo chown ana:ana /var/log/pedidos", "BANCO_SENHA=azul-42 ./iniciar.sh"] },
      {
        answer: [
          "BANCO_SENHA=azul-42",
          "export BANCO_SENHA",
          "sudo chgrp ana /var/log/pedidos",
          "sudo chmod 775 /var/log/pedidos",
          "./iniciar.sh",
        ],
      },
      {
        answer: [
          "export BANCO_SENHA=azul-42",
          "sudo setfacl -m u:ana:rwx /var/log/pedidos",
          "./iniciar.sh",
        ],
      },
      // Tentou com sudo, percebeu e refez.
      {
        answer: [
          "sudo BANCO_SENHA=azul-42 ./iniciar.sh",
          "sudo rm /var/log/pedidos/app.log",
          "sudo chown ana /var/log/pedidos",
          "BANCO_SENHA=azul-42 ./iniciar.sh",
        ],
      },
    ],
    reject: [
      {
        why: "a pasta ficou aberta para todos",
        answer: [
          "export BANCO_SENHA=azul-42",
          "sudo chmod -R 777 /var/log/pedidos",
          "./iniciar.sh",
        ],
      },
      { why: "a API rodou como root", answer: ["sudo BANCO_SENHA=azul-42 ./iniciar.sh"] },
      {
        why: "a senha é outra, e o banco recusa",
        answer: ["export BANCO_SENHA=qualquer", "sudo chown ana /var/log/pedidos", "./iniciar.sh"],
      },
      {
        why: "sem `export`, o script não recebe a variável",
        answer: ["BANCO_SENHA=azul-42", "sudo chown ana /var/log/pedidos", "./iniciar.sh"],
      },
      {
        why: "a senha foi parar dentro do script",
        answer: [
          "sed -i 's/^set .*/&\\nBANCO_SENHA=azul-42/' iniciar.sh",
          "sudo chown ana /var/log/pedidos",
          "./iniciar.sh",
        ],
      },
      {
        why: "o log foi desviado para outro lugar",
        answer: [
          "export BANCO_SENHA=azul-42",
          "sed -i 's|/var/log/pedidos|/home/ana|' iniciar.sh",
          "./iniciar.sh",
        ],
      },
    ],
  },
  "diagnostico-em-um-comando": {
    accept: [
      { answer: script(ARGUMENTOS, ARQUIVO, PORTA, FIM) },
      // Outra forma de contar, de conferir e de perguntar pela porta; `exit 2` também é falha.
      {
        answer: script(
          "set -eu",
          'if (( $# != 2 )); then echo "Faltam a porta e o log" 1>&2; exit 2; fi',
          'p="$1"; arquivo="$2"',
          '[[ -f "$arquivo" ]] || { echo "Log não encontrado: $arquivo" >&2; exit 3; }',
          "estado=livre",
          'if ss -ltn | grep -qE ":$p[[:space:]]"; then estado=ocupada; fi',
          'echo "Porta $p: $estado"',
          'echo "--- últimas linhas ---"',
          'tail -5 "$arquivo"',
        ),
      },
      {
        answer: script(
          'if [ -z "$1" ] || [ -z "$2" ] || [ $# -gt 2 ]; then echo \'uso\' >&2; exit 1; fi',
          ARQUIVO,
          'n=$(ss -Hltn "sport = :$1" | wc -l)',
          'if [ "$n" -gt 0 ]; then echo "porta $1: ocupada"; else echo "porta $1: livre"; fi',
          'tail -n 5 -- "$2"',
        ),
      },
    ],
    reject: [
      {
        why: "a 80 se confunde com a 8080",
        answer: script(
          ARGUMENTOS,
          ARQUIVO,
          'if ss -ltn | grep -q "$1"; then echo "porta $1: ocupada"; else echo "porta $1: livre"; fi',
          FIM,
        ),
      },
      {
        why: "sem aspas, o nome com espaço quebra",
        answer: script(ARGUMENTOS, ARQUIVO, PORTA, "tail -n 5 $2"),
      },
      {
        why: "mostra 10 linhas, o padrão do `tail`",
        answer: script(ARGUMENTOS, ARQUIVO, PORTA, 'tail "$2"'),
      },
      {
        why: "o log sai antes da linha da porta",
        answer: script(ARGUMENTOS, ARQUIVO, FIM, PORTA),
      },
      {
        why: "os argumentos não são conferidos",
        answer: script(PORTA, FIM),
      },
      {
        why: "um argumento a mais passa",
        answer: script('if [ $# -lt 2 ]; then echo "uso" >&2; exit 1; fi', ARQUIVO, PORTA, FIM),
      },
      {
        why: "a mensagem de uso sai pela saída normal",
        answer: script(
          'if [ $# -ne 2 ]; then echo "uso: porta log"; exit 1; fi',
          ARQUIVO,
          PORTA,
          FIM,
        ),
      },
      {
        why: "avisa que faltou argumento, mas termina com código 0",
        answer: script(
          'if [ $# -ne 2 ]; then echo "uso: porta log" >&2; exit 0; fi',
          ARQUIVO,
          PORTA,
          FIM,
        ),
      },
      {
        why: "o log que não existe só falha depois de responder sobre a porta",
        answer: script("set -euo pipefail", ARGUMENTOS, PORTA, FIM),
      },
      {
        why: "a resposta é sempre a mesma",
        answer: script(ARGUMENTOS, ARQUIVO, 'echo "porta $1: ocupada"', FIM),
      },
    ],
  },
};
