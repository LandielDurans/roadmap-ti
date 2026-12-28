import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "trocar-tudo-de-uma-vez": {
    accept: [{ answer: "LEITORA_1 mora na rua LEITORA_1lina. " }],
    reject: [
      { why: "a troca não sabe o que é nome de rua", answer: "LEITORA_1 mora na rua Rosalina." },
      { why: "o resto do nome da rua continua lá", answer: "LEITORA_1 mora na rua LEITORA_1." },
    ],
  },
  "tarje-o-recado": {
    accept: [
      // CPF com código, outro papel para a leitora e a história contada com outras palavras.
      {
        answer:
          'LIMPO = """\nMeu nome é [USUARIA_A], CPF DOC_1.\nFUNC_1 falou que renovar por telefone era possível.\nHoje liguei e FUNC_1 falou que não era.\n"""\n\nmostrar_codigos(LIMPO)\n',
      },
      { swap: [["Meu nome é LEITORA_1.", "LEITORA_1, CPF_1."]] },
    ],
    reject: [
      { why: "o sobrenome ficou", swap: [["LEITORA_1.", "LEITORA_1 Andrade."]] },
      { why: "o CPF ficou", swap: [["LEITORA_1.", "LEITORA_1, CPF 123.456.789-00."]] },
      { why: "o CPF ficou pela metade", swap: [["LEITORA_1.", "LEITORA_1, CPF ***.456.***-00."]] },
      {
        why: "o código foi feito com o nome",
        answer:
          'LIMPO = """\nLEITORA_1.\nO atendente CAIO_1 disse que eu podia renovar por telefone.\nLiguei hoje, e o mesmo CAIO_1 disse que não podia.\n"""\n\nmostrar_codigos(LIMPO)\n',
      },
      {
        why: "quem aparece duas vezes é a leitora, e o atendente virou dois",
        swap: [
          ["LEITORA_1.", "LEITORA_1, CPF da LEITORA_1."],
          ["o mesmo ATENDENTE_1", "o mesmo ATENDENTE_2"],
        ],
      },
      { why: "um dos dois Caio ficou", swap: [["o mesmo ATENDENTE_1", "o mesmo Caio"]] },
      {
        why: "o mesmo atendente virou duas pessoas",
        swap: [["o mesmo ATENDENTE_1", "o mesmo ATENDENTE_2"]],
      },
      {
        why: "leitora e atendente com o mesmo código",
        swap: [["LEITORA_1.", "ATENDENTE_1."]],
      },
      {
        why: "asterisco em tudo",
        answer:
          'LIMPO = """\nMeu nome é ***, CPF ***.\nO atendente *** disse que eu podia renovar por telefone.\nLiguei hoje, e o mesmo *** disse que não podia.\n"""\n\nmostrar_codigos(LIMPO)\n',
      },
      {
        why: "a história sumiu junto com os nomes",
        answer:
          'LIMPO = """\nLEITORA_1 falou com ATENDENTE_1 e com ATENDENTE_1.\n"""\n\nmostrar_codigos(LIMPO)\n',
      },
    ],
  },
  "alargue-a-pista": {
    accept: [
      {
        swap: [
          ['"gestora"', '"funcionária"'],
          ['"cidade"', '"zona norte"'],
        ],
      },
      { swap: [['"gestora"', '"funcionária"']] },
    ],
    reject: [
      { why: "gestora na zona norte: quatro pessoas", swap: [['"cidade"', '"zona norte"']] },
      {
        why: "funcionária em Vila Nova: quatro pessoas",
        swap: [
          ['"gestora"', '"funcionária"'],
          ['"cidade"', '"Vila Nova"'],
        ],
      },
      { why: "diretora na cidade: três pessoas", swap: [['"gestora"', '"diretora"']] },
      {
        why: "o dia exato entrega, mesmo com o resto largo",
        swap: [
          ['"gestora"', '"funcionária"'],
          ['"maio"', '"12 de maio"'],
        ],
      },
      { why: "alargou tudo e perdeu o mês", swap: [['"maio"', '"primeiro semestre"']] },
      { why: "valor fora da lista", swap: [['"cidade"', '"Brasil"']] },
    ],
  },
  "a-reclamacao-inteira": {
    accept: [
      // CPF e telefone com código, papéis com outros nomes, saúde alargada de outro jeito.
      {
        answer:
          'LIMPO = """\nSou USUARIA_1, CPF DOC_1.\nRetirei um livro em 2 de março, no empréstimo REGISTRO_1.\nO funcionário BALCAO_A prometeu renovar até 30/3.\nNo dia 16, a funcionária BALCAO_B disse que BALCAO_A não podia ter prometido e me cobrou o livro.\nNão fui ao balcão por uma questão pessoal.\nMeu telefone é FONE_1.\nQuero que mantenham o prazo.\n"""\n\nmostrar_codigos(LIMPO)\n',
      },
      // A linha da ausência saiu inteira: a tarefa não depende dela.
      { swap: [["Não fui ao balcão por um motivo de família.\n", ""]] },
      // Tudo em um parágrafo só.
      {
        answer:
          'LIMPO = """Sou a LEITORA_1. Retirei um livro em 2 de março (EMP_1). O ATENDENTE_1 prometeu renovar até 30 de março. No dia 16, a ATENDENTE_2 disse que o ATENDENTE_1 não podia ter prometido e me cobrou o livro. Peço que mantenham o prazo."""\n\nmostrar_codigos(LIMPO)\n',
      },
    ],
    reject: [
      { why: "o nome da leitora ficou", swap: [["Sou LEITORA_1.", "Sou Helena."]] },
      {
        why: "a leitora ficou sem código",
        swap: [["Sou LEITORA_1.", "Sou uma leitora da biblioteca."]],
      },
      {
        why: "só o primeiro nome do atendente saiu",
        swap: [["disse que ATENDENTE_1 não", "disse que Brito não"]],
      },
      {
        why: "o código da atendente foi feito com o nome",
        swap: [["a atendente ATENDENTE_2", "a atendente LUCIA_1"]],
      },
      {
        why: "o convite para entrar no cadastro ficou",
        swap: [["Quero que", "Se precisar, entre no meu cadastro.\nQuero que"]],
      },
      {
        why: "a doença ficou com outro nome",
        swap: [["por um motivo de família", "por um problema respiratório do meu filho"]],
      },
      { why: "o CPF ficou", swap: [["Sou LEITORA_1.", "Sou LEITORA_1, CPF 987.654.321-99."]] },
      {
        why: "o fim do CPF ficou",
        swap: [["Sou LEITORA_1.", "Sou LEITORA_1, CPF com final 99."]],
      },
      { why: "o telefone ficou", swap: [["Quero que", "Meu telefone é 5550-0142.\nQuero que"]] },
      { why: "o número do empréstimo ficou", swap: [["EMPRESTIMO_1", "EMP-20417"]] },
      {
        why: "o número do empréstimo sumiu sem código",
        swap: [[", no empréstimo EMPRESTIMO_1.", "."]],
      },
      {
        why: "os dois atendentes com o mesmo código",
        swap: [["a atendente ATENDENTE_2", "a atendente ATENDENTE_1"]],
      },
      {
        why: "quem prometeu mudou de código na outra frase",
        swap: [["disse que ATENDENTE_1 não", "disse que ATENDENTE_3 não"]],
      },
      {
        why: "a leitora com o código do atendente",
        swap: [["Sou LEITORA_1.", "Sou ATENDENTE_1."]],
      },
      {
        why: "a senha ganhou código em vez de sair",
        swap: [["Quero que", "Se precisar, entre com a senha SENHA_1.\nQuero que"]],
      },
      {
        why: "a doença ficou",
        swap: [["por um motivo de família", "porque meu filho tem asma"]],
      },
      {
        why: "a doença saiu e a saúde ficou",
        swap: [["por um motivo de família", "porque meu filho está em tratamento"]],
      },
      { why: "o prazo prometido sumiu", swap: [[" até 30 de março", ""]] },
      { why: "o que ela quer sumiu", swap: [["Quero que mantenham o prazo.\n", ""]] },
      {
        why: "asterisco em tudo",
        answer:
          'LIMPO = """\nSou ***.\nRetirei um livro em 2 de março, no empréstimo ***.\nO atendente *** prometeu renovar até 30 de março.\nNo dia 16, a atendente *** disse que *** não podia ter prometido e me cobrou o livro.\nQuero que mantenham o prazo.\n"""\n\nmostrar_codigos(LIMPO)\n',
      },
    ],
  },
};
