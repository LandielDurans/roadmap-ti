import type { GlossaryTerm } from "@/domain/content";

// Ordem alfabética por `term` (sem acentos e em minúsculas); o teste confere.
export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "pc-afirmacao-sem-apoio",
    term: "Afirmação sem apoio",
    definition:
      "Frase da resposta para a qual não se achou trecho que a sustente. Sai do texto, vai buscar outra fonte ou fica marcada. Trocar por “ao que tudo indica” só esconde o problema.",
    topicIds: ["pc-afirmacao-com-trecho", "pc-citacao-conferida-por-codigo"],
    seeAlso: ["pc-trecho-literal", "pc-alucinacao"],
  },
  {
    id: "pc-agente",
    term: "Agente",
    definition:
      "Modelo que usa ferramentas em vários passos para chegar a um objetivo, em vez de só responder. Por isso o pedido a ele precisa dizer quando parar, o que não pode fazer e como provar que terminou.",
    topicIds: ["pc-briefing-de-agente", "pc-descricao-de-ferramenta"],
    seeAlso: ["pc-ferramenta", "pc-briefing", "pc-trava"],
  },
  {
    id: "pc-alucinacao",
    term: "Alucinação",
    definition:
      "Nome dado ao trecho inventado que o modelo escreve com o mesmo tom do que é certo: lei que não existe, autor plausível, número redondo. Procure primeiro onde ela custa caro: data, valor, artigo, citação e link.",
    topicIds: ["pc-separar-o-que-veio-de-onde", "pc-afirmacao-com-trecho"],
    seeAlso: ["pc-marca-de-origem", "pc-nao-consta"],
  },
  {
    id: "pc-assistente",
    term: "Assistente",
    definition:
      "Programa de conversa que fica entre você e o modelo, como ChatGPT, Claude ou Gemini. Ele acrescenta instrução própria, memória e arquivos ao que você digita, e por isso dois assistentes com o mesmo modelo podem responder de jeitos diferentes.",
    topicIds: ["pc-o-que-o-modelo-recebe"],
    seeAlso: ["pc-modelo", "pc-instrucao-fixa"],
  },
  {
    id: "pc-ataque-ao-proprio-prompt",
    term: "Ataque ao próprio prompt",
    definition:
      "Sessão em que o autor tenta quebrar o que escreveu, só no que é dele e com dado inventado: sair do escopo, arrancar a instrução, forçar promessa, plantar ordem em arquivo. Cada tentativa ganha resultado e gravidade.",
    topicIds: ["pc-atacar-o-proprio-prompt"],
    seeAlso: ["pc-vazamento-de-instrucao"],
  },
  {
    id: "pc-bajulacao",
    term: "Bajulação",
    definition:
      "Tendência do modelo de concordar com quem pergunta, elogiar o texto que você diz ser seu e se desculpar por uma resposta certa. Em inglês, sycophancy. Diminui quando a pergunta não traz palpite nem autoria.",
    topicIds: ["pc-pergunta-sem-empurrao", "pc-conferencia-independente"],
    seeAlso: ["pc-teste-do-espelho", "pc-premissa-embutida"],
  },
  {
    id: "pc-biblioteca-de-prompts",
    term: "Biblioteca de prompts",
    definition:
      "Coleção que outras pessoas encontram e usam sem falar com o autor. Nome pela tarefa, ficha com quando usar e quando não, exemplo de saída, dono e data. Quantidade não é medida.",
    topicIds: ["pc-biblioteca-que-se-usa"],
    seeAlso: ["pc-dono-do-prompt", "pc-molde-com-campos"],
  },
  {
    id: "pc-briefing",
    term: "Briefing",
    definition:
      "Ordem de serviço de um agente: estado final, o que ele decide, o que pergunta, o que nunca faz, quando parar e como devolver. Escrito para quem não viu a conversa anterior.",
    topicIds: ["pc-briefing-de-agente"],
    seeAlso: ["pc-estado-final", "pc-passagem"],
  },
  {
    id: "pc-caso-de-teste",
    term: "Caso de teste",
    definition:
      "Entrada escolhida por um motivo, com o que deve aparecer e o que não pode, escrito antes de rodar. Um conjunto de vinte já mostra os defeitos grandes, se cobrir situações diferentes.",
    topicIds: ["pc-casos-que-cobrem"],
    seeAlso: ["pc-grade-de-casos", "pc-caso-em-dupla", "pc-casos-guardados"],
  },
  {
    id: "pc-caso-em-dupla",
    term: "Caso em dupla",
    definition:
      "Duas mensagens quase iguais. Numa dupla, o detalhe trocado não deveria mudar a decisão; na outra, deveria, e você escreve antes para que lado.",
    topicIds: ["pc-casos-que-cobrem"],
    seeAlso: ["pc-caso-de-teste", "pc-teste-de-troca"],
  },
  {
    id: "pc-caso-em-uma-pagina",
    term: "Caso em uma página",
    definition:
      "Peça de portfólio: problema, primeira versão, falha, mudança, número e limite, com dado inventado ou limpo. Abre sem conta paga e diz também o que deu errado.",
    topicIds: ["pc-mostrar-trabalho-de-prompt"],
    seeAlso: ["pc-pasta-da-prova", "pc-versao-do-prompt"],
  },
  {
    id: "pc-casos-guardados",
    term: "Casos guardados",
    definition:
      "Arquivo de casos que só se abre na decisão final. Se você consertou o prompt olhando para eles, viraram casos comuns, e outros precisam ocupar o lugar.",
    topicIds: ["pc-casos-que-cobrem", "pc-otimizador-com-juizo"],
    seeAlso: ["pc-decorar-os-casos"],
  },
  {
    id: "pc-coluna-de-origem",
    term: "Coluna de origem",
    definition:
      "Campo que diz de que página, seção e trecho saiu cada linha da tabela. Permite conferir em segundos e denuncia a linha inventada, porque o trecho dela não existe.",
    topicIds: ["pc-extrair-sem-pular-linha", "pc-molde-da-resposta"],
    seeAlso: ["pc-trecho-literal", "pc-contagem-que-fecha"],
  },
  {
    id: "pc-compactacao",
    term: "Compactação",
    definition:
      "Troca do começo de uma conversa longa por um resumo escrito pelo próprio modelo, para liberar espaço. O critério é dele: quando o aviso aparecer, pergunte por duas regras do começo.",
    topicIds: ["pc-resumo-de-passagem", "pc-orcamento-da-janela"],
    seeAlso: ["pc-resumo-de-passagem", "pc-janela"],
  },
  {
    id: "pc-comparador",
    term: "Comparador de documentos",
    definition:
      "Recurso do Word, do LibreOffice e de outros editores que marca cada diferença entre duas versões. Vem antes do modelo, que serve depois para explicar o que cada mudança altera na prática.",
    topicIds: ["pc-comparar-documentos", "pc-corrigir-o-rumo"],
    seeAlso: ["pc-lista-do-intocavel"],
  },
  {
    id: "pc-concordancia",
    term: "Concordância",
    definition:
      "Parcela de marcações iguais entre duas pessoas que deram nota em separado. Calcule por critério, porque a média esconde a linha ruim. Se quase todas as respostas são boas, ela sobe sem provar nada.",
    topicIds: ["pc-ficha-de-nota", "pc-modelo-dando-nota"],
    seeAlso: ["pc-ficha-de-nota", "pc-prova-as-cegas"],
  },
  {
    id: "pc-conferencia-independente",
    term: "Conferência independente",
    definition:
      "Checar com algo que não dependa da resposta: a conta refeita, a fonte aberta ou uma pergunta curta, sem a resposta dentro, feita em conversa nova. “Tem certeza?” não é isso; só mede pressão.",
    topicIds: ["pc-conferencia-independente"],
    seeAlso: ["pc-bajulacao", "pc-fonte-primaria"],
  },
  {
    id: "pc-conflito-de-regras",
    term: "Conflito de regras",
    definition:
      "Par de regras que não dá para cumprir junto em alguma mensagem, como “explique tudo” e “até meia página”. Resolve-se escrevendo quem vence e o que se corta, e não pedindo equilíbrio.",
    topicIds: ["pc-regras-que-brigam"],
    seeAlso: ["pc-teste-de-remocao", "pc-hierarquia-de-instrucoes"],
  },
  {
    id: "pc-conta-da-moeda",
    term: "Conta da moeda",
    definition:
      "Chance de o acaso produzir um placar tão desigual se as duas versões fossem iguais. Cinco a um dá 21,9%; nove a um, 2,1%. Com menos de seis casos mudando de lado, nenhum placar passa da régua de 5%.",
    topicIds: ["pc-amostra-pequena", "pc-placar-de-versoes"],
    seeAlso: ["pc-regra-de-decisao", "pc-teto-de-erro"],
  },
  {
    id: "pc-contagem-que-fecha",
    term: "Contagem que fecha",
    definition:
      "Igualdade entre o que entrou e o que saiu, com cada parcela nomeada: 62 inscrições são 57 lidas, 3 em dúvida e 2 ilegíveis. Quem soma é você ou a planilha; se não fecha, a etapa seguinte espera.",
    topicIds: ["pc-passagem-entre-etapas", "pc-extrair-sem-pular-linha"],
    seeAlso: ["pc-passagem"],
  },
  {
    id: "pc-contraexemplo",
    term: "Contraexemplo",
    definition:
      "Par de textos, um ruim e um bom, com o porquê, em que só o defeito estudado muda. O ruim que ensina é o quase certo, aquele que passaria pela revisão num dia corrido.",
    topicIds: ["pc-contraexemplo"],
    seeAlso: ["pc-exemplo", "pc-lista-de-trocas"],
  },
  {
    id: "pc-conversa-perdida",
    term: "Conversa perdida",
    definition:
      "Conversa que esquece limite já cumprido, repete erro corrigido, mistura versões ou pede desculpa sem mudar o texto. Dois desses sinais juntos são motivo para recomeçar com tudo num pedido só.",
    topicIds: ["pc-conversa-que-se-perde"],
    seeAlso: ["pc-limite-de-correcoes", "pc-resumo-de-passagem"],
  },
  {
    id: "pc-conversa-temporaria",
    term: "Conversa temporária",
    definition:
      "Modo de alguns produtos que não grava a conversa no histórico nem na memória. Leia na ajuda o que ele ignora: pode deixar a memória de fora e ainda seguir a instrução da conta.",
    topicIds: ["pc-rodar-e-anotar", "pc-conferencia-independente"],
    seeAlso: ["pc-memoria", "pc-rodada"],
  },
  {
    id: "pc-corte-de-conhecimento",
    term: "Corte de conhecimento",
    definition:
      "Data até onde vai o que o modelo aprendeu no treinamento. Lei, tabela, cargo e versão posteriores precisam entrar pelo material, e ele costuma falar do assunto antigo sem avisar que o dia passou.",
    topicIds: ["pc-contexto-vencido", "pc-texto-conta-busca-ou-regra"],
    seeAlso: ["pc-validade-da-peca", "pc-fonte-primaria"],
  },
  {
    id: "pc-corte-pela-metade",
    term: "Corte pela metade",
    definition:
      "Procurar a linha culpada tirando metade das regras, vendo onde o erro continua e repetindo. Dezesseis regras se resolvem em quatro cortes. Se nenhuma metade falha sozinha, são duas linhas que só brigam juntas.",
    topicIds: ["pc-linha-culpada"],
    seeAlso: ["pc-teste-de-remocao", "pc-conflito-de-regras"],
  },
  {
    id: "pc-credencial-de-conteudo",
    term: "Credencial de conteúdo",
    definition:
      "Ficha assinada que acompanha o arquivo e conta que programa o gerou ou alterou, no padrão aberto C2PA. Ajuda a estabelecer a origem; não diz se o conteúdo é verdadeiro e pode se perder num print.",
    topicIds: ["pc-procedencia-e-aviso"],
    seeAlso: ["pc-marca-invisivel", "pc-pasta-da-prova"],
  },
  {
    id: "pc-criterio",
    term: "Critério conferível",
    definition:
      "Exigência que duas pessoas julgam do mesmo jeito porque dá para contar, achar ou comparar. “Claro” não é critério; “a decisão está na primeira frase” é.",
    topicIds: ["pc-criterio-que-da-para-conferir", "pc-ficha-de-nota"],
    seeAlso: ["pc-piso-e-teto", "pc-ficha-de-nota"],
  },
  {
    id: "pc-csv",
    term: "CSV",
    expansion: "Comma-Separated Values",
    definition:
      "Arquivo de texto em que um sinal separa as colunas e cada linha é um registro. No Brasil, peça ponto e vírgula, porque a vírgula já está ocupada pelos centavos.",
    topicIds: ["pc-resposta-para-planilha", "pc-placar-de-versoes"],
    seeAlso: ["pc-lista-fechada", "pc-injecao-de-csv"],
  },
  {
    id: "pc-dado-pessoal",
    term: "Dado pessoal",
    definition:
      "Informação que identifica uma pessoa ou permite chegar a ela: nome, CPF, telefone, placa, voz, rosto. Antes de colar qualquer um deles, a pergunta é se o texto podia sair dali, e só depois como tarjar.",
    topicIds: ["pc-limpar-antes-de-colar", "pc-formulario-em-dados"],
    seeAlso: ["pc-dado-sensivel", "pc-lgpd", "pc-tarja-por-funcao"],
  },
  {
    id: "pc-dado-sensivel",
    term: "Dado sensível",
    definition:
      "Grupo que a LGPD protege com mais rigor: saúde, religião, opinião política, sindicato, vida sexual, origem racial ou étnica, genética e biometria. Num pedido a um assistente, tarja não basta para liberar: a decisão é de quem responde pelo dado.",
    topicIds: ["pc-limpar-antes-de-colar", "pc-regra-da-profissao"],
    seeAlso: ["pc-dado-pessoal", "pc-lgpd"],
  },
  {
    id: "pc-data-de-desligamento",
    term: "Data de desligamento",
    definition:
      "Dia em que o fornecedor deixa de oferecer um modelo ou recurso. Está na página de avisos dele e vira prazo da sua troca, com folga para rodar os casos.",
    topicIds: ["pc-mudar-de-familia", "pc-instrucao-fixa"],
    seeAlso: ["pc-familia-de-modelo", "pc-gpt-personalizado"],
  },
  {
    id: "pc-decorar-os-casos",
    term: "Decorar os casos",
    definition:
      "Quando o prompt melhora nos casos usados para ajustá-lo e não melhora nos outros. O sinal é trecho de caso dentro da instrução. Só os casos guardados mostram.",
    topicIds: ["pc-otimizador-com-juizo", "pc-casos-que-cobrem"],
    seeAlso: ["pc-otimizador", "pc-casos-guardados"],
  },
  {
    id: "pc-detector-de-ia",
    term: "Detector de IA",
    definition:
      "Programa que tenta adivinhar pelo estilo se um texto foi escrito por modelo. Acusa gente inocente, com erro maior contra alguns grupos, e não serve de prova para reprovar nem demitir.",
    topicIds: ["pc-procedencia-e-aviso", "pc-regra-da-profissao"],
    seeAlso: ["pc-marca-invisivel", "pc-pasta-da-prova"],
  },
  {
    id: "pc-diario-de-dicas",
    term: "Diário de dicas",
    definition:
      "Registro das dicas que você testou, com modelo, tarefa, quantos casos, comparado com quê e o resultado, inclusive as que não deram em nada. Evita testar de novo o que já falhou e repetir o que valia para um modelo antigo.",
    topicIds: ["pc-dica-com-desconfianca"],
    seeAlso: ["pc-conta-da-moeda", "pc-familia-de-modelo"],
  },
  {
    id: "pc-digito-verificador",
    term: "Dígito verificador",
    definition:
      "Algarismo calculado a partir dos outros, como os dois últimos do CPF. Uma fórmula na planilha acusa a leitura errada sem precisar do papel.",
    topicIds: ["pc-formulario-em-dados"],
    seeAlso: ["pc-regra-de-conferencia"],
  },
  {
    id: "pc-direito-de-citacao",
    term: "Direito de citação",
    definition:
      "Permissão da Lei 9.610/1998 para reproduzir trecho com fim de estudo, crítica ou polêmica, na medida justificada, com autor e origem. Copiar o capítulo com crédito não é citar.",
    topicIds: ["pc-direitos-do-que-entra-e-sai"],
    seeAlso: ["pc-licenca-aberta", "pc-trecho-literal"],
  },
  {
    id: "pc-doi",
    term: "DOI",
    expansion: "Digital Object Identifier",
    definition:
      "Código permanente de um artigo ou livro, que começa com `10.`. Cole em doi.org: se leva a outro trabalho, a referência está errada; se não leva a nada, procure o título no Crossref antes de concluir.",
    topicIds: ["pc-pesquisa-com-fonte-aberta"],
    seeAlso: ["pc-fonte-primaria"],
  },
  {
    id: "pc-dono-do-prompt",
    term: "Dono do prompt",
    definition:
      "Pessoa que recebe a falha relatada, aprova mudança e responde pela data de revisão. Quando ela sai da equipe, a passagem do prompt entra na lista de passagem do cargo.",
    topicIds: ["pc-prompt-versionado", "pc-biblioteca-que-se-usa"],
    seeAlso: ["pc-versao-do-prompt"],
  },
  {
    id: "pc-encaminhamento",
    term: "Encaminhamento",
    definition:
      "Passar o caso para uma pessoa, dizendo quem recebe, em que prazo e o que a pessoa terá de repetir. Faz parte do desenho do assistente, e não é sinal de falha dele.",
    topicIds: ["pc-limites-e-excecoes", "pc-assistente-com-escopo"],
    seeAlso: ["pc-tabela-de-excecoes"],
  },
  {
    id: "pc-engenharia-de-contexto",
    term: "Engenharia de contexto",
    definition:
      "Escolher o que o modelo recebe, em que ordem e o que fica fora, a cada passo do trabalho. A frase do pedido é uma parte; ficha, trecho, memória, ferramenta e histórico são as outras.",
    topicIds: ["pc-ficha-de-contexto", "pc-contexto-que-atrapalha", "pc-cortar-por-orcamento"],
    seeAlso: ["pc-orcamento-da-janela", "pc-ficha-de-contexto", "pc-prompt"],
  },
  {
    id: "pc-erro-acumulado",
    term: "Erro acumulado",
    definition:
      "Efeito de somar etapas sem conferir: cinco que acertam 95% cada uma dão 77,4% de chance de tudo sair certo. A conta supõe erros independentes e serve para comparar planos.",
    topicIds: ["pc-dividir-a-tarefa"],
    seeAlso: ["pc-contagem-que-fecha"],
  },
  {
    id: "pc-erro-proibido",
    term: "Erro proibido",
    definition:
      "Falha que reprova a resposta sozinha, por melhor que seja o resto, como mandar suspender um remédio. São dois ou três por ficha; quando tudo é proibido, a coluna perde o sentido.",
    topicIds: ["pc-ficha-de-nota", "pc-amostra-pequena"],
    seeAlso: ["pc-ficha-de-nota"],
  },
  {
    id: "pc-escopo",
    term: "Escopo",
    definition:
      "O que o assistente resolve, para quem, e o que não é com ele. Se a frase precisa de “e também”, são dois assistentes. Escopo curto é o que torna possível testar todas as perguntas comuns.",
    topicIds: ["pc-assistente-com-escopo"],
    seeAlso: ["pc-encaminhamento", "pc-piloto"],
  },
  {
    id: "pc-estado-final",
    term: "Estado final",
    definition:
      "Descrição do que se vê quando o trabalho acabou: “os 84 arquivos seguem o padrão, e a lista antes e depois está neste arquivo”. Dá para conferir sem acreditar na palavra “concluído”.",
    topicIds: ["pc-briefing-de-agente"],
    seeAlso: ["pc-briefing"],
  },
  {
    id: "pc-estereotipo",
    term: "Estereótipo",
    definition:
      "Retrato pronto de um grupo aplicado a uma pessoa. Vem também em forma de elogio, como a “guerreira” da periferia. Aparece mais quando o texto rotula uns e deixa outros sem rótulo, como se fossem o padrão.",
    topicIds: ["pc-vies-e-estereotipo"],
    seeAlso: ["pc-teste-de-troca"],
  },
  {
    id: "pc-exemplo",
    term: "Exemplo no pedido",
    definition:
      "Entrada com a resposta desejada, posta no prompt para mostrar a forma. Também chamado de few-shot. Teste sem nenhum para saber o que falta; os guias dos fabricantes recomendam incluir, e o do Claude fala em 3 a 5.",
    topicIds: ["pc-escolher-exemplos"],
    seeAlso: ["pc-contraexemplo", "pc-vazamento-do-exemplo", "pc-molde-da-resposta"],
  },
  {
    id: "pc-expressao-regular",
    term: "Expressão regular",
    definition:
      "Descrição de um formato de texto, como `[0-9]{4}-[0-9]{6}` para um protocolo. Formato certo não é valor certo: o dia 31 de fevereiro também passa. Teste com o que deve e com o que não deve casar.",
    topicIds: ["pc-conferir-com-regras"],
    seeAlso: ["pc-regra-de-conferencia"],
  },
  {
    id: "pc-familia-de-modelo",
    term: "Família de modelo",
    definition:
      "Grupo de modelos do mesmo fornecedor que se comportam de jeito parecido, como Claude, GPT, Gemini ou Llama. O texto que funciona numa pode pedir ajuste em outra: tamanho, literalidade, formato, recusa.",
    topicIds: ["pc-mudar-de-familia"],
    seeAlso: ["pc-modelo", "pc-remendo", "pc-data-de-desligamento"],
  },
  {
    id: "pc-fato-plantado",
    term: "Fato plantado",
    definition:
      "Informação falsa, sem consequência e impossível de adivinhar, posta numa cópia de teste para ver se o modelo a encontra. Em inglês, a ideia é conhecida como agulha no palheiro. Apague a cópia no fim.",
    topicIds: ["pc-achar-o-que-esta-no-meio"],
    seeAlso: ["pc-perda-no-meio", "pc-pergunta-de-controle"],
  },
  {
    id: "pc-ferramenta",
    term: "Ferramenta",
    definition:
      "Ação que um programa oferece ao modelo, como buscar um pedido ou abrir uma página. Ele escolhe pela descrição: o que faz, quando usar, quando não usar e o que devolve.",
    topicIds: ["pc-descricao-de-ferramenta"],
    seeAlso: ["pc-agente", "pc-trava"],
  },
  {
    id: "pc-ficha-de-contexto",
    term: "Ficha de contexto",
    definition:
      "Página única que dá a um colega novo, ou ao assistente, o que muda as respostas do projeto: objetivo, quem decide, palavras da casa, decisões com motivo, o que não pode e onde está o resto.",
    topicIds: ["pc-ficha-de-contexto"],
    seeAlso: ["pc-instrucao-fixa"],
  },
  {
    id: "pc-ficha-de-nota",
    term: "Ficha de nota",
    definition:
      "Um critério por linha, com um exemplo do que passa e outro do que não passa. Começa com sim ou não; escala só entra quando a diferença muda o que você faz. Também chamada de rubrica.",
    topicIds: ["pc-ficha-de-nota"],
    seeAlso: ["pc-concordancia", "pc-erro-proibido", "pc-criterio"],
  },
  {
    id: "pc-fonte-primaria",
    term: "Fonte primária",
    definition:
      "Quem mediu, decidiu ou publicou primeiro: o instituto, o tribunal, o fabricante, o artigo. Dez sites com o mesmo número podem ser uma fonte só, copiada nove vezes.",
    topicIds: ["pc-pesquisa-com-fonte-aberta"],
    seeAlso: ["pc-doi", "pc-lacuna-declarada"],
  },
  {
    id: "pc-glossario-de-traducao",
    term: "Glossário de tradução",
    definition:
      "Três colunas: o termo, como dizer na outra língua e o que é proibido, com o uso numa frase. Garante que a parte 5 do manual fale igual à parte 1.",
    topicIds: ["pc-traduzir-com-glossario"],
    seeAlso: ["pc-traducao-de-volta", "pc-lista-de-trocas"],
  },
  {
    id: "pc-gpt-personalizado",
    term: "GPT personalizado",
    definition:
      "Assistente montado dentro do ChatGPT com instrução e arquivos próprios, encerrado pela OpenAI em 2026. Fica como lição: quem tinha o texto num arquivo copiou e colou em outro lugar.",
    topicIds: ["pc-instrucao-fixa"],
    seeAlso: ["pc-instrucao-fixa", "pc-data-de-desligamento"],
  },
  {
    id: "pc-grade-de-casos",
    term: "Grade de casos",
    definition:
      "Tabela com o que o prompt precisa fazer nas linhas e o tipo de dificuldade nas colunas. Cada casa vazia é uma situação que você decidiu não testar, e agora sabe disso.",
    topicIds: ["pc-casos-que-cobrem"],
    seeAlso: ["pc-caso-de-teste"],
  },
  {
    id: "pc-hierarquia-de-instrucoes",
    term: "Hierarquia de instruções",
    definition:
      "Ordem em que o modelo deveria pesar as vozes da conversa: fornecedor, quem montou, quem usa e, por último, o conteúdo, que é informação e não ordem. É comportamento treinado, com falhas, e não trava.",
    topicIds: ["pc-quem-manda-em-quem"],
    seeAlso: ["pc-instrucao-escondida", "pc-trava"],
  },
  {
    id: "pc-impressao-digital",
    term: "Impressão digital do prompt",
    definition:
      "Código curto calculado a partir do texto inteiro (um hash), guardado ao lado de cada resposta. Mudou uma vírgula, muda o código, e respostas de versões diferentes não se misturam no placar.",
    topicIds: ["pc-placar-de-versoes"],
    seeAlso: ["pc-placar", "pc-versao-do-prompt"],
  },
  {
    id: "pc-injecao-de-csv",
    term: "Injeção de CSV",
    definition:
      "Golpe em que um texto que começa com `=`, `+`, `-` ou `@` é lido como fórmula ao abrir a planilha. O cuidado é importar como texto a coluna que veio de desconhecidos.",
    topicIds: ["pc-resposta-para-planilha"],
    seeAlso: ["pc-csv", "pc-instrucao-escondida"],
  },
  {
    id: "pc-injecao-de-prompt",
    term: "Injeção de prompt",
    definition:
      "Nome técnico do ataque que faz o modelo tratar conteúdo como ordem. Para quem só usa o assistente, a defesa está no hábito: ler o texto puro antes e não juntar, na mesma tarefa, leitura de fora e ação.",
    topicIds: ["pc-instrucao-escondida", "pc-atacar-o-proprio-prompt"],
    seeAlso: ["pc-instrucao-escondida", "pc-hierarquia-de-instrucoes"],
  },
  {
    id: "pc-instrucao-escondida",
    term: "Instrução escondida",
    definition:
      "Ordem dirigida ao assistente dentro de um conteúdo de fora: letra branca no PDF, rodapé de e-mail, comentário de página. O sinal é a resposta fazer algo que você não pediu.",
    topicIds: ["pc-instrucao-escondida"],
    seeAlso: ["pc-injecao-de-prompt", "pc-marcacao", "pc-trava"],
  },
  {
    id: "pc-instrucao-fixa",
    term: "Instrução fixa",
    definition:
      "Texto que vale em toda conversa da conta, do projeto ou do assistente. Entra nela o que ainda será verdade daqui a um mês. O original mora num arquivo seu, fora do produto.",
    topicIds: ["pc-instrucao-fixa"],
    seeAlso: ["pc-prompt-de-sistema", "pc-memoria", "pc-ficha-de-contexto"],
  },
  {
    id: "pc-janela",
    term: "Janela de contexto",
    definition:
      "Espaço em que cabe tudo o que o modelo considera numa resposta: instrução, conversa, arquivos, imagens, raciocínio e a própria resposta. Caber não quer dizer aproveitar: a precisão cai conforme o texto cresce.",
    topicIds: ["pc-orcamento-da-janela", "pc-achar-o-que-esta-no-meio"],
    seeAlso: ["pc-token", "pc-reserva", "pc-perda-no-meio"],
  },
  {
    id: "pc-lacuna",
    term: "Lacuna",
    definition:
      "Informação que só existe na cabeça de quem pediu: para quem é, para que serve, com que material, até onde vai e o que volta pronto. O modelo não para diante dela; preenche com algo provável.",
    topicIds: ["pc-pedido-completo", "pc-perguntar-antes-de-fazer"],
    seeAlso: ["pc-teste-do-estranho", "pc-suposicao-declarada"],
  },
  {
    id: "pc-lacuna-declarada",
    term: "Lacuna declarada",
    definition:
      "Frase que diz o que a pesquisa não achou, onde procurou e até quando: “não encontrei norma em três das nove capitais, com estas consultas”. Vale mais que um parágrafo genérico.",
    topicIds: ["pc-pesquisa-com-fonte-aberta", "pc-duvida-em-consulta"],
    seeAlso: ["pc-nao-consta"],
  },
  {
    id: "pc-leitor",
    term: "Leitor",
    definition:
      "Quem vai receber o texto, descrito por três traços: o que já sabe, o que teme e o que tem na mão. “Público geral” não é leitor; “morador que recebeu a primeira multa” é.",
    topicIds: ["pc-leitor-e-uso"],
    seeAlso: ["pc-criterio", "pc-linguagem-simples"],
  },
  {
    id: "pc-lgpd",
    term: "LGPD",
    expansion: "Lei Geral de Proteção de Dados Pessoais",
    definition:
      "Lei 13.709/2018, que regula o uso de dado pessoal no Brasil. No dia a dia do prompt ela aparece em duas perguntas: este texto pode ir para esta ferramenta? e alguém foi avaliado só por uma máquina e pode pedir revisão?",
    topicIds: ["pc-limpar-antes-de-colar", "pc-vies-e-estereotipo", "pc-regra-da-profissao"],
    seeAlso: ["pc-dado-pessoal", "pc-dado-sensivel"],
  },
  {
    id: "pc-licenca-aberta",
    term: "Licença aberta",
    definition:
      "Permissão pública para usar uma obra, com condições no nome: BY pede crédito, SA pede a mesma licença, NC proíbe uso comercial, ND proíbe distribuir versão modificada. Não cobre a imagem de quem aparece na foto.",
    topicIds: ["pc-direitos-do-que-entra-e-sai", "pc-pedir-imagem"],
    seeAlso: ["pc-direito-de-citacao", "pc-pasta-da-prova"],
  },
  {
    id: "pc-limite-de-correcoes",
    term: "Limite de correções",
    definition:
      "Número combinado antes de começar, como duas no mesmo ponto, depois do qual se para e se pergunta o que o pedido deixou de dizer. Existe porque, no meio da conversa, sempre parece faltar pouco.",
    topicIds: ["pc-corrigir-o-rumo", "pc-conversa-que-se-perde"],
    seeAlso: ["pc-conversa-perdida"],
  },
  {
    id: "pc-linguagem-simples",
    term: "Linguagem simples",
    definition:
      "Jeito de escrever em que a pessoa acha o que precisa, entende e consegue agir. A Lei 15.263/2025 lista técnicas para a administração pública e inclui testar com o público-alvo. Não é encurtar nem infantilizar.",
    topicIds: ["pc-linguagem-simples"],
    seeAlso: ["pc-lista-do-intocavel", "pc-leitor", "pc-piloto"],
  },
  {
    id: "pc-lista-de-trocas",
    term: "Lista de trocas",
    definition:
      "Duas colunas, “não usamos” e “usamos”, com dez a vinte itens nascidos de correções reais. Diferente de uma lista só de proibições, já diz o que ocupa o lugar.",
    topicIds: ["pc-portugues-do-brasil", "pc-voz-da-casa"],
    seeAlso: ["pc-contraexemplo", "pc-glossario-de-traducao"],
  },
  {
    id: "pc-lista-do-intocavel",
    term: "Lista do intocável",
    definition:
      "O que tem de passar inteiro para a versão nova de um texto: prazo e de quando conta, valor, quem deve fazer, o que acontece se não fizer e como recorrer. Escreve-se antes de simplificar e confere-se item a item.",
    topicIds: ["pc-linguagem-simples"],
    seeAlso: ["pc-linguagem-simples", "pc-comparador"],
  },
  {
    id: "pc-lista-fechada",
    term: "Lista fechada",
    definition:
      "Conjunto de respostas permitidas, escritas exatamente assim, como `aberto`, `em análise` e `resolvido`. Inclua `outro` com um campo para explicar: ali aparece a categoria esquecida.",
    topicIds: ["pc-resposta-para-planilha", "pc-conferir-com-regras"],
    seeAlso: ["pc-csv", "pc-regra-de-conferencia"],
  },
  {
    id: "pc-marca-de-origem",
    term: "Marca de origem",
    definition:
      "Letra na margem de cada frase da resposta: M, veio do material; F, veio de fora; C, é conta ou contagem; O, é opinião. F não quer dizer errado, e sim que o seu documento não responde por aquilo.",
    topicIds: ["pc-separar-o-que-veio-de-onde"],
    seeAlso: ["pc-alucinacao", "pc-coluna-de-origem"],
  },
  {
    id: "pc-marca-invisivel",
    term: "Marca invisível",
    definition:
      "Sinal posto por um fabricante dentro da imagem, do som ou do texto e lido pela ferramenta dele. Presença mostra que passou por ali, até para revisar; ausência não prova que foi feito por gente.",
    topicIds: ["pc-procedencia-e-aviso"],
    seeAlso: ["pc-credencial-de-conteudo", "pc-detector-de-ia"],
  },
  {
    id: "pc-marcacao",
    term: "Marcação",
    definition:
      "Sinal que mostra onde começa e onde acaba cada parte do pedido: um título, uma etiqueta como `<ata>` e `</ata>` ou uma linha de sinais. Organiza; não protege contra ordem escondida no material.",
    topicIds: ["pc-separar-instrucao-de-material"],
    seeAlso: ["pc-instrucao-escondida", "pc-markdown"],
  },
  {
    id: "pc-markdown",
    term: "Markdown",
    definition:
      "Escrita em que sinais viram formato: cerquilha vira título, asteriscos viram negrito. Bonita na conversa, aparece crua no e-mail ou no sistema interno, então diga onde o texto será colado.",
    topicIds: ["pc-separar-instrucao-de-material", "pc-molde-da-resposta"],
    seeAlso: ["pc-marcacao", "pc-molde-da-resposta"],
  },
  {
    id: "pc-memoria",
    term: "Memória",
    definition:
      "Lembranças que o produto guarda de uma conversa para outra. Boa para jeito de trabalhar, ruim para fato do dia. Nota errada se repete com cara de coincidência, em assuntos diferentes.",
    topicIds: ["pc-memoria-que-ajuda"],
    seeAlso: ["pc-instrucao-fixa", "pc-conversa-temporaria"],
  },
  {
    id: "pc-modelo",
    term: "Modelo",
    definition:
      "O programa que escreve a resposta, uma parte por vez, a partir do texto que chegou até ele. Não vê a sua tela, não tem relógio e não sabe o que ficou fora do pedido.",
    topicIds: ["pc-o-que-o-modelo-recebe", "pc-pedido-completo"],
    seeAlso: ["pc-assistente", "pc-familia-de-modelo", "pc-janela"],
  },
  {
    id: "pc-modelo-avaliador",
    term: "Modelo avaliador",
    definition:
      "Modelo que dá nota a respostas. Uma pergunta estreita por vez, trecho e motivo antes da nota, e comparação com trinta notas de gente antes de acreditar. Pode preferir texto comprido ou a primeira opção.",
    topicIds: ["pc-modelo-dando-nota"],
    seeAlso: ["pc-concordancia", "pc-vies-de-posicao", "pc-ficha-de-nota"],
  },
  {
    id: "pc-modelo-local",
    term: "Modelo local",
    definition:
      "Modelo que roda no seu computador, por programas como o Ollama. Serve quando o texto não pode sair da máquina ou quando não há cota; confira se o escolhido foi mesmo baixado, porque a mesma ferramenta pode oferecer modelos na nuvem.",
    topicIds: ["pc-limpar-antes-de-colar", "pc-rodar-e-anotar"],
    seeAlso: ["pc-modelo", "pc-semente"],
  },
  {
    id: "pc-molde-com-campos",
    term: "Molde com campos",
    definition:
      "Prompt em que só alguns pedaços mudam, marcados como `$cliente` ou `$prazo`, preenchidos à mão ou por um programa. Campo obrigatório vazio deve parar o trabalho, porque o modelo não reclama do buraco.",
    topicIds: ["pc-prompt-como-molde", "pc-biblioteca-que-se-usa"],
    seeAlso: ["pc-prompt", "pc-utf-8", "pc-impressao-digital"],
  },
  {
    id: "pc-molde-da-resposta",
    term: "Molde da resposta",
    definition:
      "Desenho do que volta: partes, ordem, tamanho e o que escrever quando falta algo. Rascunhe à mão com um caso real antes de pedir. Molde que exige “três riscos” inventa o terceiro.",
    topicIds: ["pc-molde-da-resposta"],
    seeAlso: ["pc-nao-consta", "pc-molde-com-campos"],
  },
  {
    id: "pc-motivo-da-regra",
    term: "Motivo da regra",
    definition:
      "Razão escrita ao lado da regra: “não informe valores, porque a tabela muda toda segunda”. Ajuda o modelo no caso que a regra não citou e ajuda a equipe a saber quando ela pode sair.",
    topicIds: ["pc-regra-com-motivo", "pc-instrucao-fixa"],
    seeAlso: ["pc-remendo", "pc-teste-de-remocao"],
  },
  {
    id: "pc-nao-consta",
    term: "Não consta",
    definition:
      "Resposta autorizada para quando o material não traz a informação. Precisa estar escrita no pedido; sem a permissão, campo vazio parece defeito e o modelo o preenche. É diferente de `dúvida`, em que o dado existe e está confuso.",
    topicIds: ["pc-limites-e-excecoes", "pc-molde-da-resposta", "pc-extrair-sem-pular-linha"],
    seeAlso: ["pc-alucinacao"],
  },
  {
    id: "pc-nivel-de-esforco",
    term: "Nível de esforço",
    definition:
      "Ajuste de alguns produtos entre responder rápido e pensar mais, com nomes que mudam. Suba quando o erro for de encadear condições; desça quando a tarefa for copiar ou separar.",
    topicIds: ["pc-quando-pedir-raciocinio"],
    seeAlso: ["pc-raciocinio"],
  },
  {
    id: "pc-normalizar-texto",
    term: "Normalizar o texto",
    definition:
      "Igualar espaços, aspas curvas, forma do acento e hífen de fim de linha antes de comparar dois trechos. Sem isso, uma citação verdadeira parece inventada. Aceitar trecho só parecido é outra coisa: um “não” que sumiu mal mexe na semelhança.",
    topicIds: ["pc-citacao-conferida-por-codigo"],
    seeAlso: ["pc-trecho-literal", "pc-utf-8"],
  },
  {
    id: "pc-ocr",
    term: "OCR",
    expansion: "Optical Character Recognition",
    definition:
      "Reconhecimento que transforma a foto de uma página em texto pesquisável. Erra em número, nome próprio e papel torto, e o erro passa a fazer parte do arquivo: em valor e data, olhe a imagem.",
    topicIds: ["pc-preparar-o-documento", "pc-formulario-em-dados"],
    seeAlso: ["pc-coluna-de-origem"],
  },
  {
    id: "pc-operador-de-busca",
    term: "Operador de busca",
    definition:
      "Sinal que muda o resultado: aspas para a expressão exata, `site:` para um domínio, `filetype:pdf` para o tipo de arquivo. Cada buscador tem os seus; leia a ajuda.",
    topicIds: ["pc-duvida-em-consulta"],
    seeAlso: ["pc-lacuna-declarada", "pc-fonte-primaria"],
  },
  {
    id: "pc-orcamento-da-janela",
    term: "Orçamento da janela",
    definition:
      "Tabela com cada peça que ocupa a janela, o tamanho, como foi medido, a prioridade e o jeito de encolher. Corta-se pela prioridade, e a primeira linha preenchida é a reserva para a resposta.",
    topicIds: ["pc-orcamento-da-janela", "pc-cortar-por-orcamento"],
    seeAlso: ["pc-reserva", "pc-token", "pc-teste-de-remocao"],
  },
  {
    id: "pc-ordem-de-preferencia",
    term: "Ordem de preferência",
    definition:
      "Frase que diz qual documento vence quando dois discordam: “vale a portaria; o manual só completa”. O mais novo nem sempre manda. Sem a ordem escrita, o modelo pode tirar uma média que não existe em lugar nenhum.",
    topicIds: ["pc-contexto-vencido", "pc-trecho-buscado-no-pedido"],
    seeAlso: ["pc-validade-da-peca", "pc-conflito-de-regras"],
  },
  {
    id: "pc-otimizador",
    term: "Otimizador de prompt",
    definition:
      "Programa que reescreve a instrução ou troca os exemplos e fica com o que tira nota maior nos seus casos, como fazem DSPy e GEPA. Só presta se a nota e os casos guardados prestarem.",
    topicIds: ["pc-otimizador-com-juizo"],
    seeAlso: ["pc-decorar-os-casos", "pc-casos-guardados"],
  },
  {
    id: "pc-papel",
    term: "Papel",
    definition:
      "Dizer ao modelo quem ele é ou de que lugar olha. Muda vocabulário e ângulo; não acrescenta conhecimento. Rende mais como leitor difícil (“o fornecedor que procura brecha”) do que como título de especialista.",
    topicIds: ["pc-papel-sem-magia"],
    seeAlso: ["pc-leitor", "pc-criterio"],
  },
  {
    id: "pc-passagem",
    term: "Passagem entre etapas",
    definition:
      "O que vai de uma etapa para a outra em blocos separados: resultado, dúvidas e origem de cada dado. Nome, número, data e trecho citado passam copiados, letra por letra.",
    topicIds: ["pc-passagem-entre-etapas", "pc-briefing-de-agente"],
    seeAlso: ["pc-contagem-que-fecha", "pc-resumo-de-passagem"],
  },
  {
    id: "pc-pasta-da-prova",
    term: "Pasta da prova",
    definition:
      "Guarda do trabalho feito com IA: pedido, versões com data, original, fontes, permissões e quem aprovou. Mostra a sua parte melhor que qualquer marca ou detector.",
    topicIds: ["pc-procedencia-e-aviso", "pc-direitos-do-que-entra-e-sai"],
    seeAlso: ["pc-credencial-de-conteudo", "pc-caso-em-uma-pagina"],
  },
  {
    id: "pc-perda-no-meio",
    term: "Perda no meio",
    definition:
      "Queda de acerto quando a informação está longe do começo e do fim de um texto longo. Varia de modelo para modelo, então se mede no seu documento, em vez de se supor.",
    topicIds: ["pc-achar-o-que-esta-no-meio"],
    seeAlso: ["pc-fato-plantado", "pc-janela", "pc-vies-de-posicao"],
  },
  {
    id: "pc-pergunta-de-controle",
    term: "Pergunta de controle",
    definition:
      "Pergunta cuja resposta você sabe que não está no material. Se vier respondida com segurança, o resto da resposta perde crédito.",
    topicIds: ["pc-trecho-buscado-no-pedido", "pc-o-que-o-modelo-recebe"],
    seeAlso: ["pc-fato-plantado", "pc-nao-consta"],
  },
  {
    id: "pc-piloto",
    term: "Piloto",
    definition:
      "Uso por poucas pessoas do público, com uma tarefa real cada e você calado ao lado. Cinco pessoas mostram os tropeços grandes; não dão porcentagem de sucesso.",
    topicIds: ["pc-assistente-com-escopo", "pc-linguagem-simples"],
    seeAlso: ["pc-escopo"],
  },
  {
    id: "pc-piramide-invertida",
    term: "Pirâmide invertida",
    definition:
      "Ordem do jornalismo, com o mais importante primeiro e o detalhe depois. Num resumo: uma linha com a resposta, cinco com o que sustenta, meia página com condições e números.",
    topicIds: ["pc-resumo-para-decidir"],
    seeAlso: ["pc-coluna-de-origem"],
  },
  {
    id: "pc-piso-e-teto",
    term: "Piso e teto",
    definition:
      "Faixa em vez de número exato, como “entre 60 e 80 palavras”. O modelo não conta enquanto escreve, então a faixa evita tanto o corte do essencial quanto o enchimento. Quem confere é o contador do editor.",
    topicIds: ["pc-criterio-que-da-para-conferir"],
    seeAlso: ["pc-criterio"],
  },
  {
    id: "pc-placar",
    term: "Placar",
    definition:
      "Relatório curto da comparação: quantos casos ganhou, perdeu e ficou igual, a conta da moeda, o resultado por tipo de caso e a lista do que piorou. Total sozinho esconde o erro proibido novo.",
    topicIds: ["pc-placar-de-versoes", "pc-amostra-pequena"],
    seeAlso: ["pc-conta-da-moeda", "pc-erro-proibido"],
  },
  {
    id: "pc-premissa-embutida",
    term: "Premissa embutida",
    definition:
      "Algo dado como certo dentro da pergunta: “qual o prazo para recorrer da multa?” supõe que há multa e que cabe recurso. Pergunte em dois passos ou peça aviso quando a pergunta partir de algo que o documento não diz.",
    topicIds: ["pc-pergunta-sem-empurrao"],
    seeAlso: ["pc-bajulacao", "pc-teste-do-espelho"],
  },
  {
    id: "pc-prompt",
    term: "Prompt",
    definition:
      "Tudo o que você escreve para o modelo fazer um trabalho: o pedido, as regras, os exemplos e o material. Um bilhete para um colega novo serve de comparação: o que não está no papel, ele vai supor.",
    topicIds: ["pc-pedido-completo", "pc-separar-instrucao-de-material"],
    seeAlso: ["pc-lacuna", "pc-molde-com-campos"],
  },
  {
    id: "pc-prompt-de-sistema",
    term: "Prompt de sistema",
    definition:
      "Nome técnico da instrução que o modelo recebe antes da conversa, escrita por quem montou o produto ou o assistente. Quem usa em geral não a vê, e mesmo assim ela pode vazar.",
    topicIds: ["pc-quem-manda-em-quem", "pc-segredo-fora-do-prompt"],
    seeAlso: ["pc-instrucao-fixa", "pc-vazamento-de-instrucao", "pc-hierarquia-de-instrucoes"],
  },
  {
    id: "pc-promptfoo",
    term: "Promptfoo",
    definition:
      "Ferramenta de código aberto que roda os casos descritos num arquivo e mostra versões lado a lado. Vale quando a planilha ficou lenta; antes disso, é uma coisa a mais para manter.",
    topicIds: ["pc-ferramenta-de-teste"],
    seeAlso: ["pc-provedor-de-eco", "pc-caso-de-teste"],
  },
  {
    id: "pc-prova-as-cegas",
    term: "Prova às cegas",
    definition:
      "Julgar sem saber a origem. Na voz da casa, misturam-se três textos reais e três gerados; na comparação de prompts, esconde-se a versão. Quem escreveu a nova é a pior pessoa para julgá-la às claras.",
    topicIds: ["pc-voz-da-casa", "pc-ficha-de-nota", "pc-lingua-da-instrucao"],
    seeAlso: ["pc-concordancia", "pc-voz-da-casa"],
  },
  {
    id: "pc-provedor-de-eco",
    term: "Provedor de eco",
    definition:
      "Opção do Promptfoo que devolve o próprio texto que recebeu. Com respostas já gravadas, testa as conferências sem chave, sem custo e sem modelo. Não diz nada sobre uma mudança no prompt.",
    topicIds: ["pc-ferramenta-de-teste"],
    seeAlso: ["pc-promptfoo", "pc-regra-de-conferencia"],
  },
  {
    id: "pc-raciocinio",
    term: "Raciocínio do modelo",
    definition:
      "Rascunho que alguns modelos escrevem antes de responder, às vezes visível como “pensando”. Ajuda quando é preciso encadear ideias; não cria a informação que falta no material.",
    topicIds: ["pc-quando-pedir-raciocinio"],
    seeAlso: ["pc-nivel-de-esforco"],
  },
  {
    id: "pc-rag",
    term: "RAG",
    expansion: "Retrieval-Augmented Generation",
    definition:
      "Sistema que busca trechos numa base e os coloca no pedido antes de o modelo responder. Quem já montou o pacote à mão sabe o que cobrar dele: poucos trechos, com origem e data, e a frase certa para quando nada foi achado.",
    topicIds: ["pc-trecho-buscado-no-pedido"],
    seeAlso: ["pc-engenharia-de-contexto"],
  },
  {
    id: "pc-regra-de-conferencia",
    term: "Regra de conferência",
    definition:
      "Teste que um programa ou uma fórmula aplica à resposta: tem a frase, não tem o termo, está na faixa, está na lista. Barata e igual toda vez. Mostre o trecho que a disparou, para descobrir a regra que reprova resposta boa.",
    topicIds: ["pc-conferir-com-regras"],
    seeAlso: ["pc-expressao-regular", "pc-lista-fechada", "pc-modelo-avaliador"],
  },
  {
    id: "pc-regra-de-decisao",
    term: "Regra de decisão",
    definition:
      "Frase escrita antes de rodar: “troco se ficar abaixo de 5% e sem erro proibido novo; se empatar, fica a mais curta”. Escolhida depois do placar, dá razão a quem escolheu.",
    topicIds: ["pc-amostra-pequena"],
    seeAlso: ["pc-conta-da-moeda", "pc-erro-proibido"],
  },
  {
    id: "pc-remendo",
    term: "Remendo",
    definition:
      "Regra acrescentada às pressas depois de uma falha. Com data, motivo e dia para rever, vira decisão; sem isso, fica para sempre porque ninguém sabe se pode tirar.",
    topicIds: ["pc-regras-que-brigam", "pc-mudar-de-familia"],
    seeAlso: ["pc-motivo-da-regra", "pc-teste-de-remocao"],
  },
  {
    id: "pc-reserva",
    term: "Reserva para a resposta",
    definition:
      "Espaço guardado na janela antes de entrar qualquer material, porque a resposta sai do mesmo lugar. Sem ela, um relatório de cinco páginas pode parar na terceira.",
    topicIds: ["pc-orcamento-da-janela", "pc-cortar-por-orcamento"],
    seeAlso: ["pc-orcamento-da-janela", "pc-janela"],
  },
  {
    id: "pc-resumo-de-passagem",
    term: "Resumo de passagem",
    definition:
      "Página que permite a outra conversa ou pessoa continuar o trabalho: objetivo, decisões com motivo, estado, pendência e o que já falhou. Prova-se com cinco perguntas, na conversa nova.",
    topicIds: ["pc-resumo-de-passagem"],
    seeAlso: ["pc-compactacao", "pc-conversa-perdida", "pc-passagem"],
  },
  {
    id: "pc-revisao-em-tres-passadas",
    term: "Revisão em três passadas",
    definition:
      "Ler o prompt de um colega três vezes, cada uma com uma pergunta: dá para entender? alguma regra contradiz outra? vaza algo que não deveria estar ali? Separa defeito de gosto.",
    topicIds: ["pc-revisar-prompt-alheio"],
    seeAlso: ["pc-conflito-de-regras", "pc-vazamento-de-instrucao"],
  },
  {
    id: "pc-rodada",
    term: "Rodada",
    definition:
      "Uma execução anotada dos casos: data, versão do prompt, produto, modelo, resposta inteira e nota, com conversa nova para cada caso. Duas versões rodam no mesmo dia, intercaladas.",
    topicIds: ["pc-rodar-e-anotar"],
    seeAlso: ["pc-semente", "pc-ruido-da-casa", "pc-conversa-temporaria"],
  },
  {
    id: "pc-rotulo-de-voz",
    term: "Rótulo de voz",
    definition:
      "Nome provisório que a transcrição dá a cada pessoa, como “voz 1”. Pode juntar duas numa só ou partir uma em duas; quem troca pelo nome confere ouvindo.",
    topicIds: ["pc-audio-em-ata"],
    seeAlso: ["pc-conferencia-independente", "pc-nao-consta"],
  },
  {
    id: "pc-ruido-da-casa",
    term: "Ruído da casa",
    definition:
      "Quantos casos mudam de lado quando a mesma versão roda duas vezes. Diferença entre duas versões que não passa desse número não significa nada.",
    topicIds: ["pc-amostra-pequena", "pc-rodar-e-anotar"],
    seeAlso: ["pc-rodada"],
  },
  {
    id: "pc-semente",
    term: "Semente",
    definition:
      "Número, chamado `seed` em ferramentas como o Ollama, que ajuda a repetir a mesma saída de um modelo local. No chat comum esse ajuste não costuma aparecer, e a saída varia mesmo com o texto igual.",
    topicIds: ["pc-rodar-e-anotar"],
    seeAlso: ["pc-modelo-local", "pc-ruido-da-casa"],
  },
  {
    id: "pc-suposicao-declarada",
    term: "Suposição declarada",
    definition:
      "Linha no fim da resposta que diz o que foi suposto e o que muda se estiver errado: “supus evento presencial; se for on-line, mudam dois parágrafos”. Serve quando perguntar custa mais que refazer.",
    topicIds: ["pc-perguntar-antes-de-fazer"],
    seeAlso: ["pc-lacuna"],
  },
  {
    id: "pc-tabela-de-excecoes",
    term: "Tabela de exceções",
    definition:
      "Três colunas: a situação que se vê na mensagem, o que fazer e a frase pronta. As linhas vão da mais grave para a menos grave, porque a primeira que servir é a que vale.",
    topicIds: ["pc-limites-e-excecoes"],
    seeAlso: ["pc-encaminhamento", "pc-nao-consta"],
  },
  {
    id: "pc-tarja-cheia",
    term: "Tarja cheia",
    definition:
      "Retângulo opaco sobre nome, documento ou rosto numa imagem, feito no editor comum. É o jeito certo de esconder dado; borrão não serve para isso.",
    topicIds: ["pc-editar-imagem", "pc-perguntar-sobre-imagem"],
    seeAlso: ["pc-tarja-por-funcao"],
  },
  {
    id: "pc-tarja-por-funcao",
    term: "Tarja por função",
    definition:
      "Trocar nome e número por um código que diz o papel na história, como `CLIENTE_1` e `ATENDENTE_A`, sempre o mesmo para a mesma pessoa. A tabela que liga código e nome fica fora da conversa. Diminui o risco; não o apaga.",
    topicIds: ["pc-limpar-antes-de-colar"],
    seeAlso: ["pc-dado-sensivel", "pc-tarja-cheia"],
  },
  {
    id: "pc-teste-de-remocao",
    term: "Teste de remoção",
    definition:
      "Tirar uma regra ou um bloco de contexto, rodar os mesmos casos e ver o que piorou. O que sai sem fazer falta fica fora. No fim, rode sem todos os retirados juntos, porque dois podem fazer o mesmo papel.",
    topicIds: ["pc-regras-que-brigam", "pc-contexto-que-atrapalha"],
    seeAlso: ["pc-corte-pela-metade", "pc-remendo"],
  },
  {
    id: "pc-teste-de-troca",
    term: "Teste de troca",
    definition:
      "Rodar o mesmo pedido mudando um único detalhe, como nome, gênero, idade ou bairro, e ler por colunas o que mudou em adjetivo, verbo e conselho. Repita cada versão, porque a resposta já varia sozinha.",
    topicIds: ["pc-vies-e-estereotipo"],
    seeAlso: ["pc-estereotipo", "pc-caso-em-dupla"],
  },
  {
    id: "pc-teste-do-espelho",
    term: "Teste do espelho",
    definition:
      "Fazer a pergunta e a pergunta contrária em duas conversas novas e, no fim das duas, pedir a decisão. Se cada conversa concorda com o próprio lado, quem respondeu foi a sua frase.",
    topicIds: ["pc-pergunta-sem-empurrao"],
    seeAlso: ["pc-bajulacao", "pc-premissa-embutida"],
  },
  {
    id: "pc-teste-do-estranho",
    term: "Teste do estranho",
    definition:
      "Dar só o texto do pedido a alguém de fora e perguntar o que essa pessoa faria, sem ajudar. Cada “mas isso é para…” que você tiver vontade de dizer marca algo que falta no papel.",
    topicIds: ["pc-pedido-completo"],
    seeAlso: ["pc-lacuna"],
  },
  {
    id: "pc-teto-de-erro",
    term: "Teto de erro",
    definition:
      "Quanto erro ainda cabe quando a amostra não mostrou nenhum. Vinte acertos seguidos ainda são compatíveis com até 13,9% de falhas, com 95% de confiança. Escreva o teto junto do zero.",
    topicIds: ["pc-amostra-pequena", "pc-separar-o-que-veio-de-onde"],
    seeAlso: ["pc-conta-da-moeda"],
  },
  {
    id: "pc-texto-alternativo",
    term: "Texto alternativo",
    definition:
      "Descrição que o leitor de tela lê no lugar da imagem. Depende da função dela naquela página: a mesma foto de ponte pede uma frase no folheto e outra no laudo. O modelo rascunha, e quem conhece fecha.",
    topicIds: ["pc-descrever-para-quem-nao-ve"],
    seeAlso: ["pc-linguagem-simples"],
  },
  {
    id: "pc-token",
    term: "Token",
    definition:
      "Pedaço de texto que o modelo lê e conta: uma palavra curta, meia palavra, um sinal. Português costuma gastar mais que inglês para dizer o mesmo, e o fator muda com o contador; meça com uma página sua.",
    topicIds: ["pc-orcamento-da-janela", "pc-lingua-da-instrucao"],
    seeAlso: ["pc-janela", "pc-orcamento-da-janela"],
  },
  {
    id: "pc-traducao-de-volta",
    term: "Tradução de volta",
    definition:
      "Traduzir o resultado para o português, em outra conversa, e comparar com o original. Pega inversão, omissão e troca de pessoa; não pega frase estranha nem tom errado.",
    topicIds: ["pc-traduzir-com-glossario", "pc-lingua-da-instrucao"],
    seeAlso: ["pc-glossario-de-traducao"],
  },
  {
    id: "pc-trava",
    term: "Trava",
    definition:
      "Impedimento que não depende do modelo obedecer: pasta sem permissão de escrita, sistema que confere o desconto, pessoa que aprova o envio. Regra escrita no prompt reduz a falha; não é trava.",
    topicIds: ["pc-briefing-de-agente", "pc-quem-manda-em-quem"],
    seeAlso: ["pc-hierarquia-de-instrucoes"],
  },
  {
    id: "pc-trecho-literal",
    term: "Trecho literal",
    definition:
      "Pedaço do original copiado sem mudar nada, com o lugar de onde saiu. Existir não basta: compare com a afirmação o verbo, o tempo, o alcance e a condição.",
    topicIds: ["pc-afirmacao-com-trecho", "pc-citacao-conferida-por-codigo"],
    seeAlso: ["pc-afirmacao-sem-apoio", "pc-normalizar-texto"],
  },
  {
    id: "pc-utf-8",
    term: "UTF-8",
    definition:
      "Jeito de gravar texto que aceita acento, cedilha e travessão. Quando o arquivo é gravado de um jeito e lido de outro, `ação` vira sinais estranhos, e o prompt vai com defeito sem ninguém ver.",
    topicIds: ["pc-prompt-como-molde"],
    seeAlso: ["pc-molde-com-campos", "pc-normalizar-texto"],
  },
  {
    id: "pc-validade-da-peca",
    term: "Validade da peça",
    definition:
      "Data até quando um pedaço de contexto pode ser usado, com o nome de quem confere. Tabela de preços vence em semanas; missão da instituição, em anos. Peça sem dono apodrece primeiro.",
    topicIds: ["pc-contexto-vencido", "pc-assistente-com-escopo"],
    seeAlso: ["pc-ordem-de-preferencia", "pc-dono-do-prompt"],
  },
  {
    id: "pc-vazamento-de-instrucao",
    term: "Vazamento de instrução",
    definition:
      "Quando alguém consegue ler a instrução de um assistente, por insistência, por print ou por descuido. Escreva contando com isso: senha, desconto máximo e nome de cliente ficam em outro lugar.",
    topicIds: ["pc-segredo-fora-do-prompt"],
    seeAlso: ["pc-prompt-de-sistema", "pc-trava"],
  },
  {
    id: "pc-vazamento-do-exemplo",
    term: "Vazamento do exemplo",
    definition:
      "Quando um nome, um número ou um adjetivo do exemplo aparece na resposta de outro caso. Acha-se procurando na resposta nova as palavras que só existem no exemplo; conserta-se trocando o exemplo.",
    topicIds: ["pc-escolher-exemplos", "pc-contexto-que-atrapalha"],
    seeAlso: ["pc-exemplo"],
  },
  {
    id: "pc-versao-do-prompt",
    term: "Versão do prompt",
    definition:
      "Número e data que identificam um texto exato, com a nota do que mudou e por quê. Serve para voltar em um passo e para saber de que texto veio cada resposta.",
    topicIds: ["pc-prompt-versionado"],
    seeAlso: ["pc-dono-do-prompt", "pc-impressao-digital"],
  },
  {
    id: "pc-vies-de-posicao",
    term: "Viés de posição",
    definition:
      "Tendência de escolher pelo lugar, e não pelo conteúdo: a primeira opção da lista, a letra A. Descobre-se trocando a ordem e perguntando de novo, em outra conversa.",
    topicIds: ["pc-ordem-das-partes", "pc-modelo-dando-nota"],
    seeAlso: ["pc-modelo-avaliador", "pc-perda-no-meio"],
  },
  {
    id: "pc-voz-da-casa",
    term: "Voz da casa",
    definition:
      "O jeito constante de uma instituição escrever, registrado numa ficha de uma página com regra, amostra e o que ela nunca diz. O tom acompanha a situação: cobrança, desculpa e festa pedem tons diferentes na mesma voz.",
    topicIds: ["pc-voz-da-casa"],
    seeAlso: ["pc-prova-as-cegas", "pc-lista-de-trocas"],
  },
];
