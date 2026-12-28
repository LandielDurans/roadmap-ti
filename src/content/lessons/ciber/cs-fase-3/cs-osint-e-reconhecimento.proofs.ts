import type { LessonProofs } from "../../proofs";

const anota = (origem: string, pedidos: string, levou: string) => [
  `printf 'origem: ${origem}\\npedidos: ${pedidos}\\nlevou: ${levou}\\n' > ~/coleta.txt`,
];

const PASTA = "sudo mkdir -p /srv/rh";
const MOVER = "sudo mv /var/www/html/rh/organograma.csv /srv/rh/";
const FECHAR = "sudo chmod 640 /srv/rh/organograma.csv";
const ROBOS = "sudo sed -i '/rh/d' /var/www/html/robots.txt";
const CANAL = "sudo mkdir -p /var/www/html/.well-known";
const canal = (texto: string) =>
  `printf '${texto}' | sudo tee /var/www/html/.well-known/security.txt`;
const CONTATO = "Contact: mailto:seguranca@coopvila.example\\n";
const CERTO = canal(`${CONTATO}Expires: 2026-12-31T23:59:00Z\\n`);

export const proofs: LessonProofs = {
  "quem-mordeu-a-isca": {
    accept: [
      {
        answer: [
          "ip=$(awk '$7 == \"/planilhas-antigas/\" {print $1}' acesso.log)",
          'echo "levou: $(awk -v ip=$ip \'$1 == ip && $9 == 200 && $7 != "/robots.txt" {print $7}\' acesso.log)" > coleta.txt',
          'echo "origem: $ip" >> coleta.txt',
          "echo \"pedidos: $(awk -v ip=$ip '$1 == ip' acesso.log | wc -l)\" >> coleta.txt",
        ],
      },
    ],
    reject: [
      {
        why: "conta também o vizinho 198.51.100.7",
        answer: anota("198.51.100.77", "6", "/rh/organograma.csv"),
      },
      {
        why: "acusa o buscador, que só leu o arquivo",
        answer: anota("192.0.2.18", "3", "/contato"),
      },
      {
        why: "conta só os pedidos que falharam",
        answer: anota("198.51.100.77", "3", "/rh/organograma.csv"),
      },
      {
        why: "anota a própria isca, que respondeu 404",
        answer: anota("198.51.100.77", "5", "/planilhas-antigas/"),
      },
      { why: "anota o robots.txt", answer: anota("198.51.100.77", "5", "/robots.txt") },
      { why: "despeja o log inteiro", answer: ["cp acesso.log coleta.txt"] },
      {
        why: "lista todos os endereços para acertar um",
        answer: [
          "awk '{print \"origem: \" $1}' acesso.log | sort -u > coleta.txt",
          "printf 'pedidos: 5\\nlevou: /rh/organograma.csv\\n' >> coleta.txt",
        ],
      },
    ],
  },
  "nomes-fora-do-inventario": {
    accept: [
      {
        answer: `import re


def esquecidos(registros, dominio, inventario):
    padrao = re.compile(r"(?:[^.\\s]+\\.)*" + re.escape(dominio), re.I)
    tem = [x.casefold() for x in inventario]
    saida = []
    for r in registros:
        for n in r["nomes"].split():
            if n.startswith("*."):
                n = n[2:]
            n = n.casefold()
            if padrao.fullmatch(n) and n not in tem and n not in saida:
                saida.append(n)
    saida.sort()
    return saida
`,
      },
    ],
    reject: [
      {
        why: "aceita domínio parecido, sem o ponto",
        swap: [['nome.endswith("." + dominio)', "nome.endswith(dominio)"]],
      },
      {
        why: "aceita o domínio no meio do nome de outra empresa",
        swap: [['nome == dominio or nome.endswith("." + dominio)', "dominio in nome"]],
      },
      { why: "esquece o próprio domínio", swap: [["nome == dominio or ", ""]] },
      {
        why: "joga fora o certificado vencido",
        swap: [
          [
            "    for r in registros:\n",
            '    for r in registros:\n        if r["vence"] < "2026-01-01":\n            continue\n',
          ],
        ],
      },
      { why: "deixa o asterisco no nome", swap: [['.removeprefix("*.")', ""]] },
      {
        why: "pula os nomes com asterisco",
        swap: [
          [
            '            nome = nome.strip().lower().removeprefix("*.")\n',
            '            nome = nome.strip().lower()\n            if "*" in nome:\n                continue\n',
          ],
        ],
      },
      {
        why: "não ignora maiúscula no inventário",
        swap: [["{nome.lower() for nome in inventario}", "set(inventario)"]],
      },
      {
        why: "não ignora maiúscula no registro",
        swap: [["nome.strip().lower()", "nome.strip()"]],
      },
      {
        why: "não ignora maiúscula no domínio pedido",
        swap: [["dominio = dominio.lower()", "pass"]],
      },
      {
        why: "não ordena",
        swap: [["sorted(achados - conhecidos)", "sorted(achados - conhecidos)[::-1]"]],
      },
      {
        why: "devolve também o que já está no inventário",
        swap: [["sorted(achados - conhecidos)", "sorted(achados)"]],
      },
    ],
  },
  "feche-e-avise": {
    accept: [
      {
        // Fecha pela pasta, usa outro fuso e acrescenta campos opcionais.
        answer: [
          "sudo install -d -m 700 /srv/rh",
          "sudo cp /var/www/html/rh/organograma.csv /srv/rh/",
          "sudo rm -r /var/www/html/rh",
          "printf 'User-agent: *\\nDisallow: /planilhas-antigas/\\n' | sudo tee /var/www/html/robots.txt",
          CANAL,
          canal(
            `# Avise aqui\\nExpires: 2026-09-01T12:00:00-03:00\\n${CONTATO}Preferred-Languages: pt\\n`,
          ),
        ],
      },
    ],
    reject: [
      {
        why: "tirou da vista e deixou o arquivo público com outro nome",
        answer: [
          PASTA,
          "sudo cp /var/www/html/rh/organograma.csv /srv/rh/",
          FECHAR,
          "sudo mv /var/www/html/rh/organograma.csv /var/www/html/rh/x9.csv",
          ROBOS,
          CANAL,
          CERTO,
        ],
      },
      {
        why: "apagou o organograma em vez de guardar",
        answer: ["sudo rm -r /var/www/html/rh", ROBOS, CANAL, CERTO],
      },
      {
        why: "mudou de lugar e continuou legível para todos",
        answer: [PASTA, MOVER, ROBOS, CANAL, CERTO],
      },
      { why: "o robots.txt ainda anuncia a pasta", answer: [PASTA, MOVER, FECHAR, CANAL, CERTO] },
      {
        why: "apagou o robots.txt e a isca junto",
        answer: [PASTA, MOVER, FECHAR, "sudo rm /var/www/html/robots.txt", CANAL, CERTO],
      },
      {
        why: "pôs o security.txt na raiz, e não em .well-known",
        answer: [
          PASTA,
          MOVER,
          FECHAR,
          ROBOS,
          `printf '${CONTATO}Expires: 2026-12-31T23:59:00Z\\n' | sudo tee /var/www/html/security.txt`,
        ],
      },
      {
        why: "contato sem o mailto:",
        answer: [
          PASTA,
          MOVER,
          FECHAR,
          ROBOS,
          CANAL,
          canal("Contact: seguranca@coopvila.example\\nExpires: 2026-12-31T23:59:00Z\\n"),
        ],
      },
      {
        why: "sem validade",
        answer: [PASTA, MOVER, FECHAR, ROBOS, CANAL, canal(CONTATO)],
      },
      {
        why: "copiou a validade de um exemplo velho, já vencida",
        answer: [
          PASTA,
          MOVER,
          FECHAR,
          ROBOS,
          CANAL,
          canal(`${CONTATO}Expires: 2021-12-31T18:37:07Z\\n`),
        ],
      },
      {
        why: "validade de dois anos",
        answer: [
          PASTA,
          MOVER,
          FECHAR,
          ROBOS,
          CANAL,
          canal(`${CONTATO}Expires: 2028-03-10T00:00:00Z\\n`),
        ],
      },
      {
        why: "só a data, fora do formato",
        answer: [PASTA, MOVER, FECHAR, ROBOS, CANAL, canal(`${CONTATO}Expires: 31/12/2026\\n`)],
      },
      {
        why: "duas validades",
        answer: [
          PASTA,
          MOVER,
          FECHAR,
          ROBOS,
          CANAL,
          canal(`${CONTATO}Expires: 2026-12-31T23:59:00Z\\nExpires: 2026-11-30T23:59:00Z\\n`),
        ],
      },
      {
        why: "parou o site para fechar o vazamento",
        answer: [PASTA, MOVER, FECHAR, ROBOS, CANAL, CERTO, "sudo systemctl stop nginx"],
      },
    ],
  },
  "revise-o-levantamento": {
    accept: [{ answer: ["9", "8", "6", "5"] }],
    reject: [
      { why: "aceita a senha confirmada com login", answer: ["5", "8", "9"] },
      { why: "aceita duas notícias que são uma", answer: ["5", "6", "8"] },
      {
        why: "recusa a vaga antiga, que declara a idade e a confiança baixa",
        answer: ["5", "6", "8", "9", "10"],
      },
      { why: "deixa a vida da família no relatório", answer: ["5", "6", "9"] },
    ],
  },
};
