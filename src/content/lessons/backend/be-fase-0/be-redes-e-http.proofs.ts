import type { LessonProofs } from "../../proofs";

const DIAGNOSTICO = "printf 'A dns\\nB rota\\nC conexao\\nD proxy\\nE tls\\n' > ~/diagnostico.txt";

export const proofs: LessonProofs = {
  "onde-foi-que-parou": {
    accept: [
      { answer: ["sudo systemctl start pagamentos", DIAGNOSTICO] },
      // Uma linha por vez, fora de ordem, com acento e dois pontos.
      {
        answer: [
          "echo 'E: TLS' > diagnostico.txt",
          "echo 'C: conexão' >> diagnostico.txt",
          "echo 'A: DNS' >> diagnostico.txt",
          "echo 'b - rota' >> diagnostico.txt",
          "echo 'D proxy ' >> diagnostico.txt",
          "sudo systemctl restart pagamentos",
        ],
      },
      {
        answer: [
          "cat > ~/diagnostico.txt <<'FIM'",
          "A dns",
          "B dns",
          "C conexao",
          "D proxy",
          "E tls",
          "FIM",
          "sed -i 's/^B dns/B rota/' ~/diagnostico.txt",
          "sudo systemctl enable --now pagamentos",
        ],
      },
    ],
    reject: [
      { why: "o D continua em 502", answer: [DIAGNOSTICO] },
      {
        why: "outro programa ocupa a 9090, e o serviço segue parado",
        answer: [
          DIAGNOSTICO,
          "cd /srv/http/9090",
          "python3 -m http.server 9090 --bind 127.0.0.1 &",
        ],
      },
      {
        why: "consertou o D e não escreveu o diagnóstico",
        answer: ["sudo systemctl start pagamentos"],
      },
      {
        why: "culpa a rota pelo 502",
        answer: [
          "sudo systemctl start pagamentos",
          "printf 'A dns\\nB rota\\nC conexao\\nD rota\\nE tls\\n' > ~/diagnostico.txt",
        ],
      },
      {
        why: "chuta todas as camadas para cada letra",
        answer: [
          "sudo systemctl start pagamentos",
          'for l in A B C D E; do for c in dns conexao tls rota proxy; do echo "$l $c"; done; done > ~/diagnostico.txt',
        ],
      },
      {
        why: "trocou conexão por DNS no C",
        answer: [
          "sudo systemctl start pagamentos",
          "printf 'A dns\\nB rota\\nC dns\\nD proxy\\nE tls\\n' > ~/diagnostico.txt",
        ],
      },
    ],
  },
  "a-cobranca-que-nao-se-repete": {
    accept: [
      // Lista de esperas no lugar da conta, e parada pelo conjunto.
      {
        answer:
          "PASSAGEIRAS = {None, 429, 502, 503, 504}\n\ndef cobrar(pedido, enviar, esperar):\n    status = enviar(pedido, pedido)\n    for segundos in [1, 2, 4]:\n        if status not in PASSAGEIRAS:\n            break\n        esperar(segundos)\n        status = enviar(pedido, pedido)\n    return status\n",
      },
      // `while` com contador e chave guardada por pedido.
      {
        answer:
          "import uuid\n\nchaves = {}\n\ndef cobrar(pedido, enviar, esperar):\n    if pedido not in chaves:\n        chaves[pedido] = str(uuid.uuid4())\n    feitas = 0\n    while True:\n        status = enviar(pedido, chaves[pedido])\n        feitas += 1\n        passageira = status is None or status == 429 or 502 <= status <= 504\n        if not passageira or feitas == 4:\n            return status\n        esperar(2 ** (feitas - 1))\n",
      },
    ],
    reject: [
      {
        why: "a chave continua mudando a cada tentativa",
        swap: [
          [
            'chave = f"pagamento-{pedido}"\n    espera = 1\n    for tentativa in range(4):\n',
            'espera = 1\n    for tentativa in range(4):\n        chave = f"pagamento-{pedido}-{tentativa}"\n',
          ],
        ],
      },
      {
        why: "a mesma chave para todos os pedidos",
        swap: [['f"pagamento-{pedido}"', '"pagamento"']],
      },
      { why: "sem chave nenhuma", swap: [['f"pagamento-{pedido}"', "None"]] },
      {
        why: "insiste em qualquer erro, até no cartão recusado",
        swap: [["status is not None and status not in [429, 502, 503, 504]", "status == 201"]],
      },
      {
        why: "repete todo erro da casa dos 500",
        swap: [["status not in [429, 502, 503, 504]", "status != 429 and status < 500"]],
      },
      { why: "espera depois da última tentativa", swap: [["if tentativa < 3:", "if True:"]] },
      { why: "não espera entre as tentativas", swap: [["esperar(espera)", "pass"]] },
      { why: "espera sempre o mesmo tempo", swap: [["espera * 2", "1"]] },
      { why: "não repete quando a resposta se perde", swap: [["status is not None and ", ""]] },
      { why: "tenta três vezes", swap: [["range(4)", "range(3)"]] },
    ],
  },
};
