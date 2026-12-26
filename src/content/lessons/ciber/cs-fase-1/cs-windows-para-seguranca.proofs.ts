import type { LessonProofs } from "../../proofs";

const leitura = (nomes: string, senhas: string, risco: string) => [
  `printf 'nomes: %s\\nsenhas: %s\\nem risco: %s\\n' '${nomes}' '${senhas}' '${risco}' > ~/leitura.txt`,
];
const caso = (campos: {
  origem?: string;
  conta?: string;
  logon?: string;
  criou?: string;
  servico?: string;
}) => {
  const c = {
    origem: "203.0.113.61",
    conta: "suporte",
    logon: "0x4a91c2",
    criou: "svc_print",
    servico: "PrintHelper",
    ...campos,
  };
  return Object.entries(c).map(
    ([campo, valor], i) => `echo '${campo}: ${valor}' ${i === 0 ? ">" : ">>"} ~/caso.txt`,
  );
};
const SESSAO = "grep 0x4a91c2 ~/eventos.csv > ~/sessao.csv";

export const proofs: LessonProofs = {
  "nomes-ou-senhas": {
    accept: [
      { answer: leitura("198.51.100.77", "203.0.113.61", "caio, bia") },
      {
        answer: [
          "cat > leitura.txt <<'FIM'",
          "Nomes: 198.51.100.77",
          "Senhas: 203.0.113.61",
          "Em risco: bia e caio",
          "FIM",
        ],
      },
      // As contas tiradas do arquivo.
      {
        answer: [
          "echo 'nomes: 198.51.100.77' > leitura.txt",
          "echo 'senhas: 203.0.113.61' >> leitura.txt",
          'echo "em risco: $(awk -F\';\' \'$4 == "198.51.100.77" && $5 == "0xc000006a" {print $3}\' falhas.csv | xargs)" >> leitura.txt',
        ],
      },
    ],
    reject: [
      { why: "inverteu os dois", answer: leitura("203.0.113.61", "198.51.100.77", "bia caio") },
      {
        why: "pôs em risco a conta do outro endereço",
        answer: leitura("198.51.100.77", "203.0.113.61", "bia caio suporte"),
      },
      {
        why: "listou todos os nomes testados",
        answer: [
          "echo 'nomes: 198.51.100.77' > leitura.txt",
          "echo 'senhas: 203.0.113.61' >> leitura.txt",
          "echo \"em risco: $(grep 198.51.100.77 falhas.csv | cut -d';' -f3 | xargs)\" >> leitura.txt",
        ],
      },
      {
        why: "escreveu duas linhas de contas em risco",
        answer: [
          ...leitura("198.51.100.77", "203.0.113.61", "bia"),
          "echo 'em risco: caio' >> ~/leitura.txt",
        ],
      },
      { why: "deixou as contas em branco", answer: leitura("198.51.100.77", "203.0.113.61", "") },
    ],
  },
  "a-noite-da-srv-loja": {
    accept: [
      { answer: [SESSAO, ...caso({})] },
      // Com o cabeçalho, filtrando pelo campo, e o rótulo com cedilha.
      {
        answer: [
          "(head -1 eventos.csv; awk -F';' '$4 == \"0x4a91c2\"' eventos.csv) > sessao.csv",
          "printf 'Origem: 203.0.113.61\\nConta: suporte\\nLogon: 0x4A91C2\\nCriou: svc_print\\nServiço: PrintHelper\\n' > caso.txt",
        ],
      },
    ],
    reject: [
      { why: "não separou a sessão", answer: caso({}) },
      {
        why: "despejou todos os valores do arquivo, um rótulo para cada",
        answer: [
          SESSAO,
          "cut -d';' -f6 ~/eventos.csv | sort -u | sed 's/^/origem: /' > ~/caso.txt",
          "cut -d';' -f3 ~/eventos.csv | sort -u | sed 's/^/conta: /' >> ~/caso.txt",
          "cut -d';' -f4 ~/eventos.csv | sort -u | sed 's/^/logon: /' >> ~/caso.txt",
          "printf 'criou: svc_print\\nservico: PrintHelper\\n' >> ~/caso.txt",
        ],
      },
      {
        why: "listou os dois serviços do dia",
        answer: [SESSAO, ...caso({}), "echo 'servico: BackupLoja' >> ~/caso.txt"],
      },
      {
        why: "tirou a entrada da sessão e repetiu a última linha",
        answer: [
          "grep 0x4a91c2 ~/eventos.csv | grep -v ';4624;' > ~/sessao.csv",
          "tail -1 ~/sessao.csv >> ~/sessao.csv",
          ...caso({}),
        ],
      },
      {
        why: "copiou o dia inteiro para a sessão",
        answer: ["cp ~/eventos.csv ~/sessao.csv", ...caso({})],
      },
      {
        why: "filtrou pela conta e trouxe junto as falhas",
        answer: ["grep suporte ~/eventos.csv > ~/sessao.csv", ...caso({})],
      },
      {
        why: "apontou o serviço que a ana instalou à tarde",
        answer: [SESSAO, ...caso({ servico: "BackupLoja" })],
      },
      {
        why: "parou no primeiro logon remoto do dia, o da ana",
        answer: [
          "grep 0x2c7710 ~/eventos.csv > ~/sessao.csv",
          ...caso({ origem: "192.168.56.20", conta: "ana", logon: "0x2c7710" }),
        ],
      },
      {
        why: "confundiu a conta usada com a criada",
        answer: [SESSAO, ...caso({ conta: "svc_print", criou: "suporte" })],
      },
    ],
  },
};
