import type { LessonProofs } from "../../proofs";

const SSH = "sudo ufw allow from 10.20.0.0/24 to any port 22 proto tcp";
const TIRA_ESTACOES = "sudo ufw delete allow from 10.10.0.0/16";
const TIRA_SSH = "sudo ufw delete allow 22/tcp";
const ISOLA = "sudo ufw insert 1 deny from 10.30.0.66";
const DNS = "sudo ufw allow out to 10.30.0.10 port 53 proto udp";
const ESPELHO = "sudo ufw allow out to 10.30.0.15 port 443 proto tcp";
const COFRE = "sudo ufw allow out to 10.30.0.40 port 8400 proto tcp";
const FECHA_SAIDA = "sudo ufw default deny outgoing";
const CERTO = [SSH, TIRA_ESTACOES, TIRA_SSH, ISOLA, DNS, ESPELHO, COFRE, FECHA_SAIDA];
const sem = (...fora: string[]) => CERTO.filter((c) => !fora.includes(c));
/** O gabarito e mais uma regra, que abre o que ninguém pediu. */
const mais = (regra: string) => [...CERTO, `sudo ufw ${regra}`];
const troca = (de: string, ...para: string[]) => CERTO.flatMap((c) => (c === de ? para : [c]));

export const proofs: LessonProofs = {
  "o-servidor-que-ligou-para-fora": {
    accept: [{ answer: ["7", "8", "3", "4", "5"] }],
    reject: [
      { why: "vê só o endereço de fora", answer: ["3", "4", "5"] },
      { why: "marca também o cofre, que é da rotina", answer: ["3", "4", "5", "6", "7", "8"] },
    ],
  },
  "o-tunel-da-lia": {
    accept: [
      { answer: ["10.99.0.7/32", "10.30.0.20/32", "25", "10.99.0.7/32"] },
      { answer: ["10.99.0.7/24", "10.30.0.20", "25", "10.99.0.7"] },
    ],
    reject: [
      {
        why: "manda a internet inteira pelo túnel",
        answer: ["10.99.0.7/32", "0.0.0.0/0", "25", "10.99.0.7/32"],
      },
      {
        why: "deixa a chave da Lia usar qualquer endereço do túnel",
        answer: ["10.99.0.7/32", "10.30.0.20/32", "25", "10.99.0.0/24"],
      },
      {
        why: "libera a rede dos servidores inteira",
        answer: ["10.99.0.7/32", "10.30.0.0/24", "25", "10.99.0.7/32"],
      },
      {
        why: "troca os dois lados",
        answer: ["10.30.0.20/32", "10.99.0.7/32", "25", "10.30.0.20/32"],
      },
    ],
  },
  "um-firewall-com-memoria": {
    accept: [
      {
        answer: `import ipaddress as ip


def passa(pacote, regras, conexoes):
    a, pa, b, pb = pacote
    if {(a, pa, b, pb), (b, pb, a, pa)} & conexoes:
        return True
    acao = "barrar"
    for r in regras:
        if r["porta"] is not None and r["porta"] != pb:
            continue
        if ip.ip_address(a) not in ip.ip_network(r["de"]):
            continue
        if ip.ip_address(b) not in ip.ip_network(r["para"]):
            continue
        acao = r["acao"]
        break
    if acao == "aceitar":
        conexoes |= {pacote}
    return acao == "aceitar"
`,
      },
    ],
    reject: [
      {
        why: "aceita quando nenhuma regra casa",
        swap: [
          [
            "            return False\n    return False\n",
            "            return False\n    return True\n",
          ],
        ],
      },
      {
        why: "não tem memória: a resposta não volta",
        swap: [["    if pacote in conexoes or volta in conexoes:\n        return True\n", ""]],
      },
      {
        why: "só reconhece o sentido da ida",
        swap: [["pacote in conexoes or volta in conexoes", "pacote in conexoes"]],
      },
      {
        why: "não guarda a conexão aceita",
        swap: [["                conexoes.add(pacote)\n", ""]],
      },
      {
        why: "guarda até o que barrou",
        swap: [
          ["    for regra in regras:\n", "    conexoes.add(pacote)\n    for regra in regras:\n"],
          ["                conexoes.add(pacote)\n", ""],
        ],
      },
      {
        why: "a última regra que casa decide",
        swap: [["for regra in regras:", "for regra in reversed(regras):"]],
      },
      {
        why: "compara a porta de origem",
        swap: [["origem, _, destino, porta = pacote", "origem, porta, destino, _ = pacote"]],
      },
      {
        why: "ignora o destino",
        swap: [['        and ip_address(destino) in ip_network(regra["para"])\n', ""]],
      },
      {
        why: "porta `None` não casa com nada",
        swap: [['regra["porta"] in (None, porta)', 'regra["porta"] == porta']],
      },
      {
        why: "qualquer pacote de quem já conversou passa",
        swap: [
          [
            "pacote in conexoes or volta in conexoes",
            "pacote in conexoes or any(c[0] == destino and c[2] == origem for c in conexoes)",
          ],
        ],
      },
    ],
  },
  "regras-que-nao-fazem-nada": {
    accept: [
      {
        answer: `import ipaddress


def _rede(texto):
    return ipaddress.ip_network(texto)


def sem_efeito(regras):
    numeros = []
    for j in range(len(regras)):
        for i in range(j):
            a, b = regras[i], regras[j]
            mesma_porta = a["porta"] is None or a["porta"] == b["porta"]
            if mesma_porta and _rede(a["de"]).supernet_of(_rede(b["de"])) and _rede(a["para"]).supernet_of(_rede(b["para"])):
                numeros.append(j + 1)
                break
    return numeros


def largas(regras, publicas):
    return [
        n
        for n, r in enumerate(regras, 1)
        if r["acao"] == "aceitar"
        and (r["porta"] is None or (_rede(r["de"]).prefixlen == 0 and r["porta"] not in publicas))
    ]
`,
      },
    ],
    reject: [
      {
        why: "compara com todas, e não só com as anteriores",
        swap: [["regras[:i])", "regras if antes is not regra)"]],
      },
      {
        why: "compara só com a regra logo acima",
        swap: [["regras[:i])", "regras[max(0, i - 1) : i])"]],
      },
      { why: "cada regra cobre a si mesma", swap: [["regras[:i])", "regras[: i + 1])"]] },
      {
        why: "ignora a porta",
        swap: [['\n        and antes["porta"] in (None, depois["porta"])', ""]],
      },
      {
        why: "porta `None` da regra de baixo também conta como coberta",
        swap: [
          [
            'antes["porta"] in (None, depois["porta"])',
            '(antes["porta"] in (None, depois["porta"]) or depois["porta"] is None)',
          ],
        ],
      },
      {
        why: "olha só a origem",
        swap: [
          ['        and ip_network(depois["para"]).subnet_of(ip_network(antes["para"]))\n', ""],
        ],
      },
      {
        why: "basta as redes se tocarem",
        swap: [
          [
            'ip_network(depois["de"]).subnet_of(ip_network(antes["de"]))',
            'ip_network(depois["de"]).overlaps(ip_network(antes["de"]))',
          ],
        ],
      },
      {
        why: "só acusa quando a ação é a mesma",
        swap: [
          [
            'antes["porta"] in (None, depois["porta"])',
            'antes["porta"] in (None, depois["porta"]) and antes["acao"] == depois["acao"]',
          ],
        ],
      },
      { why: "conta a partir de zero", swap: [["        i + 1\n", "        i\n"]] },
      {
        why: "chama de larga a regra que barra",
        swap: [['        if regra["acao"] != "aceitar":\n            continue\n', ""]],
      },
      { why: "acusa também a porta pública", swap: [[' and regra["porta"] not in publicas', ""]] },
      {
        why: "não vê a regra de qualquer porta",
        swap: [['regra["porta"] is None or aberta', "aberta"]],
      },
    ],
  },
  "o-servidor-de-copias": {
    accept: [
      {
        // Começa do zero e troca a faixa por uma lista equivalente.
        answer: [
          "sudo ufw --force reset",
          "sudo ufw default deny incoming",
          "sudo ufw default deny outgoing",
          "sudo ufw reject from 10.30.0.66",
          "sudo ufw allow from 10.20.0.0/24 to any port 22",
          "sudo ufw allow from 10.30.0.0/24 to any port 8400 proto tcp",
          "sudo ufw allow out to 10.30.0.10 port 53",
          "sudo ufw allow out to 10.30.0.15 port 443 proto tcp",
          "sudo ufw allow out to 10.30.0.40 port 8400",
          "sudo ufw --force enable",
        ],
      },
      {
        // Apaga pelos números, de baixo para cima, e isola por porta.
        answer: [
          "sudo ufw --force delete 4",
          "sudo ufw --force delete 3",
          "sudo ufw --force delete 1",
          "sudo ufw limit from 10.20.0.0/24 to 10.30.0.20 port 22 proto tcp",
          "sudo ufw insert 1 deny from 10.30.0.66 to any port 8400 proto tcp",
          DNS,
          ESPELHO,
          COFRE,
          FECHA_SAIDA,
        ],
      },
      {
        // Barra as estações em vez de apagar a regra delas, e libera a própria máquina.
        answer: [
          ...sem(TIRA_ESTACOES),
          "sudo ufw insert 1 deny from 10.10.0.0/16",
          "sudo ufw allow in on lo",
        ],
      },
      {
        // O comentário fala de IPv6, e a regra não.
        answer: [
          ...sem(TIRA_ESTACOES),
          "sudo ufw insert 1 deny from 10.10.0.0/16 comment 'estacoes, sem v6'",
        ],
      },
    ],
    reject: [
      {
        why: "a porta 3389 abriu para todos, e o comentário não muda isso",
        answer: [
          ...sem(),
          "sudo ufw allow from 0.0.0.0/0 to any port 3389 proto tcp comment 'sem v6'",
        ],
      },
      {
        why: "a regra que isola ficou no fim e nunca decide",
        answer: troca(ISOLA, "sudo ufw deny from 10.30.0.66"),
      },
      { why: "a rede de estações continua entrando", answer: sem(TIRA_ESTACOES) },
      { why: "o SSH continua aberto para todos", answer: sem(TIRA_SSH) },
      {
        why: "apagou o SSH aberto pelo número, e a linha do IPv6 ficou",
        answer: troca(TIRA_SSH, "sudo ufw --force delete 1"),
      },
      {
        why: "deixou a 80 aberta para todos, em IPv4 e IPv6",
        answer: mais("allow 80/tcp"),
      },
      {
        why: "abriu a área de trabalho remota para qualquer origem",
        answer: mais("allow from any to any port 3389 proto tcp"),
      },
      {
        why: "as estações ainda alcançam a 445",
        answer: mais("allow from 10.10.0.0/16 to any port 445 proto tcp"),
      },
      {
        why: "a administração ganhou o banco, que ninguém pediu",
        answer: mais("allow from 10.20.0.0/24 to any port 3306 proto tcp"),
      },
      {
        why: "abriu uma faixa de portas para todos",
        answer: mais("allow 9000:9100/tcp"),
      },
      {
        why: "a administração entra em qualquer porta, e não só no SSH",
        answer: troca(SSH, "sudo ufw allow from 10.20.0.0/24"),
      },
      {
        why: "a saída pela 80 ficou livre para o mundo",
        answer: mais("allow out to 0.0.0.0/0 port 80 proto tcp"),
      },
      {
        why: "sobrou uma saída por IPv6",
        answer: mais("allow out to 2001:db8::1 port 443 proto tcp"),
      },
      {
        why: "liberou todas as portas do DNS",
        answer: troca(DNS, "sudo ufw allow out to 10.30.0.10"),
      },
      {
        why: "liberou a rede interna inteira na saída",
        answer: [...sem(DNS, ESPELHO, COFRE), "sudo ufw allow out to 10.0.0.0/8"],
      },
      { why: "a cópia para o cofre parou", answer: sem(COFRE) },
      { why: "a saída continua livre", answer: sem(FECHA_SAIDA) },
      {
        why: "fechou a saída e liberou a 443 para o mundo",
        answer: troca(ESPELHO, "sudo ufw allow out 443/tcp"),
      },
      { why: "fechou a saída e esqueceu o DNS", answer: sem(DNS) },
      {
        why: "liberou o SSH para a faixa errada",
        answer: troca(SSH, "sudo ufw allow from 10.0.0.0/8 to any port 22 proto tcp"),
      },
      {
        why: "isolou a rede dos servidores inteira",
        answer: troca(ISOLA, "sudo ufw insert 1 deny from 10.30.0.0/24"),
      },
      { why: "regras certas com o firewall desligado", answer: [...CERTO, "sudo ufw disable"] },
      { why: "trancou a administração", answer: sem(SSH) },
    ],
  },
};
