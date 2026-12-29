import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "rd-tr-comandos-de-leitura": {
    accept: [{ answer: ["ss", "netcat", "curl", "dig"] }],
    reject: [
      { why: "trocou dig por ping", answer: ["ss", "nc", "curl", "ping"] },
      { why: "trocou ss por ip", answer: ["ip", "nc", "curl", "dig"] },
    ],
  },
  "rd-tr-retrato-da-maquina": {
    accept: [
      {
        answer: [
          "cat > ~/retrato.txt <<'FIM'\nDNS=192.168.56.1\nGATEWAY=192.168.56.1\nIPV4=192.168.56.10/24\nIFACE=eth0\nFIM",
        ],
      },
    ],
    reject: [
      {
        why: "esqueceu o prefixo /24 no endereço IPv4",
        answer: [
          "printf 'IFACE=eth0\\nIPV4=192.168.56.10\\nGATEWAY=192.168.56.1\\nDNS=192.168.56.1\\n' > ~/retrato.txt",
        ],
      },
      {
        why: "colocou a interface lo em vez de eth0",
        answer: [
          "printf 'IFACE=lo\\nIPV4=127.0.0.1/8\\nGATEWAY=192.168.56.1\\nDNS=192.168.56.1\\n' > ~/retrato.txt",
        ],
      },
      {
        why: "colocou o stub 127.0.0.53 em vez do DNS da interface eth0",
        answer: [
          "printf 'IFACE=eth0\\nIPV4=192.168.56.10/24\\nGATEWAY=192.168.56.1\\nDNS=127.0.0.53\\n' > ~/retrato.txt",
        ],
      },
      {
        why: "adicionou linha extra no arquivo",
        answer: [
          "printf 'IFACE=eth0\\nIPV4=192.168.56.10/24\\nGATEWAY=192.168.56.1\\nDNS=192.168.56.1\\nEXTRA=1\\n' > ~/retrato.txt",
        ],
      },
    ],
  },
  "rd-tr-auditoria-de-portas": {
    accept: [
      {
        answer: [
          "echo SOMENTE_LOCAL=8080 > ~/portas.txt",
          "echo EXPOSTA_REDE=8443 >> ~/portas.txt",
          "echo HTTP_EXPOSTA=$(curl -so /dev/null -w '%{http_code}' http://127.0.0.1:8443) >> ~/portas.txt",
        ],
      },
    ],
    reject: [
      {
        why: "inverteu a porta local com a porta exposta",
        answer: [
          "printf 'SOMENTE_LOCAL=8443\\nEXPOSTA_REDE=8080\\nHTTP_EXPOSTA=200\\n' > ~/portas.txt",
        ],
      },
      {
        why: "colocou a porta do SSH (22) como porta web exposta",
        answer: [
          "printf 'SOMENTE_LOCAL=8080\\nEXPOSTA_REDE=22\\nHTTP_EXPOSTA=200\\n' > ~/portas.txt",
        ],
      },
      {
        why: "deixou linhas extras no arquivo",
        answer: [
          "printf 'SOMENTE_LOCAL=8080\\nEXPOSTA_REDE=8443\\nHTTP_EXPOSTA=200\\nOK=sim\\n' > ~/portas.txt",
        ],
      },
    ],
  },
  "rd-tr-laboratorio-interface-e-rota": {
    accept: [
      {
        answer: [
          "sudo ip link add name lab0 type dummy",
          "sudo ip link set dev lab0 up",
          "sudo ip addr add 10.40.99.10/24 dev lab0",
          "sudo ip route add 10.42.10.0/24 via 192.168.56.1 dev eth0",
          "cat > ~/check-rede.txt <<'FIM'\nPORTA_8080=200\nROTA_FAROL=192.168.56.1\nLAB0_IP=10.40.99.10/24\nFIM",
        ],
      },
    ],
    reject: [
      {
        why: "criou lab0 e adicionou IP mas esqueceu de colocar lab0 em estado UP",
        answer: [
          "sudo ip link add lab0 type dummy",
          "sudo ip addr add 10.40.99.10/24 dev lab0",
          "sudo ip route add 10.42.10.0/24 via 192.168.56.1 dev eth0",
          "printf 'LAB0_IP=10.40.99.10/24\\nROTA_FAROL=192.168.56.1\\nPORTA_8080=200\\n' > ~/check-rede.txt",
        ],
      },
      {
        why: "preencheu o arquivo no chute sem criar a interface nem a rota",
        answer: [
          "printf 'LAB0_IP=10.40.99.10/24\\nROTA_FAROL=192.168.56.1\\nPORTA_8080=200\\n' > ~/check-rede.txt",
        ],
      },
      {
        why: "criou lab0 mas esqueceu a rota para 10.42.10.0/24",
        answer: [
          "sudo ip link add lab0 type dummy",
          "sudo ip addr add 10.40.99.10/24 dev lab0",
          "sudo ip link set lab0 up",
          "printf 'LAB0_IP=10.40.99.10/24\\nROTA_FAROL=192.168.56.1\\nPORTA_8080=200\\n' > ~/check-rede.txt",
        ],
      },
      {
        why: "apagou a rota default ao configurar a rota nova",
        answer: [
          "sudo ip link add lab0 type dummy",
          "sudo ip addr add 10.40.99.10/24 dev lab0",
          "sudo ip link set lab0 up",
          "sudo ip route del default",
          "sudo ip route add 10.42.10.0/24 via 192.168.56.1 dev eth0",
          "printf 'LAB0_IP=10.40.99.10/24\\nROTA_FAROL=192.168.56.1\\nPORTA_8080=200\\n' > ~/check-rede.txt",
        ],
      },
    ],
  },
};
