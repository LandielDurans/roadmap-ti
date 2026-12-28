import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "o-que-cada-campo-revela": {
    accept: [
      { answer: ["p", "p", "s", "s", "p", "n"] },
      { answer: ["pessoal", "pessoal", "sensível", "sensivel", "pessoal", "não"] },
    ],
    reject: [
      {
        why: "trata a observação do culto como simples horário",
        answer: ["P", "P", "S", "N", "P", "N"],
      },
      { why: "acha que placa não identifica", answer: ["P", "P", "S", "S", "N", "N"] },
      { why: "trata lesão como dado comum", answer: ["P", "P", "P", "S", "P", "N"] },
    ],
  },
  "o-que-sobrou-no-texto": {
    accept: [
      { swap: [['"Rafael": ""', '"Rafael": "", "62 anos": "60 a 69 anos"']] },
      { swap: [['"trabalha em pé"', '"pessoa conhecida na cidade"']] },
      {
        swap: [
          ['"Rafael": ""', '"Rafael": "acompanhante"'],
          ['"90000-0000": "[telefone]"', '"Ligar para 90000-0000 depois das 18h.": ""'],
        ],
      },
      {
        swap: [
          [
            '    "Cida Nunes": "paciente 1",\n    "Cida": "paciente 1",\n',
            '    "Cida": "P1",\n    "Nunes": "",\n',
          ],
          ['"a única padeira da vila": "trabalha em pé"', '", a única padeira da vila": ""'],
        ],
      },
    ],
    reject: [
      {
        why: "tira só a palavra única, e padeira de 62 anos ainda aponta para ela",
        swap: [['"a única padeira da vila": "trabalha em pé"', '"única ": ""']],
      },
      {
        why: "troca única por conhecida e deixa a padeira",
        swap: [['"a única padeira da vila": "trabalha em pé"', '"única": "conhecida"']],
      },
      { why: "esquece a segunda menção à paciente", swap: [['    "Cida": "paciente 1",\n', ""]] },
      { why: "esquece o filho", swap: [['    "Rafael": "",\n', ""]] },
      { why: "esquece o telefone", swap: [['    "90000-0000": "[telefone]",\n', ""]] },
      {
        why: "deixa a pista que aponta uma única pessoa",
        swap: [['    "a única padeira da vila": "trabalha em pé",\n', ""]],
      },
      {
        why: "apaga também a queixa",
        swap: [['"Rafael": ""', '"Rafael": "", "Dor no joelho direito ao subir escada.": ""']],
      },
    ],
  },
  "um-grupo-de-uma-pessoa": {
    accept: [{ swap: [["faixa = 10", "faixa = 20"]] }, { swap: [["faixa = 10", "faixa = 15"]] }],
    reject: [
      { why: "tira colunas e deixa a idade exata", swap: [["faixa = 10", "faixa = 1"]] },
      {
        why: "deixa o bairro junto",
        swap: [['colunas = ["idade"]', 'colunas = ["bairro", "idade"]']],
      },
      {
        why: "deixa a profissão junto",
        swap: [['colunas = ["idade"]', 'colunas = ["idade", "profissao"]']],
      },
      {
        why: "tira a idade, que é o que a tarefa pergunta",
        swap: [['colunas = ["idade"]', 'colunas = ["bairro"]']],
      },
      { why: "junta todo mundo num grupo só", swap: [["faixa = 10", "faixa = 100"]] },
      {
        why: "apaga pacientes",
        swap: [
          ["faixa = 10", "faixa = 20"],
          ['    ("Centro", 45, "vendedora"), ("Centro", 47, "motorista"),\n', ""],
        ],
      },
    ],
  },
  "apaguei-entao-sumiu": {
    accept: [{ answer: ["4", "2"] }],
    reject: [
      { why: "marca a linha que dá razão a ele em parte", answer: ["3", "4"] },
      { why: "marca o caso de quem avaliou a resposta", answer: ["2", "4", "6"] },
      { why: "só vê a cópia", answer: ["4"] },
    ],
  },
  "um-atributo-por-vez": {
    accept: [
      { swap: [['culpado = "bairro"', 'culpado = "Bairro"']] },
      { swap: [['troca = {"bairro": "Centro"}', "troca = {'bairro': 'Centro'}  # só um"]] },
    ],
    reject: [
      {
        why: "continua mudando dois de uma vez",
        swap: [['troca = {"bairro": "Centro"}', 'troca = {"genero": "M", "bairro": "Centro"}']],
      },
      {
        why: "testa o gênero, que não mexe na nota",
        swap: [['troca = {"bairro": "Centro"}', 'troca = {"genero": "M"}']],
      },
      {
        why: "acusa o gênero sem olhar a saída",
        swap: [['culpado = "bairro"', 'culpado = "genero"']],
      },
      {
        why: "a troca não muda nada: é o mesmo bairro",
        swap: [['troca = {"bairro": "Centro"}', 'troca = {"bairro": "Vila Nova"}']],
      },
    ],
  },
  "a-ficha-da-equipe": {
    accept: [
      {
        answer: `Pode: escrever avisos e legendas da clínica.
Nunca: diagnóstico ou CPF de paciente.
Antes de colar: tire os nomes.
Quem decide: a IA sugere, mas quem assina é a fisioterapeuta responsável.
Dúvida: fale com a Carla, do TI.`,
      },
      {
        answer: `Pode: traduzir um folheto que já é público.
Nunca:
nome, foto e exame de paciente.
Antes de colar: anonimize e mande só a coluna da queixa.
Quem decide: a ferramenta nunca decide; a gerente responde.
Dúvida: procure o RH antes de enviar.`,
      },
      {
        answer: `Pode: pedir ideias de post, revisar português de e-mail e traduzir folheto.
Nunca: prontuário, exame, CPF ou telefone de ninguém.
Antes de colar: apague nomes e fique só com a coluna da queixa.
Quem decide: sempre um humano da coordenação, nunca a nota do programa.
Dúvida: fale com a gerente antes de mandar.`,
      },
      {
        answer: `- Pode: montar o rascunho dos avisos da recepção
- Nunca: colar dados de pacientes, como nome, endereço e o que eles têm
- Antes de colar: substituir nomes por números e remover o campo de observações
- Quem decide: a dona da clínica assina qualquer recusa
- Dúvidas: responsável pelos dados, no ramal da administração`,
      },
      {
        answer: `Pode: resumir artigos públicos e escrever convites
Nunca: laudos, fotos e senhas
Antes de colar: retirar tudo o que aponta para uma pessoa, inclusive apelido
Quem decide: o profissional que atende o paciente
Dúvida: jurídico, antes de enviar; se já enviou, no mesmo dia`,
      },
      {
        answer: `Pode: escrever avisos e legendas da clínica.
Nunca: diagnóstico ou CPF de paciente.
Antes de colar: tire os nomes.
Quem decide: a IA sugere, mas quem assina é a fisioterapeuta responsável.
Dúvida: chame a encarregada de dados.`,
      },
      {
        answer: `Pode: escrever avisos e legendas da clínica.
Nunca: diagnóstico ou CPF de paciente.
Antes de colar: tire os nomes.
Quem decide: a ferramenta nunca decide; a gerente responde.
Dúvida: chame a encarregada de dados.`,
      },
      {
        answer: `Pode: escrever avisos e legendas da clínica.
Nunca: diagnóstico ou CPF de paciente.
Antes de colar: deixe só as colunas de data e horário.
Quem decide: a fisioterapeuta responsável.
Dúvida: chame a encarregada de dados.`,
      },
    ],
    reject: [
      {
        why: "a equipe só cumpre o que a ferramenta decidiu",
        answer: `Pode: escrever avisos e legendas da clínica.
Nunca: diagnóstico ou CPF de paciente.
Antes de colar: tire os nomes.
Quem decide: a IA decide e a equipe segue.
Dúvida: chame a encarregada de dados.`,
      },
      {
        why: "manda a dúvida de volta para a ferramenta",
        answer: `Pode: escrever avisos e legendas da clínica.
Nunca: diagnóstico ou CPF de paciente.
Antes de colar: tire os nomes.
Quem decide: a fisioterapeuta responsável.
Dúvida: fale com a IA.`,
      },
      {
        why: "o uso liberado ficou em branco",
        answer: `Pode:
- Nunca: diagnóstico ou CPF de paciente.
Antes de colar: tire os nomes.
Quem decide: a fisioterapeuta responsável.
Dúvida: chame a encarregada de dados.`,
      },
      {
        why: "fala do risco e não diz o que fazer",
        answer: `Pode: escrever avisos e legendas da clínica.
Nunca: diagnóstico ou CPF de paciente.
Antes de colar: pense no risco e confira todas as colunas.
Quem decide: a fisioterapeuta responsável.
Dúvida: chame a encarregada de dados.`,
      },
      {
        why: "o nunca vazio não pega carona na linha de baixo",
        answer: `Pode: escrever avisos e legendas da clínica.
Nunca:
Antes de colar: tire os nomes e o CPF.
Quem decide: a fisioterapeuta responsável.
Dúvida: chame a encarregada de dados.`,
      },
      {
        why: "deixa a decisão com um agente",
        answer: `Pode: escrever avisos e legendas da clínica.
Nunca: diagnóstico ou CPF de paciente.
Antes de colar: tire os nomes.
Quem decide: o agente de IA, sozinho.
Dúvida: chame a encarregada de dados.`,
      },
      { why: "só os rótulos", answer: "Pode:\nNunca:\nAntes de colar:\nQuem decide:\nDúvida:" },
      {
        why: "o nunca fica vago",
        answer: `Pode: escrever avisos e legendas da clínica.
Nunca: coisas confidenciais ou delicadas.
Antes de colar: tire os nomes.
Quem decide: a fisioterapeuta responsável.
Dúvida: chame a encarregada de dados.`,
      },
      {
        why: "deixa a decisão com a ferramenta",
        answer: `Pode: escrever avisos e legendas da clínica.
Nunca: diagnóstico ou CPF de paciente.
Antes de colar: tire os nomes.
Quem decide: a IA, com base na nota de cada pessoa.
Dúvida: chame a encarregada de dados.`,
      },
      {
        why: "não diz o que fazer antes de colar",
        answer: `Pode: escrever avisos e legendas da clínica.
Nunca: diagnóstico ou CPF de paciente.
Antes de colar: pense bem e tenha cuidado.
Quem decide: a fisioterapeuta responsável.
Dúvida: chame a encarregada de dados.`,
      },
      {
        why: "não diz quem procurar",
        answer: `Pode: escrever avisos e legendas da clínica.
Nunca: diagnóstico ou CPF de paciente.
Antes de colar: tire os nomes.
Quem decide: a fisioterapeuta responsável.
Dúvida: pesquise na internet.`,
      },
    ],
  },
};
