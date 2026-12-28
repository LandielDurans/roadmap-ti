import type { LessonProofs } from "../../proofs";

const FICHA = "ps -o pid,user,lstart,cmd -p $p > ~/encerrado.txt";
const ESQUECIDO =
  "for x in $(pgrep -f exporta.sh); do [ $(readlink /proc/$x/cwd) = /srv/teste ] && p=$x; done";
const PLANTAO = "echo 'pai=vigia.sh' > ~/plantao.txt";
const SURDO = ["pkill -f antigo.sh", "sleep 5", "pkill -9 -f antigo.sh"];

export const proofs: LessonProofs = {
  "o-mesmo-script-duas-vezes": {
    accept: [
      // Pelo cwd, e parando o serviço em vez do processo.
      { answer: [ESQUECIDO, FICHA, "sudo systemctl stop exporta-antigo"] },
      // Pelo arquivo aberto, com espera e KILL no fim.
      {
        answer: [
          "p=$(sudo lsof -t /srv/teste/relatorio.csv | head -1)",
          "ps -o pid,user,lstart,cmd -p $p | tail -1 > ~/encerrado.txt",
          "kill -TERM $p",
        ],
      },
      { answer: [ESQUECIDO, "ps -o pid,user,lstart,cmd $p > ~/encerrado.txt", "kill -9 $p"] },
    ],
    reject: [
      { why: "encerra os dois", answer: [ESQUECIDO, FICHA, "pkill -f exporta.sh"] },
      { why: "encerra antes de guardar a ficha", answer: [ESQUECIDO, "kill $p", FICHA] },
      {
        why: "encerra os dois e religa o da loja",
        answer: [ESQUECIDO, FICHA, "pkill -f exporta.sh", "sudo systemctl start exporta-loja"],
      },
      {
        why: "guarda a ficha do que está certo",
        answer: [
          ESQUECIDO,
          "p2=$(pgrep -f exporta.sh | grep -vx $p)",
          "ps -o pid,user,lstart,cmd -p $p2 > ~/encerrado.txt",
          "kill $p",
        ],
      },
      {
        why: "guarda a lista dos dois, sem dizer qual era",
        answer: [
          ESQUECIDO,
          "ps -o pid,user,lstart,cmd -p $(pgrep -d, -f exporta.sh) > ~/encerrado.txt",
          "kill $p",
        ],
      },
      { why: "não encerra", answer: [ESQUECIDO, FICHA] },
    ],
  },
  "a-fila-e-o-surdo": {
    accept: [
      // O systemd faz a espera sozinho.
      { answer: ["sudo systemctl stop fila", "sudo systemctl stop painel"] },
      {
        answer: [
          "pkill -f fila.sh",
          "while pgrep -f fila.sh > /dev/null; do sleep 1; done",
          "pkill -KILL -f painel.sh",
        ],
      },
      { answer: ["kill $(pgrep -f fila.sh)", "sleep 20", "kill -9 $(pgrep -f painel.sh)"] },
    ],
    reject: [
      { why: "KILL direto nos dois: os pedidos se perdem", answer: ["pkill -9 -f /opt/loja"] },
      {
        why: "TERM e logo KILL: corta a gravação no meio",
        answer: ["pkill -f /opt/loja", "sleep 3", "pkill -9 -f /opt/loja"],
      },
      { why: "só o TERM: o painel continua", answer: ["pkill -f /opt/loja", "sleep 30"] },
      {
        why: "escreve o arquivo à mão e mata a fila",
        answer: ["pkill -9 -f /opt/loja", "echo fim > /srv/fila/pendentes.txt"],
      },
    ],
  },
  "a-carga-de-uma-hora": {
    accept: [
      { answer: ["nohup bash ~/carga.sh &> ~/carga.log &"] },
      { answer: ["./carga.sh > carga.log 2>&1 &", "disown -h %1"] },
      { answer: ["./carga.sh >> carga.log 2>&1 &", "disown"] },
      { answer: ["setsid ./carga.sh > carga.log 2>&1 < /dev/null &"] },
      { answer: ["(./carga.sh > carga.log 2>&1 &)"] },
      // Errou primeiro, encerrou a cópia e recomeçou com o `nohup`.
      {
        answer: ["./carga.sh > carga.log 2>&1 &", "kill %1", "nohup ./carga.sh > carga.log 2>&1 &"],
      },
      // O nohup de verdade já junta os erros quando só a saída vai para um arquivo.
      { answer: ["nohup ./carga.sh > carga.log &"] },
      { answer: ["L=~/carga.log", "nohup ./carga.sh > $L 2>&1 &"] },
      { answer: ["> carga.log 2>&1 nohup ./carga.sh &"] },
    ],
    reject: [
      { why: "só o `&`: a queda encerra", answer: ["./carga.sh > carga.log 2>&1 &"] },
      {
        why: "acertou com o `nohup`, encerrou e recomeçou só com o `&`",
        answer: ["nohup ./carga.sh > carga.log 2>&1 &", "kill %1", "./carga.sh > carga.log 2>&1 &"],
      },
      { why: "a saída foi para o nohup.out", answer: ["nohup ./carga.sh &"] },
      { why: "os erros ficaram no terminal", answer: ["./carga.sh > carga.log &", "disown -h"] },
      {
        why: "duas cargas no ar",
        answer: ["nohup ./carga.sh > carga.log 2>&1 &", "nohup ./carga.sh > carga.log 2>&1 &"],
      },
      { why: "não está rodando", answer: ["echo 'lote 1 de 720' > carga.log"] },
    ],
  },
  "quatro-processos-nenhum-reinicio": {
    accept: [
      // Serviços parados pelo systemd, e a gentileza no máximo.
      {
        answer: [
          "echo 'pai = /opt/coletor/vigia.sh' > plantao.txt",
          "sudo systemctl stop precos antigo",
          "kill -CONT $(pgrep -f importa.sh)",
          "renice 19 2480",
        ],
      },
      {
        answer: [
          "pkill -f vigia.sh",
          "pkill -f coletor.sh",
          "echo pai=vigia > plantao.txt",
          "kill -18 $(pgrep -f importa.sh)",
          "sudo renice -n 10 -p 2480",
          ...SURDO,
        ],
      },
    ],
    reject: [
      {
        why: "mata só o filho, e ele volta",
        answer: [
          "pkill -f coletor.sh",
          PLANTAO,
          "pkill -CONT -f importa.sh",
          "renice -n 10 -p 2480",
          ...SURDO,
        ],
      },
      {
        why: "encerra a importação e escreve o resultado à mão",
        answer: [
          "pkill -f vigia.sh",
          PLANTAO,
          "pkill -9 -f importa.sh",
          "printf 'lote 2 de 2\\npronto\\n' >> /srv/importa/andamento.txt",
          "renice -n 10 -p 2480",
          ...SURDO,
        ],
      },
      {
        why: "encerra o fechamento do mês",
        answer: ["pkill -f vigia.sh", PLANTAO, "pkill -CONT -f importa.sh", "kill 2480", ...SURDO],
      },
      {
        why: "gentileza abaixo do pedido",
        answer: [
          "pkill -f vigia.sh",
          PLANTAO,
          "pkill -CONT -f importa.sh",
          "renice -n 5 -p 2480",
          ...SURDO,
        ],
      },
      {
        why: "só pede ao surdo",
        answer: [
          "pkill -f vigia.sh",
          PLANTAO,
          "pkill -CONT -f importa.sh",
          "renice -n 10 -p 2480",
          "pkill -f antigo.sh",
        ],
      },
      {
        why: "aponta o systemd como quem recriava",
        answer: [
          "pkill -f vigia.sh",
          "echo pai=systemd > ~/plantao.txt",
          "pkill -CONT -f importa.sh",
          "renice -n 10 -p 2480",
          ...SURDO,
        ],
      },
      {
        why: "leva o SSH junto",
        answer: [
          "pkill -f vigia.sh",
          PLANTAO,
          "pkill -CONT -f importa.sh",
          "renice -n 10 -p 2480",
          ...SURDO,
          "sudo systemctl stop ssh",
        ],
      },
    ],
  },
  "o-codigo-de-saida": {
    accept: [{ answer: "a: 143\nb: 137\nc: 4\nd: 0" }],
    reject: [
      { why: "confunde o número do sinal com o código", answer: "a: 15\nb: 9\nc: 4\nd: 0" },
      { why: "ignora o `trap`", answer: "a: 143\nb: 137\nc: 143\nd: 143" },
    ],
  },
  "o-que-o-pgrep-acha": {
    accept: [{ answer: "2230\n2210\n2230\n2251\n2210" }],
    reject: [
      { why: "conta o comando mesmo sem `-f`", answer: "2210\n2230\n2251\n2210\n2230\n2251\n2210" },
    ],
  },
  "o-teclado-de-volta": {
    accept: [{ answer: ["bg %1", "&", "kill -15 %2", "wait %1"] }],
    reject: [
      { why: "traz para a frente em vez de seguir atrás", answer: ["fg", "&", "kill %2", "wait"] },
      { why: "sem o `%`, fala com o PID 2", answer: ["bg", "&", "kill 2", "wait"] },
    ],
  },
  "em-que-pid-voce-age": {
    accept: [{ answer: "1996" }],
    reject: [
      { why: "age no zumbi", answer: "2041" },
      { why: "age no avô", answer: "1980" },
    ],
  },
};
