import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const PC_FASE_00: Topic[] = [
  defineTopic("pc-pedido-completo", {
    summary:
      "Ler o próprio pedido com os olhos de quem não estava na sala, achar o que só existe na sua cabeça e completar antes de enviar, seja a uma pessoa, seja a um assistente de IA como ChatGPT, Claude ou Gemini.",
    why: "Um colega aproveita o que viu ontem, a cara que você fez e o jeito da casa. O assistente só tem a frase digitada. Onde falta informação ele não para: escolhe algo provável e entrega com capricho, e por isso a resposta vem bem escrita e errada para o seu caso. Achar o buraco antes de enviar custa minutos; descobrir depois, com o aviso já na mão dos clientes, custa outra conversa. A prova não depende de tecnologia: um estranho faria o serviço só com esse papel na mão?",
    subtopics: [
      {
        id: "pc-pedido-completo--teste-do-estranho",
        text: "O teste do estranho: dê só o texto a alguém de fora e peça que diga, sem começar, o que faria. Cada “mas isso é para…” marca um lugar vazio. As marcas são a lista do que falta, e ela vale para prompt (o texto que você envia ao assistente) e para bilhete",
      },
      {
        id: "pc-pedido-completo--cinco-lacunas",
        text: "As cinco lacunas de sempre, em pergunta: para quem é, para que serve, com que material, até onde vai e o que volta pronto. Responda às cinco numa folha; a que ficar em branco é a que o assistente vai preencher no seu lugar",
      },
      {
        id: "pc-pedido-completo--verbo-que-se-ve",
        text: "Verbo que se vê: `dar uma olhada`, `trabalhar no texto` e `dar uma força` deixam cada um entender o que quiser. Troque pelo gesto: cortar para dez linhas, listar as datas, comparar duas versões, apontar o que falta, reescrever sem mudar o sentido",
      },
      {
        id: "pc-pedido-completo--opinar-ou-fazer",
        text: "Opinar e fazer são serviços diferentes: `dá para melhorar este parágrafo?` ora volta como conselho, ora como texto novo. Diga se quer a opinião, a versão pronta ou as duas, e qual delas vem primeiro",
      },
      {
        id: "pc-pedido-completo--palavra-que-aponta-para-fora",
        text: "Palavras que apontam para fora do papel: `aquele cliente`, `como da outra vez`, `o padrão`, a sigla do setor. Troque cada uma pela coisa em si, ou cole o modelo que você tinha em mente quando a escreveu",
      },
      {
        id: "pc-pedido-completo--o-que-esta-fora",
        text: "Até onde vai inclui o que não é para fazer: `corrija só a ortografia, sem mexer nas frases` evita receber de volta um texto que não é mais seu, e `só o primeiro semestre` evita o relatório do ano inteiro",
      },
      {
        id: "pc-pedido-completo--folha-antes-da-tela",
        text: "Folha antes da tela: escreva no bloco de notas, com o assistente fechado. Diante da caixa aberta dá vontade de mandar meia frase e ir consertando. Na folha aparece outra coisa: às vezes quem não decidiu ainda é você, e isso resposta nenhuma resolve",
      },
      {
        id: "pc-pedido-completo--tres-mesas",
        text: "O mesmo `faz um aviso da reunião` em três mesas. Na escola: pais, leitura no celular, dia, sala e o que levar. No atendimento: clientes que vão achar a loja fechada. No jurídico: pauta, local e prazo para responder. O vazio muda de lugar; as cinco perguntas o encontram nos três",
      },
    ],
    tools: [
      "Bloco de notas ou papel, antes de abrir qualquer assistente",
      "Uma pessoa de fora do assunto, por cinco minutos",
      "Um assistente gratuito qualquer: ChatGPT, Claude ou Gemini",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: melhores práticas de prompting",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "pt-BR",
        note: "Leia só a parte sobre clareza: o teste sugerido é mostrar o pedido a um colega. O resto é para quem programa.",
      },
      {
        kind: "documentacao",
        title: "Claude: artigo de boas práticas para escrever pedidos",
        url: "https://claude.com/resources/articles/best-practices-for-prompt-engineering",
        free: true,
        lang: "en",
        note: "Escrito para quem usa o aplicativo. Pule o trecho que manda começar a resposta pelo modelo: os Claude atuais não aceitam mais isso.",
      },
      {
        kind: "documentacao",
        title: "Google: estratégias para escrever pedidos ao Gemini",
        url: "https://aistudio.google.com/docs/prompting-strategies",
        free: true,
        lang: "en",
        note: "As seções sobre instrução clara e sobre contexto trazem pares de pedido e resposta para comparar.",
      },
    ],
    ai: {
      strategy:
        "Antes do trabalho, peça que o assistente conte o que entendeu e o que escolheria sozinho. Onde a escolha dele não seria a sua, está o buraco. Só não deixe que ele o preencha: para quem é e para que serve são decisões suas, e qualquer invenção razoável vai parecer boa.",
      prompt: `Vou colar um pedido que eu faria a alguém. Não faça o trabalho. Leia como quem é de fora: você não conhece a minha empresa, nem as pessoas citadas, nem o que combinamos antes.

O pedido:
[cole o pedido, sem nome nem dado de ninguém]

Responda em quatro partes:
1. O serviço que eu entendi, em até três linhas.
2. O que eu teria de chutar: uma linha por chute, com a palavra do pedido que deixou a dúvida e duas leituras possíveis.
3. O que eu iria procurar e não acharia: arquivo, modelo, sigla ou conversa citada que não está aqui.
4. O chute mais caro: qual deles, se eu errar, joga o trabalho fora.

Regras:
- Não escreva um pedido novo. Quem completa sou eu.
- Se uma parte está clara, não invente dúvida para encher a lista.
- Não opine sobre a ideia, só sobre o que dá para entender.

Quando eu mandar a versão corrigida, repita apenas a parte 2. Acabou quando ela vier vazia, ou só com dúvida que eu aceite deixar em aberto.`,
    },
    challenge:
      "Separe três pedidos que você fez nesta semana, a gente ou a um assistente, e tire nomes e dados. Mostre cada um a uma pessoa de fora e anote, sem ajudar, o que ela diz que faria e o que pergunta. Complete os três com as cinco respostas (para quem, para quê, com quê, até onde, o que volta) e teste com outra pessoa. Entregue uma página com o antes, as perguntas ouvidas, o depois e a lacuna que se repetiu nos três: esse é o seu ponto cego.",
    mastery: [
      "Aponta num pedido alheio as palavras que só fazem sentido para quem escreveu.",
      "Completa um pedido com as cinco respostas sem passar de meia página.",
      "Troca um verbo vago por uma ação que se vê pronta.",
      "Reconhece o pedido de uma linha que já está completo.",
    ],
    selfCheck: [
      {
        question: "Um pedido de uma linha está sempre incompleto?",
        answer:
          "Não. `Traduza para o inglês o que está nesta placa: saída de emergência` cabe numa linha e não deixa nada a perguntar: o leitor, o uso e o material estão ali. Já meia página pode esconder que ninguém disse o prazo. Tamanho não é a medida. A medida é quantas escolhas ficaram com quem recebe, e quais delas estragam o resultado se saírem erradas.",
      },
      {
        question: "Por que não mandar do jeito que vier e ir corrigindo?",
        answer:
          "Funciona quando a tarefa é pequena e você reconhece o erro na hora. O risco é o chute que não chama atenção: o texto sai bom, mas foi escrito para o leitor errado, ou conta com um material que você não enviou. Esse defeito não aparece como erro, então ninguém corrige. Cinco respostas no papel antes de começar mostram o chute enquanto ele ainda é só uma pergunta.",
      },
      {
        question: "Escrevi `faça como o relatório do mês passado`. O que falta?",
        answer:
          "Falta o relatório. A frase aponta para algo que está no seu computador e na sua memória. Cole o texto, sem os dados que não podem sair, e diga o que imitar: a ordem das partes, o tamanho, o jeito de apresentar os números. Diga também o que não imitar, porque sem isso o assistente pode levar para o relatório novo até os resultados do antigo.",
      },
    ],
  }),

  defineTopic("pc-o-que-o-modelo-recebe", {
    summary:
      "Fazer a lista do que chegou ao modelo junto com a sua pergunta, como quem confere um envelope, e descobrir com um teste simples o que ficou do lado de fora.",
    why: "A pessoa anexa um arquivo, faz a pergunta e se irrita com a resposta genérica. O arquivo podia estar em outra conversa, vir como imagem sem texto ou ter chegado pela metade. Modelo é o programa que escreve a resposta por trás do assistente, e ele só trabalha com o que foi colocado diante dele naquele instante. Quem sabe fazer esse inventário para de discutir com a resposta e procura a peça que faltou. Também percebe o contrário: o que entrou sem que ninguém pedisse.",
    subtopics: [
      {
        id: "pc-o-que-o-modelo-recebe--inventario",
        text: "O que entra no envelope: um texto de instrução do próprio produto, as preferências que você gravou na conta, a memória (se estiver ligada), a conversa inteira até ali, os arquivos dela e a sua última mensagem. A sua pergunta costuma ser a menor parte",
      },
      {
        id: "pc-o-que-o-modelo-recebe--instrucao-do-produto",
        text: "Quem escreveu a primeira página não foi você: o aplicativo abre cada conversa com um texto próprio, que diz como o assistente deve se portar. A Anthropic publica uma versão do que usa no Claude; vale ler uma vez, para ver que tom e recusa vêm também dali",
      },
      {
        id: "pc-o-que-o-modelo-recebe--conversa-inteira",
        text: "A conversa volta inteira a cada mensagem, com os seus erros e os dele. Foi assim que a ideia abandonada na terceira mensagem reapareceu na décima. Em conversa muito longa, o aplicativo pode cortar ou resumir o começo, e a regra combinada lá some sem aviso",
      },
      {
        id: "pc-o-que-o-modelo-recebe--fora-do-envelope",
        text: "O que não chega: a sua tela, a planilha aberta ao lado, o e-mail do cliente, outra conversa, o sistema da empresa, o que você disse em voz alta. Um recurso que busca em arquivos ou no e-mail muda isso, mas só quando está ligado e só para o que ele achou",
      },
      {
        id: "pc-o-que-o-modelo-recebe--anexo-nao-e-leitura",
        text: "Anexar não prova que foi lido: página escaneada pode chegar como foto sem texto, planilha pode perder a segunda aba, e há produto que guarda o documento longo e leva só os trechos parecidos com a pergunta. Link colado é apenas um endereço, a menos que uma ferramenta o abra",
      },
      {
        id: "pc-o-que-o-modelo-recebe--data-de-hoje",
        text: "O modelo não tem relógio nem calendário. A data do dia só chega se o produto a incluir junto com a sua mensagem, e nem todo produto inclui. Em prazo, idade e vencimento, ponha a data no pedido: `hoje é 14 de março; conte a partir daqui`",
      },
      {
        id: "pc-o-que-o-modelo-recebe--pergunta-de-prova",
        text: "Pergunta de prova: antes do trabalho, pergunte algo que só o arquivo responde, como o título da última página ou o valor da linha 40. Pegue um detalhe do começo, um do meio e um do fim. Se ele responder com o que qualquer um diria, o arquivo não chegou",
      },
    ],
    tools: [
      "Lista em papel com duas colunas: entrou e não entrou",
      "Um documento seu, público ou inventado, com três detalhes marcados",
      "Conversa nova, para testar sem o histórico",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: janelas de contexto",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/context-windows",
        free: true,
        lang: "pt-BR",
        note: "Janela é todo o texto que o modelo tem à vista ao responder. Os desenhos mostram a conversa se acumulando.",
      },
      {
        kind: "documentacao",
        title: "Claude: a instrução que o aplicativo usa no começo de cada conversa",
        url: "https://platform.claude.com/docs/pt-BR/release-notes/system-prompts/overview",
        free: true,
        lang: "pt-BR",
        note: "A página avisa que publica uma das versões em uso, não todas.",
      },
      {
        kind: "documentacao",
        title: "Google: contexto e data em pedidos ao Gemini",
        url: "https://aistudio.google.com/docs/prompting-strategies",
        free: true,
        lang: "en",
        note: "Veja o par do roteador, com e sem o manual colado, e a dica de informar o ano corrente.",
      },
    ],
    ai: {
      strategy:
        "Não pergunte ao assistente se ele leu tudo: um sim não prova nada. Pergunte o que só o material sabe e confira no original. Quando a resposta falhar, refaça o inventário antes de reescrever o pedido, porque frase melhor não conserta arquivo que não chegou.",
      prompt: `Antes de começarmos, quero conferir o que chegou até você. Anexei ou colei: [liste o que você enviou, sem dado pessoal].

1. Liste o que você tem à vista nesta conversa que veio de mim: mensagens, textos colados e arquivos. Para cada arquivo, diga o nome e o primeiro e o último assunto que aparecem nele.
2. Responda a estas três perguntas, copiando a frase de onde tirou cada resposta:
   a) [detalhe do começo do material]
   b) [detalhe do meio]
   c) [detalhe do fim]
3. Diga se há parte que chegou como imagem, cortada, vazia ou ilegível para você.
4. Diga que dia é hoje e de onde tirou essa informação. Se não tiver de onde, escreva "não sei a data".

Regras:
- Se não achar um detalhe, escreva "não encontrei no que recebi". Não complete com o que seria provável.
- Não comece a tarefa ainda e não comente a qualidade do material.

Vou comparar com o original. Só depois de as três baterem eu digo o que quero que você faça.`,
    },
    challenge:
      "Monte um documento inventado de três páginas com três detalhes esquisitos, um em cada página: uma cor de porta, um nome de rua, um número. Faça as mesmas três perguntas em quatro situações: sem anexo, com o texto colado, com o arquivo anexado e com uma foto só, das três páginas lado a lado. Se o plano gratuito limitar os envios do dia, deixe a foto para o dia seguinte. Anote o que voltou certo, inventado ou recusado. Entregue a tabela e a lista de duas colunas, entrou e não entrou, de uma conversa real sua, dizendo que peça faltava.",
    mastery: [
      "Lista o que acompanha uma mensagem sua, da instrução do produto ao anexo.",
      "Escreve três perguntas de prova que só o material responde.",
      "Distingue resposta ruim por pedido vago de resposta ruim por peça ausente.",
      "Informa a data quando a tarefa depende dela.",
    ],
    selfCheck: [
      {
        question: "Expliquei o caso ontem, em outra conversa. O assistente ainda sabe?",
        answer:
          "Não conte com isso. Cada conversa começa com o próprio envelope. Alguns produtos têm memória e guardam frases sobre você, outros buscam em conversas antigas, mas guardam um resumo, não o caso inteiro, e nem sempre o trecho que importa. Se a informação muda a resposta, leve-a de novo: um parágrafo com os fatos, a decisão tomada e a data. É mais seguro que torcer pela lembrança.",
      },
      {
        question: "Perguntei `você leu o arquivo?` e ele disse que sim. Posso seguir?",
        answer:
          "Ainda não. A frase `li o arquivo completo` é o que se espera ouvir depois dessa pergunta, tenha ele chegado inteiro ou não. Peça algo que exija o arquivo: a cláusula da página 7, o total da última tabela, o nome que assina. Confira no original. Três acertos em pontos distantes dão mais segurança que qualquer confirmação, e uma falha já mostra onde o arquivo foi cortado.",
      },
      {
        question:
          "Pedi `quantos dias faltam para o vencimento?` e a conta veio errada. Onde procurar?",
        answer:
          "Em duas peças, antes de culpar a conta. A primeira é a data de hoje: se ninguém a informou, ele pode ter usado outra. A segunda é a data do vencimento: veja se está mesmo no que você enviou ou só no contrato que ficou na sua mesa. Com as duas escritas no pedido, faça a diferença na planilha, que não erra calendário. O modelo serve para achar as datas no texto.",
      },
    ],
  }),

  defineTopic("pc-limpar-antes-de-colar", {
    summary:
      "Tirar de um texto o que identifica pessoas e o que é segredo antes de colar num assistente, sem estragar o que a tarefa precisa, e tentar adivinhar quem é para saber se a limpeza valeu.",
    why: "O texto colado sai do seu computador e fica guardado no de outra empresa, por um prazo que não é você quem define. A reclamação com nome e CPF, o laudo, a folha de pagamento e a senha no meio do e-mail foram confiados a você, não ao assistente. E a tarefa costuma andar sem eles: para responder a um cliente irritado, importa o que houve com o pedido, não quem ele é. Limpar à mão, uma frase por vez, leva minutos e resolve antes de virar aviso constrangedor ao cliente e ao chefe.",
    subtopics: [
      {
        id: "pc-limpar-antes-de-colar--tarja-por-funcao",
        text: "Tarja por função, não por asterisco: `CLIENTE_1`, `ATENDENTE_A`, `CONTRATO_1`. O código diz o papel que a coisa tem na história, e a mesma pessoa recebe sempre o mesmo. Com `***` em tudo, ninguém sabe mais quem prometeu o quê a quem",
      },
      {
        id: "pc-limpar-antes-de-colar--tabela-fora",
        text: "A tabela que liga código e nome fica num arquivo seu, fora da conversa, e serve para devolver os nomes ao texto pronto. Enquanto ela existir, alguém consegue voltar à pessoa, então o texto tarjado continua pedindo cuidado: tarja diminui o risco, não o apaga",
      },
      {
        id: "pc-limpar-antes-de-colar--pista-sem-nome",
        text: "Pista sem nome: `a única dentista da cidade`, `o rapaz da portaria que caiu em 12 de maio`. Cargo, lugar, data e fato raro, juntos, apontam para uma pessoa só. Troque por algo mais largo: cidade vira região, dia vira mês, cargo raro vira área",
      },
      {
        id: "pc-limpar-antes-de-colar--dado-sensivel",
        text: "Dado sensível pede outra régua. A LGPD (Lei 13.709/2018) lista saúde, vida sexual, religião, opinião política, filiação a sindicato, origem racial ou étnica, genética e biometria. Dado de criança e adolescente tem regra própria, no artigo 14. Nesses casos a pergunta é se o texto pode sair, e quem decide é o responsável por ele",
      },
      {
        id: "pc-limpar-antes-de-colar--segredo-da-casa",
        text: "Segredo que não é pessoa: senha, código de acesso, chave de sistema, proposta não anunciada, valor de contrato, falha de segurança. Senha não se tarja, se apaga, e se já esteve num texto que circulou, troca-se",
      },
      {
        id: "pc-limpar-antes-de-colar--print-e-arquivo",
        text: "Print e arquivo levam carona: o canto da tela mostra outra aba, a notificação e o nome da conta; o documento guarda autor, comentário e trecho riscado; a planilha tem coluna escondida. Copie só o trecho para um texto novo em vez de enviar o original",
      },
      {
        id: "pc-limpar-antes-de-colar--conta-e-modelo-local",
        text: "Conta pessoal e conta da empresa têm regras diferentes de uso e guarda; leia a do seu produto e a da sua empresa. Quando nada pode sair, existe modelo aberto que roda no próprio computador, por programas gratuitos como o Ollama: escolha um que baixe para a máquina, porque ele também oferece modelos na nuvem",
      },
      {
        id: "pc-limpar-antes-de-colar--ja-colei",
        text: "Se já colou: pare. Se havia senha, troque-a já. Depois anote o que foi, quando e em que conta, apague a conversa e avise quem cuida dos dados na empresa. Apagar não garante: a central do Gemini diz que conversa separada para revisão humana fica guardada por até três anos",
      },
    ],
    tools: [
      "Localizar e substituir do editor de texto, com a tabela ao lado",
      "Arquivo da tabela de códigos, guardado longe do texto limpo",
      "Um colega para tentar adivinhar de quem se trata",
      "Ollama ou outro programa que rode um modelo no próprio computador",
    ],
    resources: [
      {
        kind: "norma",
        title: "Lei Geral de Proteção de Dados, texto atualizado (Câmara dos Deputados)",
        url: "https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html",
        free: true,
        lang: "pt-BR",
        note: "Artigo 5º, incisos I a III, e artigo 12: o que é dado pessoal, sensível e anonimizado. O artigo 14 trata de criança e adolescente. É leitura, não parecer.",
      },
      {
        kind: "documentacao",
        title: "ANPD: radar tecnológico sobre IA generativa",
        url: "https://www.gov.br/anpd/pt-br/centrais-de-conteudo/documentos-tecnicos-orientativos/radar_tecnologico_ia_generativa_anpd.pdf",
        free: true,
        lang: "pt-BR",
        note: "Procure a parte sobre dado pessoal compartilhado no prompt: conforme o contexto, quem cola dado de outra pessoa pode ser considerado agente de tratamento, com deveres na lei.",
      },
      {
        kind: "documentacao",
        title: "ANPD: estudo técnico sobre anonimização na LGPD",
        url: "https://www.gov.br/anpd/pt-br/centrais-de-conteudo/documentos-tecnicos-orientativos/estudo_tecnico_sobre_anonimizacao_de_dados_na_lgpd_uma_visao_de_processo_baseado_em_risco_e_tecnicas_computacionais.pdf",
        free: true,
        lang: "pt-BR",
        note: "As tabelas mostram por que uma pessoa única na lista continua achável sem o nome.",
      },
      {
        kind: "documentacao",
        title: "OpenAI: como seus dados são usados para melhorar o modelo",
        url: "https://openai.com/pt-BR/policies/how-your-data-is-used-to-improve-model-performance/",
        free: true,
        lang: "pt-BR",
        note: "Compare o que vale para conta de pessoa e para conta de empresa. A regra muda: confira a data no alto.",
      },
      {
        kind: "documentacao",
        title: "Google: central de privacidade dos apps do Gemini",
        url: "https://support.google.com/gemini/answer/13594961?hl=pt-BR",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Anthropic: por quanto tempo os dados ficam guardados",
        url: "https://privacy.claude.com/en/articles/10023548-how-long-do-you-store-my-data",
        free: true,
        lang: "en",
        note: "Vale para conta de pessoa. Compare o prazo com e sem a permissão de usar a conversa para melhorar o modelo.",
      },
    ],
    ai: {
      strategy:
        "Nunca peça ao assistente que tarje o texto original: para isso ele precisaria recebê-lo. Use-o depois, no papel de curioso: mostre a versão já limpa e peça que tente descobrir quem é. As pistas que ele citar são o que você ainda precisa alargar.",
      prompt: `O texto abaixo já foi tarjado. Quero saber se a tarja aguenta alguém curioso. O original não será mostrado.

Texto limpo:
[cole a versão com CLIENTE_1, CONTRATO_1 e assim por diante]

Para que ele serve: [a tarefa que vem depois, em uma linha]

Faça três leituras:
1. Vizinho: alguém da mesma cidade ou do mesmo setor. Que combinação de pistas (cargo, lugar, data, fato raro) apontaria para uma pessoa só? Copie as palavras.
2. Pente fino: ainda há número de documento, telefone, placa, e-mail, endereço, apelido, nome de empresa pequena ou senha? Copie e diga onde.
3. Excesso: que tarja apagou algo de que a tarefa precisa? Diga o que devolver em forma mais larga (mês no lugar do dia, região no lugar do bairro).

Regras:
- Não tente adivinhar o nome de ninguém nem procure na internet. Aponte só a pista.
- Para cada pista, proponha a troca mais larga que ainda serve à tarefa.
- Se dois códigos parecem ser a mesma pessoa, avise.

Termine com uma linha: "pode sair", "pode sair depois das trocas" ou "melhor não sair", e o motivo.`,
    },
    challenge:
      "Escreva uma mensagem inventada de reclamação com oito identificadores: nome, documento com dígitos que não fecham, telefone, endereço, data, cargo raro, número de contrato e uma senha. Tarje à mão, com tabela à parte, e use a versão limpa para pedir uma resposta ao cliente. Depois mostre só o texto limpo a um colega e veja o que ele deduz. Entregue as duas versões, a tabela, o palpite do colega, o que você alargou por causa dele e uma ficha de cinco linhas sobre o que a sua equipe não cola.",
    mastery: [
      "Tarja um texto mantendo quem fez o quê, com o mesmo código para a mesma pessoa.",
      "Encontra pistas indiretas que identificam alguém sem citar o nome.",
      "Diz o que apagar, o que alargar e o que não pode sair de jeito nenhum.",
      "Descreve os primeiros passos depois de colar algo que não devia.",
      "Localiza, na página do produto que usa, a regra de guarda e de treino.",
    ],
    selfCheck: [
      {
        question:
          "Tirei nome e CPF de `a diretora da única escola de Vila Nova pediu licença em maio`. Está limpo?",
        answer:
          "Não. Cargo, lugar e mês juntos levam a uma pessoa só, e o fato (a licença) é justamente o que ela pode não querer espalhado. Alargue até caberem várias pessoas: `uma gestora de escola da região pediu licença no primeiro semestre`. Depois confira se a tarefa ainda funciona. Se o pedido é redigir uma resposta sobre prazo de licença, a escola e a cidade nunca fizeram falta.",
      },
      {
        question: "Desliguei o uso das conversas para treino. Agora posso colar qualquer coisa?",
        answer:
          "Não. Essa opção trata de um uso, o treino. O texto continua sendo enviado, guardado por um tempo e, conforme o produto, visto por equipes de segurança ou revisão. A empresa também pode proibir a ferramenta, e o contrato com o cliente pode exigir sigilo. A opção vale a pena, só não troca de lugar com a tarja nem com a pergunta principal: este texto precisa mesmo sair daqui?",
      },
      {
        question: "Por que não substituir tudo por `XXX`, que é mais rápido?",
        answer:
          "Porque a história se perde. Em `XXX disse a XXX que XXX devolveria XXX`, o modelo não sabe quem prometeu o quê e vai distribuir os papéis por conta própria. Códigos com função preservam a trama sem revelar ninguém, e ainda permitem repor os nomes no fim com localizar e substituir. O tempo a mais é o de escrever a tabela, que você faria de qualquer modo para entender a resposta.",
      },
    ],
  }),

  defineTopic("pc-separar-o-que-veio-de-onde", {
    summary:
      "Ler a resposta com quatro marcas: está no material, veio de fora, é conta, é opinião. Depois conferir primeiro o que dói mais se estiver errado, em vez de reler tudo com a mesma desconfiança.",
    why: "Numa resposta, a frase copiada do seu documento e a frase que o modelo completou sozinho têm a mesma letra, o mesmo tom e a mesma segurança. Quem lê corrido aprova as duas juntas. Assim um prazo inventado acaba num ofício e uma lei que não existe vai parar numa petição. Desconfiar de tudo por igual também não funciona, porque cansa e acaba em carimbo. Marcar a origem leva poucos minutos e mostra as cinco ou seis frases que merecem a sua manhã.",
    subtopics: [
      {
        id: "pc-separar-o-que-veio-de-onde--quatro-marcas",
        text: "Quatro marcas na margem: M para o que está no material, F para o que veio de fora, C para conta ou contagem, O para opinião e conselho. Frase que mistura duas se parte em duas. F não quer dizer errado: quer dizer que o seu documento não responde por ela",
      },
      {
        id: "pc-separar-o-que-veio-de-onde--por-onde-comecar",
        text: "Comece pelo que se copia e cola num documento sério: nome, número, data, artigo de lei, citação entre aspas, link. É onde um detalhe falso passa despercebido e onde o erro sai com a sua assinatura",
      },
      {
        id: "pc-separar-o-que-veio-de-onde--material-tambem-se-confere",
        text: "A marca M também se confere: abra o original e procure as palavras. O erro típico aqui não é a invenção, é o deslize: `até 30 dias` virou `30 dias`, `poderá` virou `deverá`, a exceção do parágrafo seguinte sumiu",
      },
      {
        id: "pc-separar-o-que-veio-de-onde--fonte-que-nao-existe",
        text: "Fonte que não existe: título plausível, autor plausível, ano plausível, e nenhum registro na biblioteca, no tribunal ou no site da revista. A existência se prova abrindo; e, aberta, falta ver se ela diz aquilo. Pedir ao mesmo assistente que confirme não é abrir",
      },
      {
        id: "pc-separar-o-que-veio-de-onde--certeza-sem-apoio",
        text: "Certeza sem apoio: `é consenso que`, `estudos mostram`, `a legislação exige`. Pergunte qual consenso, que estudo, que artigo. Se a resposta não traz, a frase vira opinião e recebe a marca O",
      },
      {
        id: "pc-separar-o-que-veio-de-onde--bonita-e-vazia",
        text: "Bonita e vazia: tire os adjetivos e veja o que sobra. `Um planejamento cuidadoso é essencial para bons resultados` não erra porque não diz nada. Teste: a frase serviria a qualquer outra empresa? Então corte",
      },
      {
        id: "pc-separar-o-que-veio-de-onde--tudo-ou-amostra",
        text: "Tudo ou amostra: confira tudo quando um erro só já causa dano, como dose, prazo legal ou valor a pagar. Em lista longa e de baixo risco, sorteie. E saiba o que a amostra diz: 20 itens conferidos sem erro ainda são compatíveis com até 13,9% de itens errados no resto, com 95% de confiança",
      },
      {
        id: "pc-separar-o-que-veio-de-onde--caderno-de-erros",
        text: "Caderno de erros: anote a frase, a marca, o que estava errado e como você descobriu. Em um mês aparece o padrão da sua tarefa: se três dos cinco erros foram datas, a data passa a ser a primeira coisa que você olha",
      },
    ],
    tools: [
      "Quatro cores de marca-texto, no papel ou no editor",
      "Busca do leitor de PDF ou do navegador, para achar as palavras no original",
      "Site oficial de cada fonte citada: lei, tribunal, revista, órgão",
      "Planilha simples para o caderno de erros",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenAI: por que os modelos de linguagem alucinam",
        url: "https://openai.com/pt-BR/index/why-language-models-hallucinate/",
        free: true,
        lang: "pt-BR",
        note: "Explica, sem fórmula, por que chutar compensa para o modelo quando só se conta o acerto.",
      },
      {
        kind: "documentacao",
        title: "Claude: reduzir alucinações",
        url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/strengthen-guardrails/reduce-hallucinations",
        free: true,
        lang: "pt-BR",
        note: "Leia o aviso do fim: as técnicas diminuem o problema, não acabam com ele.",
      },
      {
        kind: "documentacao",
        title: "OWASP: desinformação em modelos de linguagem (lista de 2025)",
        url: "https://genai.owasp.org/llmrisk/llm092025-misinformation/",
        free: true,
        lang: "en",
        note: "Traz casos reais, como a companhia aérea que respondeu na Justiça pelo que o assistente dela informou.",
      },
    ],
    ai: {
      strategy:
        "Faça a primeira marcação você, com o original aberto. Depois peça a de um assistente em conversa nova e compare só as diferenças: é nelas que está o que você leu depressa. Quem dá o veredito de verdadeiro ou falso continua sendo a fonte aberta, não a segunda opinião.",
      prompt: `Tenho um material e um texto escrito a partir dele. Quero a origem de cada frase, não a sua opinião sobre o texto.

<material>
[cole o documento de origem, sem dado pessoal]
</material>

<texto_a_marcar>
[cole a resposta que você recebeu]
</texto_a_marcar>

Monte uma tabela com uma linha por frase e quatro colunas:
- frase;
- marca: M (está no material), F (veio de fora), C (conta ou contagem), O (opinião ou conselho);
- trecho copiado do material, quando a marca for M;
- diferença de sentido entre o trecho e a frase, mesmo pequena (um "até" que sumiu, um "poderá" que virou "deverá", uma exceção omitida).

Regras:
- Frase com duas origens vira duas linhas.
- Sem trecho para copiar, a marca não pode ser M.
- Não diga se o que tem marca F é verdade. Diga onde uma pessoa conferiria: que site, que órgão, que documento.
- Não corrija o texto.

No fim, liste as cinco linhas que eu deveria conferir primeiro, da que causa mais dano se estiver errada para a que causa menos, com o motivo em poucas palavras.`,
    },
    challenge:
      "Pegue um documento público de duas a quatro páginas, como o regulamento de um concurso ou o edital de um curso, e peça a um assistente um resumo com orientações para quem vai se inscrever. Marque cada frase com M, F, C ou O e confira as cinco mais caras na fonte. Entregue o resumo marcado, a tabela das cinco com o que você achou, uma frase bonita e vazia que você cortou e as primeiras linhas do seu caderno de erros. Se nenhuma estiver errada, mostre como procurou.",
    mastery: [
      "Marca uma página inteira com as quatro origens sem deixar frase de fora.",
      "Escolhe por onde começar a conferir e justifica pelo dano.",
      "Flagra um deslize de sentido entre a frase e o trecho do original.",
      "Explica o que uma amostra sem erros permite e não permite concluir.",
    ],
    selfCheck: [
      {
        question: "A frase está marcada com F. Devo apagar?",
        answer:
          "Não por isso. F só diz que o seu material não a sustenta. Pode ser conhecimento geral correto, como a capital de um estado, pode ser norma vigente ou pode ser invenção. Pergunte quanto custa estar errada. Se custa pouco e o texto funciona sem ela, corte. Se ela é útil, ache quem responda por ela, uma fonte oficial que você abriu, e só então deixe ficar, com a origem ao lado.",
      },
      {
        question: "Por que o modelo não avisa quando está chutando?",
        answer:
          "Em parte, porque chutar rende nota. Num exemplo publicado pela OpenAI em setembro de 2025, com perguntas curtas de fato, dois modelos acertaram quase o mesmo: 24% e 22%. O primeiro deixou só 1% sem resposta e errou 75%; o segundo se calou em 52% e errou 26%. Quem olha só o acerto prefere o primeiro. Por isso, segurança no tom não serve de sinal: procure apoio, não convicção.",
      },
      {
        question:
          "Conferi 20 linhas sorteadas de uma lista de 400 e todas batiam. O que posso escrever no relatório?",
        answer:
          "Que 20 linhas sorteadas foram conferidas e nenhuma tinha erro. Isso torna improvável uma lista muito ruim, mas não prova que está limpa: com 95% de confiança, ainda caberiam até 13,9% de linhas erradas, algo como 55 em 400. Se uma linha errada causa prejuízo sério, confira todas ou confira ao menos as de maior valor. E só vale se o sorteio foi sorteio, não as 20 primeiras.",
      },
    ],
  }),

  defineTopic("pc-corrigir-o-rumo", {
    summary:
      "Devolver uma resposta com lugar, defeito e o que deveria ser, conferir se o resto ficou como estava e reconhecer a hora de abandonar a conversa e reescrever o pedido.",
    why: "`Não gostei, tenta de novo` gera outra versão ao acaso: conserta uma coisa, desmancha duas que estavam boas e ninguém nota. Dez mensagens depois, a conversa guarda dez tentativas, e o modelo mistura todas. Corrigir texto de máquina se parece com revisar texto de estagiário: aponta-se a linha, diz-se o que está errado e o que se esperava. E, como com gente, chega uma hora em que o defeito está no pedido, e insistir na correção só gasta a tarde.",
    subtopics: [
      {
        id: "pc-corrigir-o-rumo--lugar-defeito-destino",
        text: "Três partes numa correção: o lugar (`no segundo parágrafo`), o defeito (`promete entrega na sexta`) e o destino (`diga só que o prazo será informado por e-mail`). Com duas delas o modelo adivinha a terceira",
      },
      {
        id: "pc-corrigir-o-rumo--o-que-fica",
        text: "Diga também o que não muda: `mantenha o resto palavra por palavra`. Sem isso, um conserto de uma linha pode voltar com o texto inteiro reescrito, inclusive a frase que o jurídico já tinha aprovado",
      },
      {
        id: "pc-corrigir-o-rumo--so-o-trecho",
        text: "Peça de volta só o trecho alterado e cole você mesmo no texto. Quando precisar do documento completo, compare as duas versões no editor, com o recurso de comparar documentos: a olho, mudança pequena some no meio do que ficou igual",
      },
      {
        id: "pc-corrigir-o-rumo--editar-em-vez-de-empilhar",
        text: "Editar a mensagem anterior, quando o aplicativo deixa, é melhor que mandar outra por cima: a tentativa errada sai da frente do modelo. Empilhar correções deixa na conversa o erro, a bronca e o conserto, e os três pesam na próxima resposta",
      },
      {
        id: "pc-corrigir-o-rumo--limite-combinado",
        text: "Combine o limite antes de começar: duas correções no mesmo ponto, por exemplo. Na terceira, pare e pergunte o que o pedido deixou de dizer. O número é seu; o que importa é decidir com a cabeça fria, e não quando já está irritado",
      },
      {
        id: "pc-corrigir-o-rumo--recomecar-com-tudo-junto",
        text: "Recomeçar bem: junte numa mensagem só o que foi dito aos pedaços e abra conversa nova. Num estudo de 2025 com 15 modelos e seis tipos de tarefa, entregar o pedido em partes derrubou o resultado em 39%, na média; com as mesmas partes reunidas de uma vez, ele ficou perto do original",
      },
      {
        id: "pc-corrigir-o-rumo--guardar-a-boa",
        text: "Guarde a versão boa fora da conversa assim que ela aparecer, com data e uma linha sobre o que tem de bom. A quinta tentativa pode ser pior que a segunda, e rolar a tela atrás dela custa mais que salvar",
      },
    ],
    tools: [
      "Comparar documentos do LibreOffice Writer ou do Word",
      "Arquivo de texto com as versões aprovadas e a data",
      "Conversa nova, aberta com o pedido já reunido",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "LLMs Get Lost In Multi-Turn Conversation (artigo original)",
        url: "https://arxiv.org/abs/2505.06120",
        free: true,
        lang: "en",
        note: "A seção 7.4 fala a quem usa: tente de novo em conversa nova e junte o que já disse antes de repetir.",
      },
      {
        kind: "documentacao",
        title: "Google: repetir e ajustar um pedido",
        url: "https://aistudio.google.com/docs/prompting-strategies",
        free: true,
        lang: "en",
        note: "A parte de iteração sugere mudar a frase, trocar por tarefa parecida e mexer na ordem.",
      },
      {
        kind: "documentacao",
        title: "Claude: melhores práticas de prompting",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "pt-BR",
        note: "Para corrigir formato, veja a orientação de dizer o que fazer no lugar do que não fazer.",
      },
    ],
    ai: {
      strategy:
        "Escreva a correção numa folha antes de enviar e veja se tem lugar, defeito e destino. Quando desistir da conversa, peça que ela junte tudo o que você disse, mas revise a lista: o modelo costuma incluir decisões que foram dele. Leve para a conversa nova só o que é seu.",
      prompt: `Vou recomeçar este trabalho em outra conversa. Ajude a juntar o que eu pedi aos pedaços, sem continuar o texto.

1. Liste, na ordem, cada exigência que EU escrevi aqui, com as minhas palavras. Marque a que foi mudada depois e deixe só a última versão dela.
2. Em lista separada, ponha as decisões que foram suas e que eu nunca confirmei (tom, tamanho, exemplo, estrutura, fato acrescentado).
3. Mostre o ponto que corrigimos mais vezes. Copie o que saiu errado em cada tentativa e diga que informação faltava no meu pedido para sair certo de primeira.
4. Escreva um pedido único com os itens da lista 1. No lugar de cada item da lista 2, ponha uma pergunta entre colchetes para eu responder.

Regras:
- Não aproveite trechos das respostas anteriores no pedido novo.
- Se duas exigências minhas se contradizem, mostre as duas e não escolha.
- O pedido deve caber em uma página.

Confira no fim: tudo o que está no pedido novo saiu de uma mensagem minha? O que não saiu, retire.`,
    },
    challenge:
      "Peça um comunicado de dez linhas sobre mudança de horário de uma biblioteca e escolha dois defeitos reais na resposta. Corrija de dois jeitos, em conversas separadas: numa, só com `não ficou bom, refaça`; na outra, com lugar, defeito, destino e o que não muda. Compare cada resultado com a primeira versão no comparador do editor. Entregue as três versões, a contagem de frases que mudaram sem você pedir em cada caminho e o pedido reunido que faria a primeira resposta já sair certa.",
    mastery: [
      "Escreve uma correção com lugar, defeito, destino e o que deve ficar igual.",
      "Mostra, comparando versões, o que mudou sem ter sido pedido.",
      "Decide entre corrigir e recomeçar por um limite combinado antes.",
      "Reúne num pedido único o que foi dito em várias mensagens.",
    ],
    selfCheck: [
      {
        question: "Pedi para encurtar um parágrafo e o modelo mudou também o título. O que faltou?",
        answer:
          "Faltou cercar a mudança. `Encurte` não diz o que fica parado, e reescrever em volta parece ajuda. Peça assim: `reduza o segundo parágrafo a três linhas, sem tocar em mais nada; devolva só esse parágrafo`. Recebendo só o trecho, você nem corre o risco. Se precisar do texto todo, compare as versões no editor antes de aceitar, porque a mudança perigosa é a que não foi anunciada.",
      },
      {
        question: "Quando vale continuar a conversa em vez de recomeçar?",
        answer:
          "Quando o rumo está certo e o ajuste é localizado: trocar um termo, cortar uma frase, mudar a ordem. A conversa tem ali o material e o que já foi aceito. Recomece quando o mesmo defeito volta, quando você mudou de ideia sobre o objetivo ou quando a resposta mistura versões antigas. Nesses casos o histórico deixou de ajudar e virou ruído que o modelo lê a cada mensagem.",
      },
      {
        question: "O estudo dos 39% prova que conversar com o assistente é perda de tempo?",
        answer:
          "Não. Ele simulou uma situação específica: a tarefa inteira existia desde o começo e foi revelada um pedaço por mensagem, em seis tarefas como código, conta e texto a partir de dados. Conversar para descobrir o que você quer continua útil. O que o resultado recomenda é o passo seguinte: descoberto o que quer, junte tudo num pedido só e peça de novo, em conversa limpa.",
      },
    ],
  }),

  defineTopic("pc-texto-conta-busca-ou-regra", {
    summary:
      "Partir uma tarefa em quatro montes antes de abrir o assistente: o que é texto, o que é conta, o que é busca de fato recente e o que é regra fixa. Cada monte vai para quem o faz melhor, e nem todos vão para o modelo.",
    why: "O assistente responde a tudo na mesma caixa, então tudo parece trabalho para ele: somar a coluna, dizer o feriado, aplicar a tabela de descontos, escrever a carta. Só que ele escreve o provável, e soma provável não fecha caixa. A planilha, o site oficial e um modelo de documento acertam esses casos sempre do mesmo jeito, de graça e sem conferência demorada. Quem separa os montes usa o modelo onde ele é forte, e para de descobrir no fim do mês que o total não batia.",
    subtopics: [
      {
        id: "pc-texto-conta-busca-ou-regra--quatro-montes",
        text: "Quatro montes com uma pergunta cada: dá para ter duas respostas boas? é texto. Há um único resultado certo a partir dos números? é conta. A resposta mudou neste ano? é busca. Está escrito em algum lugar o que fazer? é regra. Tarefa real cai em mais de um, e aí se corta",
      },
      {
        id: "pc-texto-conta-busca-ou-regra--conta-contagem-e-data",
        text: "Conta, contagem e data ficam na planilha: soma, porcentagem, quantos registros, dias úteis entre duas datas, total por mês. `Quantos reclamaram de atraso?` parece leitura, mas termina em contagem: o modelo põe o assunto em cada linha e a planilha conta",
      },
      {
        id: "pc-texto-conta-busca-ou-regra--calculadora-dele",
        text: "Alguns assistentes escrevem um programinha e calculam com ele, o que é outra história. A documentação do Gemini recomenda ligar esse recurso para qualquer conta ou contagem. Confira se foi usado, olhando se aparece a execução; sem ela, o número é texto",
      },
      {
        id: "pc-texto-conta-busca-ou-regra--regra-vira-documento",
        text: "Regra fixa vira documento: a tabela de prazos, o termo com lacunas, a lista de conferência. `Atraso de até 7 dias, renovação simples; acima disso, falar com o balcão` não precisa ser reescrita a cada pedido com risco de sair diferente. O modelo ajuda uma vez, a redigir; depois, copia-se",
      },
      {
        id: "pc-texto-conta-busca-ou-regra--fato-recente-na-fonte",
        text: "Fato recente se busca na fonte: horário, tabela, lei, nome de quem ocupa o cargo. Se o assistente pesquisar para você, abra o link e leia a data da página. O que ele aprendeu tem dia para acabar, e ele não avisa que o dia passou",
      },
      {
        id: "pc-texto-conta-busca-ou-regra--formula-em-vez-de-numero",
        text: "Peça a fórmula, não o número: `escreva a fórmula que soma a coluna D só quando a coluna B diz atrasado`. Você cola na planilha, vê o resultado e pode conferir com três linhas. A fórmula fica guardada; o número dito na conversa, não",
      },
      {
        id: "pc-texto-conta-busca-ou-regra--total-conhecido",
        text: "Leve um total conhecido: some à mão um pedaço pequeno ou use o fechamento do mês anterior, que já foi conferido. Se a fórmula acerta o que você já sabe, dá para confiar mais no que você não sabe",
      },
      {
        id: "pc-texto-conta-busca-ou-regra--mais-rapido-sem",
        text: "Mais rápido sem modelo: responder `sim, pode vir`, trocar uma data no comunicado pronto, achar um arquivo pelo nome. Some o tempo de explicar, esperar e conferir. Se passar do tempo de fazer, faça",
      },
    ],
    tools: [
      "Planilha gratuita: LibreOffice Calc ou Google Planilhas",
      "Pasta com modelos de documento e listas de conferência",
      "Favoritos do navegador com as fontes oficiais que você mais consulta",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google: quando ligar a busca e o cálculo no Gemini",
        url: "https://aistudio.google.com/docs/prompting-strategies",
        free: true,
        lang: "en",
        note: "Veja a seção sobre busca e execução de código: ela diz para usar cálculo de verdade em qualquer aritmética ou contagem.",
      },
      {
        kind: "documentacao",
        title: "Anthropic: construindo agentes eficazes",
        url: "https://www.anthropic.com/research/building-effective-agents",
        free: true,
        lang: "en",
        note: "O começo basta: procure a solução mais simples possível, o que às vezes quer dizer não montar sistema de IA nenhum.",
      },
      {
        kind: "documentacao",
        title: "LibreOffice Calc: lista de funções por categoria",
        url: "https://help.libreoffice.org/latest/pt-BR/text/scalc/01/04060100.html",
        free: true,
        lang: "pt-BR",
        note: "A página abre as categorias. SOMASE está em Matemáticas, CONT.SE em Estatísticas e DIATRABALHOTOTAL (dias úteis entre duas datas) em Data e hora.",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para separar os montes e para escrever fórmulas, e tire dele o resultado final. Quando ele der um número, pergunte de onde saiu: de um cálculo executado, de uma fórmula que você pode colar ou da frase. A terceira opção não entra em documento.",
      prompt: `Tenho uma tarefa de trabalho e quero decidir que partes dela NÃO vão para um modelo de linguagem.

A tarefa, do começo ao fim: [descreva em 5 a 10 linhas, sem nome nem dado de ninguém]
O que tenho à mão: [planilha, site oficial, modelo de documento, tabela de regras]

Corte a tarefa em pedaços pequenos e ponha cada um em um monte:
- TEXTO: ler, resumir, reescrever, classificar por assunto;
- CONTA: soma, contagem, porcentagem, data;
- BUSCA: fato que pode ter mudado;
- REGRA: decisão que já está escrita em algum lugar.

Para CONTA, escreva a fórmula de planilha em português do Brasil, com ponto e vírgula entre os argumentos, dizendo o que há em cada coluna. Não me dê o resultado.
Para BUSCA, diga que órgão ou documento responde e o que devo anotar junto (data, endereço).
Para REGRA, escreva a regra em uma linha de "se, então" e aponte o que ela não cobre. Pergunte a mim; não complete.
Para TEXTO, diga o que eu devo entregar junto para o resultado prestar.

Marque o pedaço em que explicar e conferir demora mais que fazer. Feche com a ordem de execução e com um número que eu já conheço e posso usar para testar as fórmulas.`,
    },
    challenge:
      "Liste doze tarefas da sua semana e ponha cada uma num dos quatro montes, cortando as que caem em dois. Escolha uma tarefa mista, como responder a quem tem devolução atrasada: a planilha calcula os dias, a tabela diz a regra, o modelo escreve a mensagem. Faça a mesma soma de umas trinta linhas inventadas de dois jeitos, pedindo o total na conversa e colando a fórmula. Entregue a lista dos montes, a planilha, a diferença entre os dois totais e a tarefa que saiu mais rápida sem modelo.",
    mastery: [
      "Corta uma tarefa mista e manda cada pedaço para o lugar certo.",
      "Obtém uma fórmula do assistente e a testa com um total conhecido.",
      "Transforma uma decisão repetida em regra escrita ou modelo de documento.",
      "Diz quando uma tarefa não compensa passar pelo modelo.",
    ],
    selfCheck: [
      {
        question: "O assistente somou 30 valores e acertou. Posso usar para as contas do mês?",
        answer:
          "Um acerto não mostra como ele chegou lá. Se executou um cálculo, o resultado merece a confiança de um cálculo, e você pode ver isso na resposta. Se apenas escreveu o número, acertou desta vez, e na próxima uma parcela pode ficar de fora sem sinal nenhum. A planilha soma igual todo mês e mostra o que entrou. Deixe com o modelo a parte que ela não faz: ler o recibo e dizer a que categoria pertence.",
      },
      {
        question:
          "Tenho 200 mensagens e quero saber quantas falam de atraso. Isso é texto ou conta?",
        answer:
          "Os dois, em sequência. Decidir se uma mensagem fala de atraso é leitura, e o modelo faz bem: peça uma linha por mensagem, com o número dela e o assunto. Contar as linhas é conta, e a planilha faz com `CONT.SE`. Antes de contar, veja se vieram 200 linhas, porque mensagem pulada também muda o total. Se pedir direto `quantas são?`, você recebe um número sem nada para conferir.",
      },
      {
        question:
          "A regra da empresa tem três exceções. Não é melhor explicar tudo ao modelo e deixar que ele aplique?",
        answer:
          "Se a regra cabe em `se, então`, aplicá-la é trabalho de tabela: uma linha por situação, com a decisão ao lado. Assim, dois casos iguais recebem a mesma resposta, e qualquer pessoa da equipe confere. O modelo entra antes, para apontar situações que a tabela esqueceu, e depois, para escrever a mensagem com a decisão já tomada. Decidir por ele é o que gera a resposta diferente para o caso idêntico.",
      },
    ],
  }),
];
