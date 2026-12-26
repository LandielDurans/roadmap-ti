import type { LessonProofs } from "../../proofs";

const PORTAS = [
  "alvo.lab:443 aberta",
  "alvo.lab:8080 filtrada",
  "roteador.lab:22 fechada",
  "antigo.lab:80 desligada",
];
const anota = (linhas: readonly string[]) =>
  linhas.map((l, i) => `echo '${l}' ${i === 0 ? ">" : ">>"} ~/portas.txt`);
const troca = (de: string, para: string) => anota(PORTAS.map((l) => (l === de ? para : l)));

const varredura = (origem: string, abertas: string) => [
  `echo 'origem: ${origem}' > ~/varredura.txt`,
  `echo 'abertas: ${abertas}' >> ~/varredura.txt`,
];

export const proofs: LessonProofs = {
  "aberta-fechada-ou-silencio": {
    accept: [
      { answer: anota(PORTAS) },
      // Outra ordem, maiúscula e espaço a mais.
      {
        answer: [
          "cat > ~/portas.txt <<'FIM'",
          "antigo.lab:80  Desligada",
          "roteador.lab:22 fechada ",
          "alvo.lab:8080 filtrada",
          "alvo.lab:443 ABERTA",
          "FIM",
        ],
      },
      // Separado por TAB, como sai de planilha.
      { answer: [`printf '${PORTAS.join("\\n").replaceAll(" ", "\\t")}\\n' > ~/portas.txt`] },
      // Errou uma linha e consertou com o sed.
      {
        answer: [
          ...troca("antigo.lab:80 desligada", "antigo.lab:80 filtrada"),
          "ping -c1 antigo.lab",
          "sed -i 's/^antigo.*/antigo.lab:80 desligada/' ~/portas.txt",
        ],
      },
    ],
    reject: [
      {
        why: "parou no `nc` e chamou de filtrada a máquina que não existe",
        answer: troca("antigo.lab:80 desligada", "antigo.lab:80 filtrada"),
      },
      {
        why: "leu silêncio como porta fechada",
        answer: troca("alvo.lab:8080 filtrada", "alvo.lab:8080 fechada"),
      },
      {
        why: "leu recusa como filtro",
        answer: troca("roteador.lab:22 fechada", "roteador.lab:22 filtrada"),
      },
      {
        why: "faltou testar uma porta",
        answer: anota(PORTAS.slice(1)),
      },
      {
        why: "escreveu os quatro estados para cada alvo",
        answer: anota(
          PORTAS.flatMap((l) =>
            ["aberta", "fechada", "filtrada", "desligada"].map((e) => `${l.split(" ")[0]} ${e}`),
          ),
        ),
      },
    ],
  },
  "quem-bateu-em-todas-as-portas": {
    accept: [
      { answer: varredura("203.0.113.50", "22 80 443 5432") },
      { answer: varredura("203.0.113.50", "5432, 443, 80, 22") },
      // As portas tiradas da captura, sem copiar à mão.
      {
        answer: [
          "echo 'origem: 203.0.113.50' > ~/varredura.txt",
          "p=$(grep -F 'Flags [S.],' ~/captura.txt | grep -F '> 203.0.113.50.' | awk '{print $3}' | cut -d. -f5 | sort -n | xargs)",
          'echo "abertas: $p" >> ~/varredura.txt',
        ],
      },
    ],
    reject: [
      {
        why: "apontou o cliente, que só mandou mais SYN",
        answer: varredura("198.51.100.7", "443"),
      },
      {
        why: "listou todas as portas tocadas, e não as que responderam",
        answer: varredura("203.0.113.50", "21 22 23 25 80 110 443 445 3306 5432 8080"),
      },
      {
        why: "listou também as que responderam RST",
        answer: varredura("203.0.113.50", "21 22 23 25 80 110 443 5432 8080"),
      },
      { why: "esqueceu uma porta aberta", answer: varredura("203.0.113.50", "22 80 443") },
      {
        why: "escreveu as duas origens",
        answer: [
          ...varredura("203.0.113.50", "22 80 443 5432"),
          "echo 'origem: 198.51.100.7' >> ~/varredura.txt",
        ],
      },
    ],
  },
  "a-linha-do-tempo-das-2h14": {
    accept: [
      {
        answer:
          "02:14:03 - pacotes 1-2 - tentativa na porta 21, o servidor recusou (RST)\n02:14:03 - pacotes 3-5 - SYN,ACK na porta 22, ou seja, aceitou\n02:14:03 - pacotes 6-8 - SYN,ACK na porta 80, também aceitou\n02:14:04 - pacotes 9-10 - ninguém respondeu na porta 3306\n02:16:20 - pacotes 14-15 - baixou o backup.zip pela porta 80\nHipótese: alguém procurava serviços abertos e testou nomes comuns de arquivo.\nNão dá para afirmar: quem é a pessoa por trás do IP, nem o que ela fez com o arquivo.",
      },
      {
        answer:
          "- 02:14:03 | pacote 2 | porta 21 fechada\n- 02:14:03 | pacotes 4 e 7 | portas 22 e 80 abertas\n- 02:14:04 | pacotes 9 e 10 | porta 3306 sem resposta\n- 02:16:20 | pacote 14 | GET /backup.zip\n- 02:16:20 | pacote 15 | o servidor devolveu 200 OK\n\nHipotese: não foi DDoS, parece varredura e depois coleta de um arquivo esquecido\nNao da para afirmar: se o zip tinha dados de clientes",
      },
      {
        answer:
          "Colega, os pacotes contam outra história.\n\n02:14:03 | pacotes 1 a 2 | A porta 21 está fechada: volta um reset.\n02:14:03 | pacotes 3 a 8 | As portas 22 e 80 estão abertas, e a origem desliga logo depois.\n02:14:03 | pacotes 9 a 10 | A porta 3306 fica em silêncio, o SYN se repete.\n02:16:20 | pacotes 11 a 15 | Conexão completa na 80, pedido de /backup.zip e resposta 200.\n\nHipótese: reconhecimento automático de portas; o arquivo pode ter sido um chute.\nNão dá para afirmar: que a queda das 2h40 tem relação com isto. Falta o log do servidor.",
      },
      // Em tabela, com `pkt` e "não temos como".
      {
        answer:
          "| 02:14:03 | pkts 1-2 | porta 21 rejeitou a conexão |\n| 02:14:03 | pkts 3-5 | porta 22 aberta |\n| 02:14:03 | pkts 6-8 | porta 80 aberta |\n| 02:14:04 | pkts 9-10 | porta 3306 sem nenhuma resposta |\n| 02:16:20 | pkts 11-15 | baixou /backup.zip |\n\nHipótese: reconhecimento seguido de coleta de um arquivo exposto.\nNão temos como afirmar: se o arquivo tinha dados de clientes.",
      },
      // Nome do serviço no lugar do número, frase negada e resposta na linha de baixo.
      {
        answer:
          "2h14 | pct 2 | FTP rejeitado pelo servidor\n2h14 | pct 4 | SSH atendeu\n2h14 | pct 7 | HTTP atendeu\n2h14 | pcts 9 e 10 | MySQL ignorou as duas tentativas; volume baixo, não parece DDoS\n2h16 | pct 14 | saiu um arquivo .zip do site\nMinha hipótese:\nalguém mapeava os serviços e achou uma cópia esquecida.\nNão é possível afirmar com isto:\nse o site caiu por causa dessa visita.",
      },
    ],
    reject: [
      {
        why: "chama de ataque numa linha com horário",
        swap: [["203.0.113.50 pede conexão na porta 21", "o atacante pede conexão na porta 21"]],
      },
      {
        why: "os fatos não citam pacote",
        answer:
          "02:14:03 | porta 21 fechada\n02:14:03 | porta 22 aberta\n02:14:03 | porta 80 aberta\n02:14:03 | porta 3306 filtrada\n02:16:20 | pediu /backup.zip\nHipótese: varredura curta de portas e busca de arquivo.\nNão dá para afirmar: que isso derrubou o site.",
      },
      {
        why: "a porta 3306 ficou de fora",
        swap: [["porta 3306 recebe dois SYN e não responde: filtrada", "mais uma porta testada"]],
      },
      {
        why: "listou as portas sem dizer o estado",
        answer:
          "02:14:03 | pacotes 1 e 2 | porta 21\n02:14:03 | pacotes 3 a 5 | porta 22\n02:14:03 | pacotes 6 a 8 | porta 80\n02:14:03 | pacotes 9 e 10 | porta 3306\n02:16:20 | pacotes 11 a 15 | pedido de /backup.zip\nHipótese: varredura curta de portas e busca de arquivo.\nNão dá para afirmar: que isso derrubou o site.",
      },
      {
        why: "a hipótese ficou vazia",
        swap: [
          [
            "Hipótese: varredura curta de portas, seguida da busca de um arquivo de cópia exposto no site.",
            "Hipótese:",
          ],
        ],
      },
      {
        why: "não falou do arquivo",
        swap: [["pede /backup.zip e recebe 200 OK", "e conversa com o servidor"]],
      },
      {
        why: "a última linha ficou vazia",
        swap: [
          [
            "Não dá para afirmar: que isso derrubou o site. São 15 pacotes, e a queda precisa de outra evidência, como o log do servidor web.",
            "Não dá para afirmar: nada",
          ],
        ],
      },
      {
        why: "um parágrafo sem horários",
        answer:
          "O 203.0.113.50 fez uma varredura (pacotes 1 a 10) e baixou o /backup.zip (pacotes 14 e 15).\nHipótese: procurava um arquivo de cópia esquecido no site.\nNão dá para afirmar: que isso derrubou o site às 2h40.",
      },
    ],
  },
};
