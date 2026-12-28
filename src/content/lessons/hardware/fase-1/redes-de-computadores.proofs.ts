import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "o-preco-do-envelope": {
    accept: [{ answer: "3894" }, { answer: "3.894 bytes" }],
    reject: [
      { why: "esqueceu que ainda sobra um cabeçalho", answer: "3960" },
      { why: "respondeu quanto passa a ir ao ar", answer: "486" },
      { why: "respondeu quanto ia antes", answer: "4380" },
    ],
  },
  "por-quem-o-arp-pergunta": {
    accept: [
      // Na mão, com a máscara em bits.
      {
        answer: `def pergunta(meu, destino, gateway):
    ip, bits = meu.split("/")
    def numero(x):
        a, b, c, d = map(int, x.split("."))
        return a << 24 | b << 16 | c << 8 | d
    fora = 32 - int(bits)
    return destino if numero(ip) >> fora == numero(destino) >> fora else gateway
`,
      },
      {
        swap: [["ipaddress.ip_interface(meu).network", "ipaddress.ip_network(meu, strict=False)"]],
      },
    ],
    reject: [
      {
        why: "trata toda rede como /24",
        swap: [
          [
            "ipaddress.ip_interface(meu).network",
            'ipaddress.ip_network(meu.split("/")[0] + "/24", strict=False)',
          ],
        ],
      },
      {
        why: "trata toda rede como /26",
        swap: [
          [
            "ipaddress.ip_interface(meu).network",
            'ipaddress.ip_network(meu.split("/")[0] + "/26", strict=False)',
          ],
        ],
      },
      {
        why: "pergunta sempre pelo destino, mesmo fora da rede",
        swap: [["return gateway", "return gateway or destino"]],
      },
    ],
  },
  "siga-a-tabela": {
    accept: [{ answer: ["eth0", "192.168.50.2", "192.168.10.1"] }],
    reject: [
      {
        why: "parou na primeira linha que serve, e não na mais específica",
        answer: ["eth0", "192.168.10.5", "192.168.10.1"],
      },
      {
        why: "mandou a rede dos sensores pelo Wi-Fi",
        answer: ["wlan0", "192.168.50.2", "192.168.10.1"],
      },
      {
        why: "mandou a internet pela rede dos sensores",
        answer: ["eth0", "192.168.50.2", "192.168.50.2"],
      },
    ],
  },
  "leia-a-captura": {
    accept: [{ answer: ["15", "4", "9"] }],
    reject: [
      { why: "marcou o envio original, e não a repetição", answer: ["4", "8", "15"] },
      { why: "marcou o encerramento do Pi", answer: ["4", "9", "16"] },
      { why: "marcou o pedido, e não o aceite", answer: ["3", "9", "15"] },
    ],
  },
  "o-servidor-do-pi": {
    accept: [{ answer: ["bind", "listen", "accept", "recv"] }],
    reject: [
      { why: "usou o papel do cliente", answer: ["connect", "listen", "accept", "recv"] },
      { why: "trocou a ordem de atender e aceitar", answer: ["bind", "accept", "listen", "recv"] },
      { why: "manda em vez de receber", answer: ["bind", "listen", "accept", "send"] },
    ],
  },
  "feche-o-que-sobra": {
    accept: [
      {
        answer: [
          "echo -e 'ESCUTA=127.0.0.1\\nPORTA=8081' | sudo tee /etc/bancada/manutencao.conf",
          "sudo systemctl restart manutencao.service",
          "sudo ufw limit 22/tcp",
          "sudo ufw --force enable",
          "sudo ufw allow proto tcp from 192.168.56.64/26 to any port 8080",
        ],
      },
      // Sem dizer o protocolo e com o firewall ligado por último.
      {
        answer: [
          "sudo sed -i 's/^ESCUTA=.*/ESCUTA=127.0.0.1/' /etc/bancada/manutencao.conf",
          "sudo systemctl restart manutencao",
          "sudo ufw allow ssh",
          "sudo ufw allow from 192.168.56.64/26 to any port 8080",
          "sudo ufw --force enable",
        ],
      },
      // SSH só para a rede da bancada, e a regra da 8080 com o endereço de destino.
      {
        answer: [
          "sudo sed -i 's/0.0.0.0/127.0.0.1/' /etc/bancada/manutencao.conf",
          "sudo systemctl restart manutencao",
          "sudo ufw allow from 192.168.56.0/24 to any port 22 proto tcp",
          "sudo ufw allow from 192.168.56.64/26 to 192.168.56.10 port 8080 proto tcp",
          "sudo ufw deny 8081",
          "sudo ufw --force enable",
        ],
      },
      // O ufw guarda a rede, mesmo escrita com outro endereço do bloco. A regra pode citar a placa.
      {
        answer: [
          "sudo sed -i 's/0.0.0.0/localhost/' /etc/bancada/manutencao.conf",
          "sudo systemctl restart manutencao",
          "sudo ufw allow 22",
          "sudo ufw allow in on eth0 from 192.168.56.65/26 to any port 8080 proto tcp",
          "sudo ufw --force enable",
        ],
      },
    ],
    reject: [
      {
        why: "mudou o arquivo e não reiniciou o serviço",
        answer: [
          "sudo sed -i 's/0.0.0.0/127.0.0.1/' /etc/bancada/manutencao.conf",
          "sudo ufw allow OpenSSH",
          "sudo ufw allow from 192.168.56.64/26 to any port 8080 proto tcp",
          "sudo ufw --force enable",
        ],
      },
      {
        why: "abriu a 8080 para a rede inteira",
        answer: [
          "sudo sed -i 's/0.0.0.0/127.0.0.1/' /etc/bancada/manutencao.conf",
          "sudo systemctl restart manutencao",
          "sudo ufw allow OpenSSH",
          "sudo ufw allow from 192.168.56.0/24 to any port 8080 proto tcp",
          "sudo ufw --force enable",
        ],
      },
      {
        why: "abriu tudo para a rede inteira, além da regra certa",
        answer: [
          "sudo sed -i 's/0.0.0.0/127.0.0.1/' /etc/bancada/manutencao.conf",
          "sudo systemctl restart manutencao",
          "sudo ufw allow OpenSSH",
          "sudo ufw allow from 192.168.56.64/26 to any port 8080 proto tcp",
          "sudo ufw allow from 192.168.56.0/24",
          "sudo ufw --force enable",
        ],
      },
      {
        why: "abriu uma faixa de portas que passa pela 8080",
        answer: [
          "sudo sed -i 's/0.0.0.0/127.0.0.1/' /etc/bancada/manutencao.conf",
          "sudo systemctl restart manutencao",
          "sudo ufw allow OpenSSH",
          "sudo ufw allow from 192.168.56.64/26 to any port 8080 proto tcp",
          "sudo ufw allow 8000:8100/tcp",
          "sudo ufw --force enable",
        ],
      },
      {
        why: "fechou a porta para todos antes de liberar, e a primeira regra é a que vale",
        answer: [
          "sudo sed -i 's/0.0.0.0/127.0.0.1/' /etc/bancada/manutencao.conf",
          "sudo systemctl restart manutencao",
          "sudo ufw allow OpenSSH",
          "sudo ufw deny 8080/tcp",
          "sudo ufw allow from 192.168.56.64/26 to any port 8080 proto tcp",
          "sudo ufw --force enable",
        ],
      },
      {
        why: "liberou só metade do bloco",
        answer: [
          "sudo sed -i 's/0.0.0.0/127.0.0.1/' /etc/bancada/manutencao.conf",
          "sudo systemctl restart manutencao",
          "sudo ufw allow OpenSSH",
          "sudo ufw allow from 192.168.56.64/27 to any port 8080 proto tcp",
          "sudo ufw --force enable",
        ],
      },
      {
        why: "deixou também uma regra que abre a 8080 para todos",
        answer: [
          "sudo sed -i 's/0.0.0.0/127.0.0.1/' /etc/bancada/manutencao.conf",
          "sudo systemctl restart manutencao",
          "sudo ufw allow OpenSSH",
          "sudo ufw allow 8080/tcp",
          "sudo ufw allow from 192.168.56.64/26 to any port 8080 proto tcp",
          "sudo ufw --force enable",
        ],
      },
      {
        why: "ligou o firewall sem liberar o SSH",
        answer: [
          "sudo sed -i 's/0.0.0.0/127.0.0.1/' /etc/bancada/manutencao.conf",
          "sudo systemctl restart manutencao",
          "sudo ufw allow from 192.168.56.64/26 to any port 8080 proto tcp",
          "sudo ufw --force enable",
        ],
      },
      {
        why: "parou a manutenção em vez de restringir",
        answer: [
          "sudo systemctl stop manutencao",
          "sudo ufw allow OpenSSH",
          "sudo ufw allow from 192.168.56.64/26 to any port 8080 proto tcp",
          "sudo ufw --force enable",
        ],
      },
    ],
  },
  "mensagens-inteiras": {
    accept: [
      // Lê uma quantidade exata por vez.
      {
        answer: `def mensagens(recebe):
    resto = bytearray()
    acabou = False

    def exatos(n):
        nonlocal acabou
        while len(resto) < n and not acabou:
            p = recebe()
            if p:
                resto.extend(p)
            else:
                acabou = True
        if len(resto) < n:
            if n == 2 and not resto:
                return None
            raise ConnectionError
        saida = bytes(resto[:n])
        del resto[:n]
        return saida

    lista = []
    while (cab := exatos(2)) is not None:
        n = cab[0] << 8 | cab[1]
        if n > 1024:
            raise ValueError(n)
        lista.append(exatos(n))
    return lista
`,
      },
      // Uma máquina de estados, byte a byte.
      {
        answer: `import struct

def mensagens(recebe):
    out, cab, corpo, falta = [], b"", b"", None
    while (p := recebe()) != b"":
        for x in p:
            if falta is None:
                cab += bytes([x])
                if len(cab) < 2:
                    continue
                (falta,) = struct.unpack(">H", cab)
                if falta > 1024:
                    raise ValueError("grande demais")
            else:
                corpo += bytes([x])
                falta -= 1
            if falta == 0:
                out.append(corpo)
                cab, corpo, falta = b"", b"", None
    if cab:
        raise ConnectionError("cortada")
    return out
`,
      },
    ],
    reject: [
      {
        why: "tira só uma mensagem de cada pedaço",
        swap: [
          ["while len(guardado) >= 2:", "if len(guardado) >= 2:"],
          ["                break\n", "                continue\n"],
        ],
      },
      {
        why: "lê o tamanho com o byte menos significativo primeiro",
        swap: [['"big"', '"little"']],
      },
      {
        why: "devolve o que deu e esconde o corte",
        swap: [['raise ConnectionError("a conexão acabou no meio de uma mensagem")', "pass"]],
      },
      {
        why: "só confere o limite depois de receber tudo",
        swap: [
          [
            '            if tamanho > 1024:\n                raise ValueError(f"mensagem de {tamanho} bytes")\n            if len(guardado) < 2 + tamanho:\n                break\n',
            '            if len(guardado) < 2 + tamanho:\n                break\n            if tamanho > 1024:\n                raise ValueError(f"mensagem de {tamanho} bytes")\n',
          ],
        ],
      },
      {
        why: "põe o limite mais alto do que o pedido",
        swap: [["tamanho > 1024", "tamanho > 1500"]],
      },
      { why: "recusa a mensagem de 1.024 bytes", swap: [["tamanho > 1024", "tamanho >= 1024"]] },
      {
        why: "joga fora a mensagem vazia",
        swap: [
          [
            "            prontas.append(guardado[2:2 + tamanho])",
            "            if tamanho:\n                prontas.append(guardado[2:2 + tamanho])",
          ],
        ],
      },
    ],
  },
};
