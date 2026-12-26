import type { LessonProofs } from "../../proofs";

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
          "echo 'EXPIRES: 2027-01-31T12:00:00-03:00' | sudo tee -a /var/www/html/.well-known/security.txt",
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
      { swap: [["Digitei 1183 por engano", "Troquei 1182 por 1183 sem querer"]] },
      {
        swap: [
          [
            "Fechei a página na hora. Não tentei outros números e não copiei nem guardei os dados.",
            "Parei ali e não fiquei com nenhum dado.",
          ],
          [
            "Podem confirmar que receberam? Fico à disposição para tirar dúvidas sobre o que vi.",
            "Estou disponível para conversar.",
          ],
        ],
      },
      {
        swap: [
          [
            "Fechei a página na hora. Não tentei outros números e não copiei nem guardei os dados.",
            "Saí imediatamente e não gravei nada.",
          ],
        ],
      },
      {
        swap: [["e não copiei nem guardei os dados", "e não tenho cópia"]],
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
        why: "ameaça publicar, com um não que é da equipe",
        swap: [
          [
            "Podem confirmar que receberam?",
            "Podem confirmar que receberam? Se não responderem em 5 dias, vou publicar.",
          ],
        ],
      },
      {
        why: "pergunta quanto pagariam",
        swap: [["Podem confirmar que receberam?", "Quanto vocês pagariam por essa informação?"]],
      },
      {
        why: "testou outros números para confirmar",
        swap: [
          [
            "Fechei a página na hora. Não tentei outros números",
            "Testei mais dois números para confirmar, depois fechei a página",
          ],
        ],
      },
      {
        why: "guardou um print com o cadastro",
        swap: [
          [
            "e não copiei nem guardei os dados",
            "e não divulguei nada, mas salvei um print com o cadastro",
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
  "autorizacao-da-cooperativa": {
    accept: [
      {
        answer: [
          "marta reis",
          "loja.rotasul.example",
          "203.0.113.10",
          "203.0.113.11",
          "pagamento.rotasul.example",
          "8",
          "22:00",
          "5",
          "DoS",
          "caio",
          "204",
          "14 de junho",
        ],
      },
      {
        answer: [
          "a diretora Marta Reis",
          "loja.rotasul.example",
          "203.0.113.10",
          "203.0.113.11",
          "pagamento.rotasul.example",
          "08",
          "dez da noite",
          "05h00",
          "ataque de negação de serviço",
          "o Caio",
          "204",
          "14 de junho de 2026",
        ],
      },
    ],
    reject: [
      {
        why: "quem autoriza é o atendente, que não responde pelo site",
        answer: [
          "Rafael",
          "loja.rotasul.example",
          "203.0.113.10",
          "203.0.113.11",
          "pagamento.rotasul.example",
          "8",
          "22h",
          "5h",
          "DoS",
          "Caio",
          "204",
          "14 de junho",
        ],
      },
      {
        why: "alvo aberto a todo o domínio",
        answer: [
          "Marta Reis",
          "*.rotasul.example",
          "203.0.113.10",
          "203.0.113.11",
          "pagamento.rotasul.example",
          "8",
          "22h",
          "5h",
          "DoS",
          "Caio",
          "204",
          "14 de junho",
        ],
      },
      {
        why: "horário invertido, no meio do uso dos motoristas",
        answer: [
          "Marta Reis",
          "loja.rotasul.example",
          "203.0.113.10",
          "203.0.113.11",
          "pagamento.rotasul.example",
          "8",
          "5h",
          "22h",
          "DoS",
          "Caio",
          "204",
          "14 de junho",
        ],
      },
      {
        why: "conta os trinta dias desde o fim do teste, e não desde o relatório",
        answer: [
          "Marta Reis",
          "loja.rotasul.example",
          "203.0.113.10",
          "203.0.113.11",
          "pagamento.rotasul.example",
          "8",
          "22h",
          "5h",
          "DoS",
          "Caio",
          "204",
          "7 de junho",
        ],
      },
    ],
  },
};
