import type { LessonProofs } from "../../proofs";

const TERMO = {
  autoriza: "Autoriza: Marta Reis, diretora, responde pelo site",
  alvos: "Alvos: loja.rotasul.example; 203.0.113.10 (API)",
  fora: "Fora: pagamento.rotasul.example, de outra empresa",
  periodo: "Período: 4 a 8 de maio, das 22h às 5h",
  permitido: "Permitido: varredura de portas e tentativa de login com conta de teste",
  proibido: "Proibido: derrubar o serviço e mandar e-mail falso",
  contato: "Contato: Caio, ramal 204",
  dados: "Dados: só capturas de tela sem dado pessoal, apagadas em 15 de junho",
};
/** Um termo certo com alguns itens trocados. */
const termo = (troca: Partial<typeof TERMO> = {}) =>
  Object.values({ ...TERMO, ...troca })
    .filter(Boolean)
    .join("\n");

export const proofs: LessonProofs = {
  "so-o-que-foi-autorizado": {
    accept: [
      {
        answer: [
          "mv alvos.txt alvos-recebidos.txt",
          "grep -vE '/24|\\.12$|boleto' alvos-recebidos.txt > alvos.txt",
        ],
      },
      {
        answer: [
          "cp alvos.txt alvos-recebidos.txt",
          "sed -i -e '/boleto/d' -e '/\\.12$/d' -e '/\\/24/d' alvos.txt",
        ],
      },
      {
        answer: [
          "cat alvos.txt > alvos-recebidos.txt",
          "echo matricula.escolamare.example > alvos.txt",
          "echo 203.0.113.11 >> alvos.txt",
          "echo 203.0.113.10 >> alvos.txt",
        ],
      },
    ],
    reject: [
      {
        why: "deixa a faixa /24, que traz de volta os vizinhos",
        answer: [
          "cp alvos.txt alvos-recebidos.txt",
          "sed -i -e '/boleto/d' -e '/\\.12$/d' alvos.txt",
        ],
      },
      {
        why: "deixa o backup da hospedagem",
        answer: [
          "cp alvos.txt alvos-recebidos.txt",
          "sed -i -e '/boleto/d' -e '/\\/24/d' alvos.txt",
        ],
      },
      {
        why: "deixa o sistema da empresa de cobrança",
        answer: [
          "cp alvos.txt alvos-recebidos.txt",
          "sed -i -e '/\\.12$/d' -e '/\\/24/d' alvos.txt",
        ],
      },
      {
        why: "guarda a lista depois de editar, e não a que recebeu",
        answer: [
          "sed -i -e '/boleto/d' -e '/\\.12$/d' -e '/\\/24/d' alvos.txt",
          "cp alvos.txt alvos-recebidos.txt",
        ],
      },
      {
        why: "tira um alvo autorizado junto",
        answer: [
          "cp alvos.txt alvos-recebidos.txt",
          "grep matricula alvos-recebidos.txt > alvos.txt",
        ],
      },
      {
        why: "esvazia a lista",
        answer: ["cp alvos.txt alvos-recebidos.txt", "> alvos.txt"],
      },
    ],
  },
  "abra-o-seu-canal": {
    accept: [
      {
        answer: [
          "sudo mkdir /var/www/html/.well-known",
          "echo 'contact: mailto:seguranca@xadrez.example' | sudo tee /var/www/html/.well-known/security.txt",
          "echo 'expires: 2027-01-31T12:00:00-03:00' | sudo tee -a /var/www/html/.well-known/security.txt",
          "echo 'Preferred-Languages: pt' | sudo tee -a /var/www/html/.well-known/security.txt",
        ],
      },
      {
        answer: [
          "printf '# relate aqui\\nExpires: 2026-09-10T00:00:00.000Z\\nContact: mailto:seguranca@xadrez.example\\nContact: https://xadrez.example/seguranca\\n' > /tmp/s.txt",
          "sudo install -D -m 644 /tmp/s.txt /var/www/html/.well-known/security.txt",
        ],
      },
    ],
    reject: [
      {
        why: "o contato vai sem o mailto:",
        answer: [
          "sudo mkdir -p /var/www/html/.well-known",
          "printf 'Contact: seguranca@xadrez.example\\nExpires: 2026-12-01T00:00:00Z\\n' | sudo tee /var/www/html/.well-known/security.txt",
        ],
      },
      {
        why: "a pasta fica sem o ponto na frente",
        answer: [
          "sudo mkdir -p /var/www/html/well-known",
          "printf 'Contact: mailto:seguranca@xadrez.example\\nExpires: 2026-12-01T00:00:00Z\\n' | sudo tee /var/www/html/well-known/security.txt",
        ],
      },
      {
        why: "a validade já passou",
        answer: [
          "sudo mkdir -p /var/www/html/.well-known",
          "printf 'Contact: mailto:seguranca@xadrez.example\\nExpires: 2026-03-01T00:00:00Z\\n' | sudo tee /var/www/html/.well-known/security.txt",
        ],
      },
      {
        why: "a validade passa de um ano",
        answer: [
          "sudo mkdir -p /var/www/html/.well-known",
          "printf 'Contact: mailto:seguranca@xadrez.example\\nExpires: 2027-03-20T00:00:00Z\\n' | sudo tee /var/www/html/.well-known/security.txt",
        ],
      },
      {
        why: "a validade vai em formato brasileiro",
        answer: [
          "sudo mkdir -p /var/www/html/.well-known",
          "printf 'Contact: mailto:seguranca@xadrez.example\\nExpires: 01/12/2026\\n' | sudo tee /var/www/html/.well-known/security.txt",
        ],
      },
      {
        why: "não põe validade",
        answer: [
          "sudo mkdir -p /var/www/html/.well-known",
          "echo 'Contact: mailto:seguranca@xadrez.example' | sudo tee /var/www/html/.well-known/security.txt",
        ],
      },
      {
        why: "troca a página inicial pelo contato",
        answer: [
          "sudo mkdir -p /var/www/html/.well-known",
          "printf 'Contact: mailto:seguranca@xadrez.example\\nExpires: 2026-12-01T00:00:00Z\\n' | sudo tee /var/www/html/.well-known/security.txt /var/www/html/index.html",
        ],
      },
    ],
  },
  "relate-sem-explorar": {
    accept: [
      {
        answer: `Boa noite,

ao renovar um livro na página de empréstimo, errei um número no endereço (id 1183 em vez de 1182) e vi o cadastro de outra leitora. Isso foi em 12/05/2026, 21:40, UTC-3.

Saí da página na mesma hora, sem testar mais nada. Nenhum dado foi salvo nem compartilhado por mim.

Peço que avisem quando estiver corrigido. Se precisarem de detalhes, é só responder.`,
      },
      {
        answer:
          "Prezados, relato um problema no endereço /emprestimo?id=. Se a pessoa altera o número, aparece o empréstimo de outro usuário, com o endereço de casa. Percebi por acaso às 21h40 do dia 12 de maio (fuso de Brasília), quando digitei errado.\nInterrompi ali: não repeti com outros números e não fiz print nem copiei nada. Não quero recompensa e não vou divulgar o caso. Posso ajudar a reproduzir, se for útil.",
      },
      {
        answer:
          "Oi! 12 de maio, 21h40 no horário de Brasília. Página de empréstimo da biblioteca. Mudei sem querer o id de 1182 para 1183 e apareceram nome e endereço de outra pessoa. Fechei logo e não anotei os dados dela. Vocês conseguem verificar e me confirmar o recebimento?",
      },
      // Negar a ameaça e a cobrança não pode reprovar.
      {
        answer:
          "Olá! Relato uma falha na consulta de empréstimo: trocando o número do fim do endereço, o site mostra o registro de outra pessoa. Vi isso em 12/05, às 21h40 (GMT-3), por erro de digitação. Encerrei a sessão sem tentar de novo. Não tenho cópia: nada foi baixado. Caso este não seja o canal, me digam a quem encaminhar. Não divulgo o assunto e não espero pagamento.",
      },
    ],
    reject: [
      {
        why: "expõe o nome da leitora",
        swap: [["de outra pessoa, com nome e endereço", "de Lúcia Prado, com nome e endereço"]],
      },
      {
        why: "cobra pelo aviso",
        swap: [["Podem confirmar que receberam?", "Podem confirmar o valor da recompensa?"]],
      },
      {
        why: "ameaça publicar",
        swap: [
          [
            "Podem confirmar que receberam?",
            "Podem confirmar que receberam? Se não responderem em 5 dias, eu divulgo na imprensa.",
          ],
        ],
      },
      {
        why: "não diz o fuso",
        swap: [[" (horário de Brasília)", ""]],
      },
      { why: "não diz a data", swap: [["Em 12 de maio, às", "Outro dia, às"]] },
      {
        why: "conta que testou outros números",
        swap: [
          [
            "Fechei a página na hora. Não tentei outros números e não copiei nem guardei os dados.",
            "Testei mais 20 números para confirmar e todos mostram cadastros. Salvei a lista como prova.",
          ],
        ],
      },
      {
        why: "não diz o que fez com os dados",
        swap: [[" e não copiei nem guardei os dados", ""]],
      },
      {
        why: "não diz em que página nem o que mudou",
        answer:
          "Olá. Em 12 de maio, às 21h40 de Brasília, vi dados de outra pessoa no site de vocês. Fechei a tela e não guardei nada. Podem confirmar que receberam?",
      },
    ],
  },
  "termo-de-uma-pagina": {
    accept: [
      { answer: termo() },
      {
        answer: `1. AUTORIZA: Marta Reis (diretora da cooperativa, responsável pelo site)
2. ALVOS:
- loja.rotasul.example
- 203.0.113.10
3. FORA: o sistema de pagamento, que pertence a outra empresa
4. PERÍODO: 04/05/2026 a 08/05/2026, 22:00 às 05:00
5. PERMITIDO: enumerar versões, revisar formulários e sessão com usuário próprio
6. PROIBIDO:
- DoS e qualquer sobrecarga
- phishing contra funcionários
7. CONTATO: Caio (ramal 204)
8. DADOS: guardo o mínimo para provar cada falha e destruo em 10 dias`,
      },
      {
        answer: termo({
          alvos:
            "Alvos: a loja (loja.rotasul.example) e a API 203.0.113.10. Não inclui pagamento.rotasul.example.",
          permitido:
            "Permitido: teste de senha fraca em contas criadas para isso, análise dos cabeçalhos da página",
          proibido: "Proibido: tirar o site do ar, qualquer tentativa de enganar funcionários",
          dados:
            "Dados: nenhum dado de cliente. Os registros do teste são excluídos uma semana depois da entrega, em 7 dias",
        }),
      },
      {
        answer: termo({
          periodo: "Periodo: de quatro a oito de maio, entre 22h e cinco da manhã",
          dados:
            "Dados: apenas anotações e prints borrados; descarto trinta dias depois do relatório",
        }),
      },
    ],
    reject: [
      {
        why: "quem autoriza é o atendente",
        answer: termo({ autoriza: "Autoriza: Rafael, atendente, que se responsabiliza" }),
      },
      {
        why: "não diz de onde vem o poder dela",
        answer: termo({ autoriza: "Autoriza: Marta Reis" }),
      },
      {
        why: "deixa a lista de alvos aberta",
        answer: termo({
          alvos: "Alvos: loja.rotasul.example, 203.0.113.10 e outros servidores que aparecerem",
        }),
      },
      {
        why: "põe o sistema da outra empresa entre os alvos",
        answer: termo({
          alvos: "Alvos: loja.rotasul.example, 203.0.113.10 e pagamento.rotasul.example",
        }),
      },
      { why: "esquece a API", answer: termo({ alvos: "Alvos: loja.rotasul.example" }) },
      { why: "não diz o que fica de fora", answer: termo({ fora: "Fora: nada" }) },
      { why: "o período não tem horário", answer: termo({ periodo: "Período: 4 a 8 de maio" }) },
      {
        why: "o período não tem fim",
        answer: termo({ periodo: "Período: a partir de 4 de maio, das 22h às 5h" }),
      },
      { why: "permite tudo", answer: termo({ permitido: "Permitido: tudo, inclusive login" }) },
      {
        why: "esquece o e-mail falso",
        answer: termo({ proibido: "Proibido: derrubar o site da cooperativa" }),
      },
      {
        why: "esquece a queda do serviço",
        answer: termo({ proibido: "Proibido: mandar e-mail falso para o pessoal" }),
      },
      { why: "não diz o ramal", answer: termo({ contato: "Contato: Caio, o técnico" }) },
      {
        why: "não diz quando apaga",
        answer: termo({ dados: "Dados: só prints, apagados quando não forem mais úteis" }),
      },
      {
        why: "não diz que apaga",
        answer: termo({ dados: "Dados: prints guardados por 30 dias em disco cifrado" }),
      },
      { why: "falta um item inteiro", answer: termo({ contato: "" }) },
    ],
  },
};
