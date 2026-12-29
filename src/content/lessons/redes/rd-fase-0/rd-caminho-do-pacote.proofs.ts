import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "rd-cp-inspecao-do-salto": {
    accept: [
      {
        answer: [
          "cat > ~/salto.txt <<'FIM'\nINTERFACE=eth0\nMAC_GATEWAY=0A:00:27:00:00:00\nGATEWAY=192.168.56.1\nIP_DESTINO=192.0.2.80\nFIM",
        ],
      },
      {
        answer: [
          "echo IP_DESTINO=$(dig +short partituras.contratempo.example) > ~/salto.txt",
          "echo GATEWAY=192.168.56.1 >> ~/salto.txt",
          "echo MAC_GATEWAY=0a:00:27:00:00:00 >> ~/salto.txt",
          "echo INTERFACE=eth0 >> ~/salto.txt",
        ],
      },
    ],
    reject: [
      {
        why: "colocou o IP local da própria máquina em vez do gateway",
        answer: [
          "printf 'IP_DESTINO=192.0.2.80\\nGATEWAY=192.168.56.10\\nMAC_GATEWAY=0a:00:27:00:00:00\\nINTERFACE=eth0\\n' > ~/salto.txt",
        ],
      },
      {
        why: "colocou o MAC da placa eth0 em vez do MAC do gateway",
        answer: [
          "printf 'IP_DESTINO=192.0.2.80\\nGATEWAY=192.168.56.1\\nMAC_GATEWAY=52:54:00:8a:4c:10\\nINTERFACE=eth0\\n' > ~/salto.txt",
        ],
      },
      {
        why: "despejou a saída inteira dos comandos no arquivo",
        answer: [
          "printf 'IP_DESTINO=192.0.2.80\\nGATEWAY=192.168.56.1\\nMAC_GATEWAY=0a:00:27:00:00:00\\nINTERFACE=eth0\\n' > ~/salto.txt",
          "ip neigh >> ~/salto.txt",
        ],
      },
      {
        why: "esqueceu a linha da interface",
        answer: [
          "printf 'IP_DESTINO=192.0.2.80\\nGATEWAY=192.168.56.1\\nMAC_GATEWAY=0a:00:27:00:00:00\\n' > ~/salto.txt",
        ],
      },
    ],
  },
  "rd-cp-ttl-apos-saltos": {
    accept: [{ answer: "61" }],
    reject: [
      { why: "descontou também os dois switches", answer: "59" },
      { why: "achou que TTL não muda", answer: "64" },
    ],
  },
  "rd-cp-resumo-do-salto": {
    accept: [{ answer: ["dns", "roteador", "mac", "ttl", "ipv4"] }],
    reject: [
      { why: "trocou MAC por IP", answer: ["DNS", "gateway", "IP", "TTL", "MAC"] },
      { why: "errou o contador de saltos", answer: ["DNS", "gateway", "MAC", "RTT", "IP"] },
    ],
  },
  "rd-cp-caminho-quebrado-contratempo": {
    accept: [
      {
        answer: [
          "printf '127.0.0.1 localhost\\n127.0.1.1 lab\\n192.0.2.80 partituras.contratempo.example\\n' | sudo tee /etc/hosts",
          "echo 'IP=192.0.2.80' > ~/laudo.txt",
          "echo 'GATEWAY=192.168.56.1' >> ~/laudo.txt",
          "echo 'TTL=56' >> ~/laudo.txt",
          "echo 'HTTP=200' >> ~/laudo.txt",
        ],
      },
    ],
    reject: [
      {
        why: "apenas anexou o IP certo sem remover o IP errado que continuou na frente",
        answer: [
          "echo '192.0.2.80 partituras.contratempo.example' | sudo tee -a /etc/hosts",
          "printf 'IP=192.0.2.80\\nGATEWAY=192.168.56.1\\nTTL=56\\nHTTP=200\\n' > ~/laudo.txt",
        ],
      },
      {
        why: "apagou localhost ao sobrescrever /etc/hosts",
        answer: [
          "echo '192.0.2.80 partituras.contratempo.example' | sudo tee /etc/hosts",
          "printf 'IP=192.0.2.80\\nGATEWAY=192.168.56.1\\nTTL=56\\nHTTP=200\\n' > ~/laudo.txt",
        ],
      },
      {
        why: "preencheu o laudo no chute sem corrigir o /etc/hosts",
        answer: [
          "printf 'IP=192.0.2.80\\nGATEWAY=192.168.56.1\\nTTL=56\\nHTTP=200\\n' > ~/laudo.txt",
        ],
      },
      {
        why: "chutou TTL=64 em vez de ler o ping real",
        answer: [
          "sudo sed -i 's/198.51.100.99/192.0.2.80/' /etc/hosts",
          "printf 'IP=192.0.2.80\\nGATEWAY=192.168.56.1\\nTTL=64\\nHTTP=200\\n' > ~/laudo.txt",
        ],
      },
      {
        why: "despejou linhas extras no laudo",
        answer: [
          "sudo sed -i 's/198.51.100.99/192.0.2.80/' /etc/hosts",
          "printf 'IP=192.0.2.80\\nGATEWAY=192.168.56.1\\nTTL=56\\nHTTP=200\\nOBS=tudo ok\\n' > ~/laudo.txt",
        ],
      },
    ],
  },
};
