import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const PC_FASE_12: Topic[] = [
  defineTopic("pc-prompt-versionado", {
    summary:
      "Tirar o prompt da janela do chat e guardá-lo como se guarda um documento da casa: num arquivo com cabeçalho, dono, número de versão, nota do que mudou e por quê, e um jeito rápido de voltar à versão anterior.",
    why: "O prompt que resume as reclamações da rede de farmácias mora numa conversa antiga de quem saiu em agosto. Alguém copiou, mudou duas linhas, colou no painel e não avisou. Agora o resumo esquece o nome da loja, e ninguém sabe qual era o texto que funcionava. Um prompt de trabalho decide o que o cliente recebe, como um contrato padrão ou uma tabela. Merece o mesmo tratamento: um lugar, um responsável e um histórico que se lê.",
    subtopics: [
      {
        id: "pc-prompt-versionado--arquivo-e-copia",
        text: "A versão oficial é a do arquivo, na pasta que a equipe acessa. O que está colado no chat, no projeto ou no painel é cópia, e cópia se substitui. Quando as duas divergem, vale o arquivo. Sem essa regra dita em voz alta, cada pessoa conserta a cópia dela",
      },
      {
        id: "pc-prompt-versionado--cabecalho",
        text: "Cabeçalho de sete linhas no alto do arquivo: para que serve, quem usa, dono, versão, data, família de modelo em que foi testado e onde está colado hoje. A última linha é a que mais faz falta no dia da troca, porque alguém sempre esquece uma das cópias. O cabeçalho não vai para o modelo",
      },
      {
        id: "pc-prompt-versionado--dono-e-substituto",
        text: "Dono é uma pessoa com nome, e não “o setor”. Ele decide o que entra, responde quando quebra e marca a revisão. Escreva também quem assume nas férias. Prompt sem dono vira aquele arquivo que todos usam, todos criticam e ninguém pode mudar",
      },
      {
        id: "pc-prompt-versionado--nota-de-mudanca",
        text: "A nota de mudança é escrita para gente: data, o que mudou, por quê e o caso que motivou. O guia Mantenha um Changelog agrupa em adicionado, modificado, corrigido e removido, com a versão mais nova no alto. “Ajustes no prompt” não ajuda ninguém; “corrigido: nome da loja sumia quando vinha no assunto” ajuda",
      },
      {
        id: "pc-prompt-versionado--numero-de-versao",
        text: "Três números bastam, na ideia do versionamento semântico, aqui adaptada como sugestão. Muda o primeiro quando quem recebe a saída precisa mudar algo, como uma coluna nova. Muda o segundo quando ele passa a cobrir outra situação. Muda o terceiro num conserto de redação",
      },
      {
        id: "pc-prompt-versionado--voltar-em-um-passo",
        text: "Voltar precisa ser um passo: abrir a versão anterior, copiar, colar nos lugares da última linha do cabeçalho. Ensaie uma vez com o relógio na mão. Se levou mais de cinco minutos ou exigiu perguntar a alguém, falta informação. Volta que nunca foi testada costuma falhar no dia em que faz falta",
      },
      {
        id: "pc-prompt-versionado--sem-git",
        text: "Quem não usa Git se vira bem: um arquivo por versão, com o número no nome, como `resumo-reclamacoes-2.1.0.txt`, ou o histórico do editor com versões nomeadas. Prefira o arquivo à parte para a versão em uso, porque o histórico fica preso ao documento e não acompanha uma cópia",
      },
      {
        id: "pc-prompt-versionado--com-git",
        text: "Quem usa Git ganha comparação linha a linha e autoria de graça. Uma mudança por registro, com o motivo na mensagem, e quebra de linha a cada regra, para a diferença aparecer pequena. O guia da OpenAI hoje recomenda esse caminho: prompt junto do código, com revisão, teste e volta",
      },
      {
        id: "pc-prompt-versionado--prompt-e-casos-juntos",
        text: "Na mesma pasta ficam o prompt, os casos, a ficha de nota e o resultado da última rodada. Mudança sem rodada é rascunho e não recebe número. Se a ficha ficou na máquina de alguém, a próxima pessoa não tem como saber se a versão nova é melhor ou apenas mais nova",
      },
      {
        id: "pc-prompt-versionado--aposentar",
        text: "Aposentar também se escreve: data, motivo, o que usar no lugar, e a retirada de cada cópia. Não apague o arquivo, porque uma resposta antiga pode precisar de explicação. Mova para uma pasta de aposentados e troque o título, senão a busca devolve o velho primeiro",
      },
    ],
    tools: [
      "Pasta compartilhada com permissão de escrita só para dono e substituto",
      "Editor de texto simples ou o histórico de versões do seu editor",
      "Git, para quem já usa, com um prompt por arquivo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Mantenha um Changelog: como escrever notas de mudança",
        url: "https://keepachangelog.com/pt-BR/1.1.0/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "Versionamento Semântico 2.0.0",
        url: "https://semver.org/lang/pt-BR/",
        free: true,
        lang: "pt-BR",
        note: "Escrito para programas. Leia o resumo do começo e adapte.",
      },
      {
        kind: "documentacao",
        title: "OpenAI: escrever, versionar e testar prompts",
        url: "https://developers.openai.com/api/docs/guides/prompting",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "O assistente compara duas versões e descreve a diferença, e isso ajuda a escrever a nota. O motivo ele não sabe: se você não disser, ele inventa um que soa bem. Entregue as duas versões e o caso que provocou a mudança, e corte da resposta qualquer razão que não veio de você.",
      prompt: `Preciso da nota de mudança entre duas versões de um prompt de trabalho. Quem vai ler são colegas que usam o prompt e não acompanharam a conversa.

Versão anterior, número [x.y.z]:
<antes>
[cole, sem dado pessoal]
</antes>

Versão nova:
<depois>
[cole]
</depois>

O que eu sei sobre o motivo: [caso ou reclamação que provocou a mudança]

Escreva:
1. A lista de diferenças que mudam a saída, uma por linha, com o trecho de antes e o de depois. Separe das diferenças que são só redação.
2. Uma nota de até cinco linhas, agrupada em adicionado, modificado, corrigido e removido. Use só os grupos que tiverem conteúdo.
3. Para quem usa a saída: algo que a pessoa precisa fazer diferente a partir de hoje? Se não houver, diga "nada".

Não explique por que mudei além do que está em "O que eu sei". Onde faltar motivo, escreva "motivo não informado", para eu completar.

Se alguma regra da versão anterior desapareceu sem que eu tenha falado dela, ponha isso no alto da resposta.`,
    },
    challenge:
      "Escolha um prompt que pelo menos duas pessoas usam e leve-o para um arquivo com o cabeçalho de sete linhas. Descubra todas as cópias que existem hoje. Faça uma mudança motivada por um caso, com nota e número novo, rode os casos e atualize as cópias. Depois peça a um colega que volte à versão anterior sem a sua ajuda, marcando o tempo. Entregue a pasta, a nota, a lista de cópias encontradas, o tempo da volta e o que você precisou acrescentar ao cabeçalho por causa dela.",
    mastery: [
      "Diz onde está a versão oficial de um prompt e onde estão as cópias.",
      "Escreve uma nota de mudança que um colega entende sem abrir as duas versões.",
      "Escolhe o número da versão pelo efeito em quem usa a saída.",
      "Faz outra pessoa voltar à versão anterior em poucos minutos, sem ajuda.",
    ],
    selfCheck: [
      {
        question: "Corrigi uma vírgula e troquei “até 80 palavras” por “até 120”. Que número muda?",
        answer:
          "A vírgula sozinha seria um conserto pequeno, mas o limite muda o tamanho do que as pessoas recebem. Pergunte quem usa a saída: se o texto vai para um campo que corta em 80 palavras, alguém precisa mexer em algo, e muda o primeiro número. Se vai para um e-mail, o segundo resolve. E são duas mudanças: registre em linhas separadas para poder desfazer uma sem a outra.",
      },
      {
        question:
          "O painel do fornecedor já guarda o histórico do prompt. Preciso do arquivo mesmo assim?",
        answer:
          "Precisa, pelo menos da versão em uso e da anterior. O painel é do fornecedor e pode mudar ou fechar, e a OpenAI desligou o dela em novembro de 2026. Além disso, o histórico de lá guarda o texto e não traz os casos nem a ficha de nota. Use o painel por conveniência e mantenha a cópia oficial num lugar que não depende dele.",
      },
      {
        question: "A pessoa que criou o prompt saiu e ninguém quer ser o dono. O que fazer?",
        answer:
          "Trate como sinal. Se o prompt decide algo que chega ao cliente, quem responde por aquele serviço é o dono, queira ou não, e isso se acerta com a chefia. Se ninguém sente falta, talvez ele devesse ser aposentado. O pior caminho é deixar em uso sem responsável: a primeira resposta errada vai encontrar um texto que ninguém pode explicar.",
      },
    ],
  }),
  defineTopic("pc-revisar-prompt-alheio", {
    summary:
      "Ler o prompt de um colega como quem recebe um documento para assinar: três passadas com olhos diferentes, comentário que aponta o trecho e propõe saída, casos rodados e uma decisão que a outra pessoa consegue cumprir.",
    why: "O setor de compras do hospital pediu que você “desse uma olhada” num prompt. Você respondeu que ficou ótimo, trocou duas palavras por gosto e não viu que a regra 3 contradiz o exemplo. Revisar não é reescrever do seu jeito nem abençoar por educação. É encontrar o que o autor não vê mais, de tanto conhecer o próprio texto, e dizer isso de forma que ele consiga consertar hoje, sem virar uma disputa sobre estilo.",
    subtopics: [
      {
        id: "pc-revisar-prompt-alheio--sem-o-autor-por-perto",
        text: "Leia primeiro sem o autor por perto. Escreva em três linhas o que você entendeu que o prompt faz, para quem e com que material. Só depois compare com o que ele quis dizer. A explicação dada antes tapa os buracos, e o modelo não terá o autor ao lado",
      },
      {
        id: "pc-revisar-prompt-alheio--passada-que-entende",
        text: "Primeira passada: dá para entender? Marque palavra da casa sem explicação, “isso” sem dono, adjetivo que ninguém confere, situação que o texto não prevê. Aponte onde você precisou adivinhar. Não conserte ainda; a lista de adivinhações vale mais do que uma frase bonita",
      },
      {
        id: "pc-revisar-prompt-alheio--passada-que-contradiz",
        text: "Segunda passada: contradiz? Cruze as regras entre si e com os exemplos. O erro comum é o exemplo desobedecer: a regra pede três linhas e o modelo de resposta tem sete. Entre os dois, o modelo pode seguir o exemplo. Veja também a data das regras, porque duas de épocas diferentes brigam mais",
      },
      {
        id: "pc-revisar-prompt-alheio--passada-que-vaza",
        text: "Terceira passada: vaza? Procure nome de gente, telefone, valor de contrato, senha e regra que só funciona escondida. Procure também promessa que a casa não cumpre, como prazo de resposta. Essa passada é curta, e um único achado aqui impede a aprovação",
      },
      {
        id: "pc-revisar-prompt-alheio--o-caso-de-cada-regra",
        text: "Para cada regra estranha, pergunte qual caso a motivou. Se o autor conta o caso, a regra ganha um motivo escrito e um teste. Se ninguém lembra, ela entra na fila para sair, com teste antes. Pergunte com curiosidade: a regra esquisita pode guardar uma história que valia a pena anotar",
      },
      {
        id: "pc-revisar-prompt-alheio--comentario-que-serve",
        text: "Comentário com três partes: o trecho, o problema, a sugestão. “Linha 9, `seja breve`: não dá para conferir, e a saída do caso 4 veio com 200 palavras. Sugiro até 90.” Uma ideia por comentário. “Confuso” obriga o autor a adivinhar o que você viu",
      },
      {
        id: "pc-revisar-prompt-alheio--gosto-e-defeito",
        text: "Separe gosto de defeito. Defeito é o que você mostra com um caso ou com duas linhas que brigam. O resto é preferência: escreva “opinião, pode ignorar” e deixe passar. Se todo comentário tem o mesmo peso, o autor cansa antes de chegar ao que importa",
      },
      {
        id: "pc-revisar-prompt-alheio--rodar-os-casos",
        text: "Leitura não basta: rode os casos dele e pelo menos dois seus, escritos sem olhar os outros. Peça a pasta com casos e última rodada; se não vier, esse é o primeiro comentário. Contradição que parece grave às vezes não muda nada, e uma linha inocente pode derrubar tudo",
      },
      {
        id: "pc-revisar-prompt-alheio--decidir-com-condicao",
        text: "Termine com uma decisão. As revisões do GitHub usam três, que servem também num e-mail: comentar sem decidir, aprovar ou pedir alterações. Aprovação com condição diz qual, de quem e até quando. Quem escreveu não aprova o próprio texto; se você trabalha só, troque revisão com alguém de outro setor",
      },
    ],
    tools: [
      "Comentários do editor compartilhado, presos ao trecho",
      "Roteiro de uma página com as três passadas",
      "Pasta do prompt, com casos e última rodada",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GitHub: revisões, com comentar, aprovar e pedir alterações",
        url: "https://docs.github.com/pt/pull-requests/reference/pull-request-reviews",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Claude: boas práticas de prompt",
        url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenAI: boas práticas de avaliação",
        url: "https://developers.openai.com/api/docs/guides/evaluation-best-practices",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Faça a sua revisão antes e só então peça uma segunda, para comparar. Se inverter a ordem, você passa a procurar o que o assistente achou. Ele costuma ser bom em cruzar regras e fraco em saber o que importa no seu setor. Descarte sem dó o que for só troca de palavra.",
      prompt: `Revise o prompt de um colega. Ele já funciona em parte, e o autor vai ler os seus comentários.

<prompt_em_revisao>
[cole, com nomes e valores trocados por etiquetas]
</prompt_em_revisao>

Contexto que o autor me deu: [público, uso, o que não pode acontecer]

Leia três vezes, com uma pergunta por vez, e entregue três listas separadas:
A. Onde uma pessoa de fora precisaria adivinhar.
B. Pares de trechos que não podem ser cumpridos ao mesmo tempo. Inclua regra contra exemplo.
C. O que não deveria estar escrito ali, se o texto fosse lido pelo público.

Cada item no molde: trecho copiado | o problema em uma frase | uma situação concreta em que ele apareceria | sugestão curta.

Regras da revisão:
- Item sem situação concreta não entra.
- Preferência de estilo vai para uma lista D, com no máximo três itens.
- Não devolva o prompt reescrito.

No fim, uma linha: o que você testaria primeiro, e com que mensagem.`,
    },
    challenge:
      "Troque prompts com um colega ou use um prompt público de documentação oficial. Escreva as três linhas do que entendeu, faça as três passadas, rode os casos existentes e dois seus, e entregue os comentários no molde trecho, problema e sugestão. Marque o que é gosto. Depois receba a revisão do seu próprio texto e responda a cada item: aceito, recusado com motivo ou dúvida. Entregue as duas revisões, a decisão com a condição e a lista do que você só enxergou depois de rodar.",
    mastery: [
      "Resume o que entendeu de um prompt antes de ouvir o autor.",
      "Encontra uma regra que o próprio exemplo do prompt desobedece.",
      "Escreve comentários que o autor consegue aplicar sem perguntar nada.",
      "Marca preferência como preferência e guarda o peso para o defeito.",
      "Fecha a revisão com uma decisão, uma condição e um prazo.",
    ],
    selfCheck: [
      {
        question: "Achei dezenove problemas no prompt de um colega novo. Mando todos?",
        answer:
          "Mande os que mudam a resposta e guarde o resto. Agrupe: talvez doze dos dezenove tenham a mesma causa, como adjetivo que ninguém confere, e um comentário com dois exemplos resolva. Comece pelo que impede a aprovação e diga isso com clareza. O que for estilo cabe numa linha no fim, ou numa conversa. O objetivo é ele consertar hoje e escrever melhor o próximo.",
      },
      {
        question: "O autor diz que a regra 7 é essencial, mas não lembra por quê. Aprovo?",
        answer:
          "Proponha o teste em vez da discussão. Rodem os casos com e sem a regra 7. Se nada muda, ela sai, ou fica com a anotação de que não se achou efeito naquela data. Se algo piora, vocês descobriram o motivo, e ele entra escrito ao lado da regra com o caso. Nos dois resultados o prompt fica melhor do que estava, e ninguém precisou vencer.",
      },
      {
        question: "Trabalho sozinha e não tenho quem revise. O que substitui a segunda pessoa?",
        answer:
          "Nada substitui por inteiro, mas três coisas ajudam. Deixe o texto descansar um dia e leia em voz alta, seguindo o roteiro das três passadas no papel. Peça a alguém de fora do seu trabalho só a primeira passada, que não exige saber de IA: dizer o que entendeu. E rode os casos antes de decidir, porque eles discordam de você sem constrangimento.",
      },
    ],
  }),
  defineTopic("pc-biblioteca-que-se-usa", {
    summary:
      "Montar um acervo de prompts em que outra pessoa acha o que precisa em um minuto, sabe se pode confiar, vê um exemplo antes de copiar e tem a quem avisar quando para de funcionar.",
    why: "A empresa juntou cento e vinte prompts numa planilha e fez até um treinamento. Três meses depois, cada um voltou a escrever do zero. Procurar “reclamação de atraso” não trazia nada, porque o prompt se chamava “cadeia v3 final”. Dois que foram testados davam erro, e não havia a quem contar. O problema nunca foi a falta de prompt: era achar, confiar e avisar. Uma lista de doze que resolve essas três coisas serve mais.",
    subtopics: [
      {
        id: "pc-biblioteca-que-se-usa--nome-pela-tarefa",
        text: "Dê o nome pela tarefa, com verbo e situação: “Responder reclamação de entrega atrasada”. Quem procura está com um problema na mão, não com uma técnica na cabeça. Evite sigla, número de versão e palavra final no título; a versão vai na ficha",
      },
      {
        id: "pc-biblioteca-que-se-usa--ficha-de-cada-um",
        text: "Ficha curta para cada prompt: situação em que serve, situação parecida em que não serve, o que colar em cada campo, dono, data da última prova e família de modelo. O protocolo MCP descreve um prompt com partes semelhantes: nome, título, descrição e a lista de argumentos, dizendo quais são obrigatórios",
      },
      {
        id: "pc-biblioteca-que-se-usa--exemplo-de-saida",
        text: "Mostre uma saída real, limpa de dado pessoal, logo abaixo do título. A pessoa decide em dez segundos se é aquilo, sem ler o prompt. Ponha também um defeito conhecido: “erra quando há dois pedidos no mesmo texto”. Quem sabe do limite volta; quem descobre sozinho desiste",
      },
      {
        id: "pc-biblioteca-que-se-usa--criterio-de-entrada",
        text: "Combine o que precisa existir para entrar. Uma sugestão que cabe em qualquer equipe: duas pessoas usaram em trabalho de verdade, há cinco casos guardados, há dono e a ficha está completa. O que não cumpre fica numa página de rascunhos, com esse nome, e não misturado",
      },
      {
        id: "pc-biblioteca-que-se-usa--busca-com-as-palavras-da-equipe",
        text: "Ponha na ficha as palavras que as pessoas digitam, incluindo as erradas e as antigas: “atraso, demora, cadê meu pedido”. Peça a três colegas que procurem um prompt sem dica e anote o que escreveram. Cada busca que não achou algo existente vira palavra nova na ficha, não aula sobre como procurar",
      },
      {
        id: "pc-biblioteca-que-se-usa--data-de-revisao",
        text: "Toda ficha tem data de revisão, e o dono recebe o lembrete. Revisar é rodar os casos, não reler. Passou da data, o item ganha um aviso visível de vencido, porque confiança que não caduca engana. Escolha o prazo pelo risco: mais curto para o que vai ao cliente",
      },
      {
        id: "pc-biblioteca-que-se-usa--retirar-e-juntar",
        text: "Retire com frequência. Dois prompts que fazem quase a mesma coisa obrigam quem chega a escolher sem critério: junte ou diga no título a diferença. O que ninguém abriu em seis meses vai para o arquivo morto, com data. Pergunte antes, porque pode ser um que se usa uma vez por ano, no balanço",
      },
      {
        id: "pc-biblioteca-que-se-usa--canal-de-falha",
        text: "Um único lugar para avisar que falhou, no pé de cada ficha: o que você colou, sem dado pessoal, o que saiu e o que esperava. Diga em quanto tempo alguém responde e cumpra. O relato vira caso de teste. Quem avisou e recebeu resposta avisa de novo; quem não recebeu volta a escrever do zero",
      },
      {
        id: "pc-biblioteca-que-se-usa--medir-o-uso",
        text: "Quantidade de prompts não é medida de nada. Acompanhe quantas pessoas voltaram a usar no mês, quanto tempo leva para achar e quantos relatos foram resolvidos. Programas como Langfuse e MLflow guardam versões e marcam qual está em uso, para equipe de software. Para as outras, pasta e planilha bastam",
      },
    ],
    tools: [
      "Planilha ou página da intranet com uma linha por prompt e link para a ficha",
      "Modelo de ficha com exemplo de saída no alto",
      "Formulário simples para relatar falha, com aviso ao dono",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "MCP: prompts, com nome, descrição e argumentos",
        url: "https://modelcontextprotocol.io/specification/latest/server/prompts",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Langfuse: gestão de prompts, visão geral",
        url: "https://langfuse.com/docs/prompt-management/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MLflow: registro de prompts",
        url: "https://mlflow.org/docs/latest/genai/prompt-registry/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Não peça uma biblioteca pronta ao assistente: sairiam cinquenta prompts que ninguém pediu. Use-o como colega que acabou de chegar. Dê os títulos e as descrições, sem os textos, e peça que ele tente achar o prompt certo para dez situações. Onde ele erra, a pessoa nova também vai errar.",
      prompt: `Você é a pessoa que entrou hoje na equipe e precisa achar um prompt no nosso acervo. Só enxerga os títulos e as descrições abaixo, como numa busca.

<acervo>
1. [título] | [descrição]
2. [título] | [descrição]
[até 30]
</acervo>

Situações do dia, escritas como as pessoas falam:
a) [situação]
b) [situação]
[até 10]

Para cada situação, responda numa linha: o número que você abriria primeiro, o segundo que ficou na dúvida, e a palavra que decidiu.

Se nada parece servir, escreva "eu faria do zero". Essa resposta é útil, não a evite.

Depois me diga:
- quais títulos falam da técnica e não da tarefa
- quais dois itens você não saberia distinguir
- que palavras das situações não aparecem em nenhum título ou descrição
- que item ninguém procuraria, pela forma como está descrito

Não sugira prompts novos nem reescreva os textos.`,
    },
    challenge:
      "Reúna os prompts que a sua equipe, turma ou família usa de verdade e escolha no máximo doze. Escreva título pela tarefa, ficha e exemplo de saída para cada um, e publique num lugar que todos abram. Peça a três pessoas que achem um prompt para uma situação sua, sem ajuda, com o relógio correndo. Entregue o acervo, os tempos e as palavras digitadas, o que mudou nas fichas depois disso, um relato de falha resolvido e a lista do que você decidiu não incluir, com o motivo.",
    mastery: [
      "Batiza um prompt com as palavras de quem tem o problema.",
      "Escreve uma ficha que permite decidir sem abrir o texto do prompt.",
      "Recusa um item que não cumpre o critério de entrada e diz o que falta.",
      "Usa busca que falhou e relato de falha para melhorar o acervo.",
      "Informa o uso em vez da quantidade de itens.",
    ],
    selfCheck: [
      {
        question:
          "A diretoria pediu uma biblioteca com cem prompts até o fim do mês. Como você responde?",
        answer:
          "Ofereça outra meta para o mesmo prazo: os dez prompts que resolvem as tarefas mais repetidas, com ficha, dono e casos, e três pessoas de cada setor conseguindo achar e usar sem ajuda. Mostre o custo de cem sem dono, que é uma pessoa copiar um texto vencido e mandar ao cliente. Combine a data em que vocês olham o uso e decidem os próximos.",
      },
      {
        question: "Dois setores têm prompts quase iguais para responder reclamação. Junto num só?",
        answer:
          "Veja por que são quase iguais. Se a diferença é só o nome do setor, junte e deixe um campo para ele. Se um deles tem prazo legal e o outro não, a diferença importa, e o título precisa mostrá-la. Rode os casos dos dois no texto unido antes de aposentar qualquer um, e combine quem passa a ser o dono, porque dois donos equivalem a nenhum.",
      },
      {
        question: "Ninguém relata falha há dois meses. Sinal de que tudo vai bem?",
        answer:
          "Pode ser o contrário: pararam de usar ou desistiram de avisar. Confira o uso do período e pergunte a três pessoas qual foi a última vez que um prompt da lista ajudou ou atrapalhou. Olhe também o que aconteceu com os últimos relatos. Se ficaram sem resposta, o silêncio está explicado, e responder a eles agora vale mais do que mandar outro convite.",
      },
    ],
  }),
  defineTopic("pc-mudar-de-familia", {
    summary:
      "Passar um prompt que funciona para outra família de modelo com método: rodar como está, tirar o que era remendo do modelo antigo, ler o guia do novo, consertar só o que a prova mostrou e decidir com data na mão.",
    why: "A consultoria trocou de assistente numa sexta e na segunda os pareceres vieram com metade do tamanho. O texto era o mesmo; o leitor mudou. Reescrever tudo no susto joga fora meses de ajuste, e insistir no prompt antigo também sai caro. Modelos saem do ar com data marcada, então essa mudança vai acontecer com você, e mais de uma vez. Com casos guardados e uma ordem de trabalho, ela cabe em alguns dias e termina com prova.",
    subtopics: [
      {
        id: "pc-mudar-de-familia--o-que-e-familia",
        text: "Família é a linha de modelos de um fornecedor que se comporta de forma parecida: as linhas do Claude, do Gemini, do GPT. Trocar de versão dentro da família muda menos do que trocar de fornecedor, e ainda assim muda. Trate os dois casos com o mesmo método, em tamanhos diferentes",
      },
      {
        id: "pc-mudar-de-familia--rodar-como-esta",
        text: "Rode o prompt como está, sem trocar uma vírgula, no modelo antigo e no novo, com os mesmos casos. Essa é a linha de partida. Quem ajusta antes de medir não sabe se o novo já fazia melhor sozinho, nem qual mudança foi conserto e qual foi estrago",
      },
      {
        id: "pc-mudar-de-familia--tirar-antes-de-por",
        text: "Tire antes de acrescentar. Remendo existe para um defeito do modelo velho, e no novo pode atrapalhar. O guia do Claude Opus 5 dá um exemplo: pedir para conferir o próprio trabalho faz o modelo conferir demais, e a recomendação é remover. Comece pelas regras com data e com o nome do modelo ao lado",
      },
      {
        id: "pc-mudar-de-familia--ler-o-guia-novo",
        text: "Leia o guia oficial da família nova com uma pergunta: o que mudou de comportamento? Anote cada aviso e procure o caso seu que o mostraria. O do Claude Opus 5.6 diz que ele escreve mais curto que o anterior, às vezes demais para revisão jurídica. Se o seu parecer não encolheu, não mexa",
      },
      {
        id: "pc-mudar-de-familia--cinco-lugares-para-olhar",
        text: "Olhe cinco lugares, um caso para cada: tamanho da resposta, literalidade (faz só o pedido ou completa?), formato (tabela, tópico, marca), recusa em assunto delicado e raciocínio, que pode vir ligado e deixar a resposta mais lenta. Compare lado a lado e descreva a diferença antes de julgar",
      },
      {
        id: "pc-mudar-de-familia--recurso-que-falta",
        text: "Alguns recursos não atravessam. Escrever o começo da resposta no lugar do modelo não é aceito nos Claude recentes. O ajuste de acaso pode dar erro neles e, nos Gemini novos, é ignorado sem aviso. Memória, projeto e busca têm outro nome e outra regra. Liste o que o seu prompt supõe que existe do outro lado",
      },
      {
        id: "pc-mudar-de-familia--mesma-prova",
        text: "Mesmos casos, mesma ficha, notas às cegas, no mesmo dia. Troque também os exemplos que estão no prompt: se foram escritos pelo modelo antigo, eles puxam o novo de volta ao jeito velho. Conte ganhou, perdeu e igual, e leia as derrotas uma por uma antes de escrever qualquer regra",
      },
      {
        id: "pc-mudar-de-familia--um-texto-ou-dois",
        text: "Um texto só ou um por família? Prefira um, com o que é da tarefa, e um bloco pequeno de ajuste para cada família, marcado e datado. Dois textos inteiros divergem na primeira correção feita com pressa. Separe de vez só quando o bloco de ajuste ficar maior que a parte comum",
      },
      {
        id: "pc-mudar-de-familia--data-de-desligamento",
        text: "Procure a data de desligamento e ponha no calendário. Em dezembro de 2026, a Anthropic promete ao menos 60 dias de aviso, e a OpenAI, seis meses para modelos de uso geral e bem menos para os de prévia. Um Gemini 4 lançado em 13 de outubro saiu em 15 de dezembro, e os pedidos passaram a ir para outro modelo",
      },
      {
        id: "pc-mudar-de-familia--decidir-ficar",
        text: "Ficar também é decisão. Se o placar empatou e o modelo atual tem data distante, guarde a versão adaptada, anote o resultado e volte ao assunto quando a data se aproximar. Novidade sozinha não paga o trabalho de avisar a equipe, atualizar as cópias e responder às dúvidas da primeira semana",
      },
    ],
    tools: [
      "Pasta do prompt com casos, ficha e última rodada no modelo antigo",
      "Tabela de cinco linhas: tamanho, literalidade, formato, recusa, raciocínio",
      "Calendário com a data de desligamento de cada modelo em uso",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: guias de migração por modelo",
        url: "https://platform.claude.com/docs/en/about-claude/models/migration-guide",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenAI: modelos que saem do ar e prazos de aviso",
        url: "https://developers.openai.com/api/docs/deprecations",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: modelos que saem do ar",
        url: "https://platform.claude.com/docs/en/about-claude/model-deprecations",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Gemini: modelos que saem do ar",
        url: "https://aistudio.google.com/docs/deprecations",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Gemini: estratégias para escrever prompts",
        url: "https://aistudio.google.com/docs/prompting-strategies",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: boas práticas de prompt",
        url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Pedir “adapte este prompt para o modelo tal” devolve um texto maior, cheio de conselho geral, escrito por quem talvez nem conheça aquele modelo. Leve as respostas das duas famílias e peça a descrição da diferença. O conserto você decide depois, com a página oficial aberta, e uma mudança só entra se um caso a pediu.",
      prompt: `Rodei o mesmo prompt em dois modelos de famílias diferentes. Quero descrever o que mudou nas respostas antes de mexer no texto.

O prompt, igual nos dois:
<prompt>
[cole]
</prompt>

Respostas aos mesmos casos (não vou dizer qual modelo escreveu qual coluna):
Caso 1, X: [resposta]
Caso 1, Y: [resposta]
Caso 2, X: [resposta]
Caso 2, Y: [resposta]
[até 5 casos, sem dado pessoal]

Para cada um destes cinco pontos, descreva a diferença com um trecho de cada lado, ou escreva "igual": tamanho, literalidade, formato, recusa ou ressalva, raciocínio exposto.

Depois monte duas listas:
1. Linhas do prompt que parecem remendo para um defeito e que talvez não sejam mais necessárias. Diga que trecho das respostas sugere isso.
2. Linhas do prompt que um dos lados não cumpriu, com o caso.

Não diga qual lado é melhor, não tente adivinhar os modelos e não reescreva o prompt. Se cinco casos forem poucos para afirmar um dos pontos, diga isso no próprio ponto.`,
    },
    challenge:
      "Leve um prompt seu para outra família. Rode vinte casos nos dois lados sem mexer no texto, preencha a tabela de cinco linhas e leia o guia oficial do destino. Faça no máximo três mudanças, cada uma ligada a um caso, começando por retirar remendos, e rode de novo. Entregue os dois placares, o que saiu e o que entrou com o motivo, o recurso que não existia do outro lado, a data de desligamento dos dois modelos e a decisão de mudar, ficar ou manter os dois.",
    mastery: [
      "Mede o prompt sem alteração nos dois modelos antes de propor ajuste.",
      "Aponta o remendo que deixou de fazer sentido e prova isso retirando.",
      "Liga cada mudança a um caso, e não a um conselho geral do guia.",
      "Informa a data de desligamento do modelo em uso e de onde ela veio.",
      "Recomenda ficar quando o ganho não paga a mudança.",
    ],
    selfCheck: [
      {
        question:
          "O modelo novo acertou os mesmos dezesseis casos que o antigo, mas as respostas saíram pela metade do tamanho. O que você muda no prompt?",
        answer:
          "Talvez nada. Veja quem lê: se a metade que sumiu era enchimento, a equipe agradece. Se sumiu a justificativa que o cliente usa, peça por ela com o nome certo, dizendo que partes o texto precisa ter, e não “escreva mais”. Rode os vinte casos de novo depois. O tamanho por si só não é defeito; a falta de um item da ficha é.",
      },
      {
        question:
          "O guia da família nova recomenda etiquetas para separar material, e o meu prompt usa títulos. Troco tudo?",
        answer:
          "Troque se um caso mostrar o modelo confundindo material com instrução. A recomendação do guia é um bom palpite de onde procurar, mas o seu prompt já passou na rodada sem alteração, e mexer na estrutura inteira pode custar mais do que rende. Teste num caso com material longo, com títulos e com etiquetas. Se der empate, fica como está.",
      },
      {
        question: "Meu fornecedor avisou que o modelo sai do ar em 60 dias. Por onde começo hoje?",
        answer:
          "Pela gravação. Rode todos os casos no modelo atual enquanto ele existe e guarde as respostas inteiras, porque depois não haverá com o que comparar. Em seguida liste onde ele é usado e quem depende da saída. Só então escolha o substituto e siga a ordem normal: rodar como está, tirar, ajustar. Marque a troca para bem antes do último dia, para sobrar tempo de voltar.",
      },
    ],
  }),
  defineTopic("pc-otimizador-com-juizo", {
    summary:
      "Entender como um programa testa variações de um prompt e fica com a que pontua mais, saber o que precisa existir antes de ligar um, e ler o resultado com a desconfiança que se tem de um texto sem autor.",
    why: "Um colega mostrou um prompt que “a máquina otimizou” e que subiu de nota. Lendo com calma, você acha no meio dele o nome de um cliente e uma regra que só faz sentido para três casos do teste. O algoritmo fez o que mandaram: aumentar o número. Ele não sabe o que é bom para quem lê. Com casos variados, conferência confiável e uma parte guardada, esse recurso acha redações que você não tentaria. Sem isso, ele decora a prova.",
    subtopics: [
      {
        id: "pc-otimizador-com-juizo--o-que-precisa-antes",
        text: "Três coisas precisam existir antes: casos variados, uma conferência que dá nota sem você e uma parte guardada que o programa nunca vê. Em tarefa de texto, a segunda é a que costuma faltar. Se a nota depende da sua leitura, o otimizador vai pedir a sua leitura centenas de vezes",
      },
      {
        id: "pc-otimizador-com-juizo--no-que-ele-mexe",
        text: "Ele mexe em duas peças: a redação da instrução e os exemplos que vão junto. Não troca o material, não conserta caso errado e não descobre que a tarefa deveria ser dividida. Se o seu erro vem de um documento vencido, nenhuma variação de frase resolve",
      },
      {
        id: "pc-otimizador-com-juizo--como-ele-procura",
        text: "A ideia é simples: escrever variações, rodar nos casos, dar nota e ficar com a melhor. O DSPy, de 2023, transformou isso em programa. O GEPA, de 2025, acrescenta um passo parecido com o seu: um modelo lê os erros, com um comentário sobre cada um, e propõe a próxima redação",
      },
      {
        id: "pc-otimizador-com-juizo--quanto-rende",
        text: "Quanto rende depende da tarefa. No artigo do GEPA, com um modelo aberto pequeno, a média de seis provas foi de 45,2 para 54,9 pontos. Só que na prova de seguir instruções foi de 36,9 para 38,6, e numa das provas de matemática outro método ganhou. Leia a linha que parece com o seu trabalho, não a média",
      },
      {
        id: "pc-otimizador-com-juizo--prompt-que-decora",
        text: "Prompt que decora traz palavras dos casos, regra para uma situação só ou lista de exceções muito exatas. Rode na parte guardada: se lá a nota cai para perto da antiga, ele aprendeu a prova. A documentação do DSPy pede três grupos separados: um para tentar, um para escolher, um para o fim",
      },
      {
        id: "pc-otimizador-com-juizo--ler-como-texto-alheio",
        text: "Leia o resultado como prompt de outra pessoa, com as três passadas: entende, contradiz, vaza. Procure dado de caso real copiado para dentro. Corte o que ninguém sabe explicar e rode outra vez; se a nota não cai, saiu de graça. Quem publica responde pelo texto, tenha ele vindo de onde for",
      },
      {
        id: "pc-otimizador-com-juizo--teto-de-chamadas",
        text: "Calcule o teto antes. Dez variações em trinta casos são trezentas chamadas, fora as que escrevem as variações. Na prova de seguir instruções, o GEPA precisou de 678 rodadas para achar a melhor. Com plano gratuito a cota acaba no meio; com modelo aberto na sua máquina, o que se gasta é tempo. Meça uma e multiplique",
      },
      {
        id: "pc-otimizador-com-juizo--antes-de-instalar",
        text: "Confira a instalação antes de prometer prazo. Em dezembro de 2026, a documentação do DSPy avisa que o GEPA não vem junto no Python 3.15, porque o pacote pede versão anterior. Mais do que decorar isso, guarde o hábito: ler a página atual e fazer funcionar com três casos bobos primeiro",
      },
      {
        id: "pc-otimizador-com-juizo--versao-de-papel",
        text: "Dá para fazer a versão de papel sem código: escolha cinco erros, escreva por que cada um é erro, peça três redações novas, rode as três em todos os casos e fique com a melhor. Duas voltas já dizem se vale continuar. É o mesmo ciclo, com você no lugar do programa",
      },
      {
        id: "pc-otimizador-com-juizo--meia-hora-a-mao",
        text: "Compare com meia hora de conserto à mão, usando os mesmos casos guardados. Num estudo de caso de 2024, vinte horas de uma pessoa, em 47 passos, renderam menos no teste final do que o otimizador com um pequeno ajuste. Era uma tarefa só, com um modelo da época. A sua comparação decide",
      },
    ],
    tools: [
      "Casos separados em três arquivos: tentar, escolher e guardar",
      "Planilha com variação, nota em cada grupo e número de chamadas",
      "Assistente gratuito ou modelo local, para o ciclo de papel",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "DSPy: otimizar prompts com o GEPA",
        url: "https://dspy.ai/current/getting-started/gepa-optimization/",
        free: true,
        lang: "en",
        note: "Tem código. Para este tópico, leia o começo e a parte sobre os grupos de casos.",
      },
      {
        kind: "especificacao",
        title: "Agrawal e outros, 2025: GEPA, que lê os erros e reescreve",
        url: "https://arxiv.org/abs/2507.19457",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "Khattab e outros, 2023: DSPy",
        url: "https://arxiv.org/abs/2310.03714",
        free: true,
        lang: "en",
        note: "Os resultados são de GPT-3.5 e de um Llama 2; vale pela ideia.",
      },
      {
        kind: "especificacao",
        title: "Schulhoff e outros: The Prompt Report, estudo de caso no fim",
        url: "https://arxiv.org/abs/2406.06608",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Este é o ciclo de papel, e o assistente faz a parte de propor. Dê os erros com o motivo de cada um e esconda dele os casos guardados. Peça redações que sigam ideias diferentes, e não três sinônimos. Quem roda, dá nota e escolhe é você, na planilha.",
      prompt: `Vou melhorar um prompt em voltas curtas. Você propõe, eu testo. Esta é a volta [n].

O prompt atual:
<atual>
[cole]
</atual>

Cinco erros da última rodada. Em cada um, o que entrou, o que saiu e por que está errado:
1. [entrada] -> [saída] | errado porque [motivo]
[até 5, com dados inventados ou limpos]

Três acertos que não podem se perder:
- [caso] | o que está certo nele

Proponha três versões, cada uma baseada numa causa diferente para os erros. Para cada versão:
- a causa que ela supõe, em uma frase
- só as linhas que mudam, com antes e depois
- em qual dos três acertos ela pode mexer

Limites:
- Não use palavras, nomes ou números que aparecem nos cinco erros. A regra precisa valer para casos que você não viu.
- Nenhuma versão pode ter mais de três linhas a mais que a atual.
- Se os cinco erros parecem vir do material e não da instrução, diga isso e não proponha nada.`,
    },
    challenge:
      "Separe trinta casos em três grupos de dez: tentar, escolher e guardar. Faça duas voltas do ciclo de papel, com três redações em cada, e anote nota e chamadas. Rode as três redações só nos dez de tentar e leve a melhor de cada volta aos dez de escolher: são cerca de 110 respostas, para dividir em dias. À parte, gaste meia hora consertando o mesmo prompt à mão. Abra o grupo guardado uma única vez e rode as três finalistas: a original, a do ciclo e a sua. Entregue a tabela, o texto vencedor com as linhas que você cortou por não saber explicar, a conta das chamadas e a decisão, inclusive se for ficar com a original.",
    mastery: [
      "Lista o que falta na própria tarefa para um otimizador poder ajudar.",
      "Explica o ciclo de variar, rodar, dar nota e escolher sem citar nome de programa.",
      "Mostra, com os casos guardados, se um prompt aprendeu a tarefa ou a prova.",
      "Estima o número de chamadas antes de começar e define um teto.",
      "Revisa o texto gerado e retira o que não consegue justificar.",
    ],
    selfCheck: [
      {
        question:
          "O prompt otimizado foi de 60 para 90 nos casos de escolha e fez 62 nos guardados. Qual é o resultado de verdade?",
        answer:
          "É o 62. O 90 mostra o quanto ele se ajustou aos casos que influenciaram a escolha. Compare o 62 com a nota do prompt original nos mesmos casos guardados, porque é essa diferença que conta, e com dez casos ela pode ser sorte. Depois procure no texto a regra que nasceu de um caso só. Se aparecer, retire e veja o que acontece com as duas notas.",
      },
      {
        question:
          "Não tenho conferência automática, só a minha leitura. Um modelo dando nota resolve?",
        answer:
          "Só se você já provou que ele dá nota parecida com a de gente. O otimizador é bom em achar brecha: se o avaliador gosta de texto longo, em poucas voltas o prompt vencedor produz textos longos. Meça o avaliador primeiro, com respostas ruins no meio. Se não der tempo, faça o ciclo de papel com poucos casos e a sua leitura, que rende menos variações e mais confiança.",
      },
      {
        question:
          "O texto vencedor tem uma frase estranha que ninguém entende, mas a nota cai um ponto sem ela. Deixo?",
        answer:
          "Um ponto em poucos casos pode ser ruído. Rode com e sem a frase mais duas vezes antes de decidir. Se a queda se repete, você pode deixar, com uma anotação dizendo que o efeito foi medido, em que data e em que modelo, e que o motivo é desconhecido. Só não deixe se a frase promete algo, contradiz outra regra ou traz pedaço de caso real.",
      },
    ],
  }),
  defineTopic("pc-dica-com-desconfianca", {
    summary:
      "Fazer quatro perguntas a qualquer dica de prompt, venha de vídeo, de artigo ou da documentação: em que modelo, em que tarefa, em quantos casos e comparado com quê. E, na dúvida, repetir em pequeno antes de ensinar aos outros.",
    why: "Toda semana aparece a frase que “muda tudo”, com um exemplo impressionante e nenhum caso em que falhou. Algumas funcionaram num modelo de dois anos atrás, outras foram medidas numa prova de múltipla escolha, e há as que o autor testou uma vez, à noite. Se você adota todas, o prompt vira um amontoado que ninguém explica. Se ignora todas, perde as boas. Quatro perguntas e dez casos separam uma coisa da outra em menos de uma hora.",
    subtopics: [
      {
        id: "pc-dica-com-desconfianca--quatro-perguntas",
        text: "Que modelo, que tarefa, quantos casos, comparado com quê? Faça as quatro nessa ordem e escreva as respostas. Dica que não responde a nenhuma não é falsa: é só um palpite, e palpite entra na fila de teste, não no prompt. A quarta é a que mais decide: sem o resultado de antes não há melhora, só um exemplo",
      },
      {
        id: "pc-dica-com-desconfianca--resumo-e-resultado",
        text: "O resumo do artigo conta a parte bonita. Vá à tabela e às limitações. Um relatório de março de 2025, com dois modelos e 198 perguntas de nível de doutorado, viu que pedir com educação mudava a resposta a perguntas isoladas, para melhor e para pior, e no conjunto a diferença sumia. As duas metades importam",
      },
      {
        id: "pc-dica-com-desconfianca--modelo-que-saiu",
        text: "Anote o modelo e veja se ele ainda existe. Os dois daquele relatório, GPT-4o e GPT-4o mini, têm desligamento marcado na interface de programação da OpenAI para 14 de janeiro de 2027. O estudo continua ensinando a medir; a conclusão sobre o que funciona precisa ser refeita no modelo que você usa",
      },
      {
        id: "pc-dica-com-desconfianca--efeito-que-some",
        text: "Truque compensa um defeito, e o defeito pode ter sido corrigido. Pedir passo a passo rendia mais antes de os modelos raciocinarem sozinhos: em junho de 2025, um teste com oito modelos achou ganho médio pequeno nos cinco que não raciocinam sozinhos, quase nenhum nos três que raciocinam, e respostas mais demoradas. Pergunte que falha a dica conserta e se o seu modelo ainda a tem",
      },
      {
        id: "pc-dica-com-desconfianca--funciona-sempre",
        text: "“Funciona sempre”, “segredo”, “dez vezes melhor”: são frases de venda. Peça o caso em que falhou. Quem testou de verdade tem um para contar, porque todo teste honesto junta algumas falhas. Quem não tem ou não testou, ou não olhou. Isso vale para o colega, para o vídeo e para você no mês passado",
      },
      {
        id: "pc-dica-com-desconfianca--tres-tipos-de-fonte",
        text: "Três fontes, três usos. Documentação diz como o fornecedor espera que se use o produto, e ele quer vender. Artigo mede uma pergunta estreita, em condições escritas. Opinião conta a experiência de alguém. O levantamento The Prompt Report catalogou 58 técnicas de texto; catálogo mostra o que existe, não o que você precisa",
      },
      {
        id: "pc-dica-com-desconfianca--ganho-por-acidente",
        text: "Acerto também engana. No estudo de caso desse mesmo levantamento, um e-mail foi colado duas vezes sem querer e o resultado melhorou; tirar a cópia piorou. Os autores não recomendam repetir e-mail: contam a história para mostrar que há efeito sem explicação. Uma melhora que ninguém entende se anota, não se ensina",
      },
      {
        id: "pc-dica-com-desconfianca--repetir-em-pequeno",
        text: "Repita em pequeno: dez casos seus, com e sem a dica, no mesmo dia, notas às cegas. Só duas ou três mudanças? Não dá para concluir, e isso já é uma resposta: se o efeito fosse grande, apareceria. Teste uma dica por vez, senão você adota três e não sabe qual carregou as outras",
      },
      {
        id: "pc-dica-com-desconfianca--diario",
        text: "Mantenha um diário de uma linha por dica: data, o que diz, de onde veio, modelo, placar em dez casos, decisão. Guarde as que não funcionaram, porque elas voltam com outro nome. Ao trocar de família, releia as aprovadas e teste as três mais importantes de novo",
      },
    ],
    tools: [
      "Diário de dicas em planilha, com placar e decisão",
      "Dez casos seus, já com nota de referência, prontos para reutilizar",
      "Página do artigo no arXiv, para ir direto à tabela e às limitações",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Meincke e outros, 2025: técnicas medidas com repetição",
        url: "https://arxiv.org/abs/2503.04818",
        free: true,
        lang: "en",
        note: "Curto e claro. Bom primeiro artigo para treinar as quatro perguntas.",
      },
      {
        kind: "especificacao",
        title: "Meincke e outros, 2025: quanto rende pedir passo a passo",
        url: "https://arxiv.org/abs/2506.07142",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "Schulhoff e outros: The Prompt Report, levantamento de técnicas",
        url: "https://arxiv.org/abs/2406.06608",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenAI: modelos que saem do ar, com datas",
        url: "https://developers.openai.com/api/docs/deprecations",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Perguntar ao assistente se a dica funciona rende pouco: ele leu muitos textos que a repetem e tende a concordar. Dê a ele a fonte aberta, colada, e peça a ficha técnica do que foi medido. O que não estiver na página fica como “não informa”. O veredito vem do seu teste de dez casos.",
      prompt: `Vou colar o trecho de uma fonte que recomenda uma técnica de prompt. Extraia o que foi medido, usando só o que está no trecho.

Tipo de fonte, segundo eu: [artigo, documentação de fornecedor, vídeo transcrito, publicação em rede social]

<fonte>
[cole o resumo, a tabela de resultados e a parte de limitações, se houver]
</fonte>

Preencha, com a frase copiada que comprova cada item, ou "não informa":
- modelo ou modelos, e a data do teste
- tarefa, e se ela parece com [descreva a sua tarefa em uma linha]
- número de casos e quantas repetições
- comparado com quê
- tamanho do efeito, com o número da tabela, não o adjetivo do texto
- situação em que não funcionou ou piorou
- quem ganha se eu acreditar

Depois escreva duas frases:
1. O que esta fonte permite afirmar, no tamanho certo.
2. O que as pessoas costumam concluir dela e que ela não mostra.

Termine com o menor teste que eu poderia fazer com dez casos meus, dizendo o que mudar entre os dois lados. Não acrescente estudos de memória e não me diga se a dica é boa.`,
    },
    challenge:
      "Recolha três dicas de prompt que circularam este mês: uma de documentação oficial, uma de artigo e uma de rede social. Responda às quatro perguntas para cada uma, abrindo a fonte original. Escolha a mais promissora e teste em dez casos seus, com e sem, no mesmo dia e com nota às cegas. Entregue as três fichas, o placar, a frase do que você pode afirmar e o diário iniciado com pelo menos cinco linhas, entre elas uma dica que você usava e que não passou no próprio teste.",
    mastery: [
      "Preenche modelo, tarefa, número de casos e comparação para uma dica qualquer.",
      "Encontra na tabela de um artigo a parte que o resumo deixou de contar.",
      "Verifica se o modelo do estudo ainda está em uso antes de repetir a conclusão.",
      "Monta um teste de dez casos em que só a dica muda.",
      "Abandona uma dica própria quando o placar não a sustenta.",
    ],
    selfCheck: [
      {
        question:
          "Um vídeo com muitos acessos diz que ameaçar o modelo melhora a resposta e mostra um exemplo convincente. O que o exemplo prova?",
        answer:
          "Que aquilo aconteceu uma vez, com aquele pedido. Não se sabe quantas tentativas houve antes, qual era o modelo nem como seria a resposta sem a ameaça. Os testes publicados sobre o assunto, citados no tópico sobre regra com motivo, não encontraram ganho geral. Se ainda assim ficar curioso, dez casos com e sem resolvem em meia hora, e o seu diário ganha uma linha para mostrar na próxima vez.",
      },
      {
        question: "A documentação do fornecedor recomenda a técnica. Isso não basta?",
        answer:
          "É a melhor fonte sobre como o produto foi pensado, e um bom motivo para testar primeiro essa dica. Mas ela fala de muitos usuários e de tarefas que não são a sua, nem sempre mostra os números e muda de uma versão para outra. Leia a data, aplique em dez casos e guarde o endereço da página. Quando a recomendação mudar, você saberá o que rever.",
      },
      {
        question: "Testei a dica em dez casos: melhorou dois, piorou um. Adoto?",
        answer:
          "Três mudanças não permitem afirmar nada, e um placar de 2 a 1 é o que a moeda faria o tempo todo. Se a dica não custa nada e deixa o prompt mais claro para quem lê, você pode ficar com ela por esse motivo, sem dizer que melhora o resultado. Se ela acrescenta linhas estranhas, deixe de fora. Anote o placar: juntar outros dez casos depois pode mudar a conclusão.",
      },
    ],
  }),
  defineTopic("pc-mostrar-trabalho-de-prompt", {
    summary:
      "Transformar um trabalho com prompt em uma página que alguém sem conta em assistente nenhum entende: o problema, a primeira versão, a falha, a mudança, o número com o tamanho da amostra e o que ainda não funciona.",
    why: "“Sei usar IA” cabe em qualquer currículo e não diz nada. O que convence é ver uma decisão: aqui a resposta inventava prazo, esta linha causava, troquei assim, em vinte casos caiu de cinco erros para um, e em mensagem com dois pedidos ainda falha. Uma página dessas mostra que você observa, mede e conta o limite, e serve para uma vaga, um cliente ou o chefe que ainda acha que prompt é digitar uma pergunta.",
    subtopics: [
      {
        id: "pc-mostrar-trabalho-de-prompt--uma-pagina-seis-partes",
        text: "Uma página, seis partes: o problema e quem o tinha, a primeira versão, a falha com um exemplo, a mudança, o número e o limite. A mudança aparece como antes e depois da linha, não como o prompt inteiro. Quem quiser o resto abre um anexo",
      },
      {
        id: "pc-mostrar-trabalho-de-prompt--numero-com-tamanho",
        text: "Número sempre com o tamanho ao lado: “de 14 para 18 acertos em 20 casos; seis mudaram, cinco a favor; pode ser sorte”. Parece menos impressionante do que “melhora de 29%” e resiste à primeira pergunta. Quem entrevista e entende do assunto procura justamente essa ressalva",
      },
      {
        id: "pc-mostrar-trabalho-de-prompt--dado-que-pode-aparecer",
        text: "Só mostre o que pode ser mostrado. Refaça o caso com dado inventado e diga isso na página. Trabalho feito num emprego pertence à relação com aquele emprego: peça autorização ou reconstrua a situação num negócio fictício. Um print com nome de cliente encerra a conversa, e com razão",
      },
      {
        id: "pc-mostrar-trabalho-de-prompt--o-que-deu-errado",
        text: "Reserve um parágrafo para o que deu errado: a ideia que você jogou fora, o conserto que quebrou dois casos, a semana em que o caso é que estava errado. É a parte mais difícil de inventar, por isso prova que você fez. Conte o que passou a fazer diferente depois",
      },
      {
        id: "pc-mostrar-trabalho-de-prompt--abre-sem-conta",
        text: "A página precisa abrir sem conta paga e sem pedir login: um PDF, um documento público ou um repositório no GitHub com um arquivo de apresentação. Cole as respostas como texto, porque link de conversa pode expirar ou pedir acesso. Teste no celular de alguém, em janela anônima",
      },
      {
        id: "pc-mostrar-trabalho-de-prompt--exercicio-ao-vivo",
        text: "Exercício ao vivo: pergunte antes de escrever. Quem lê, o que não pode acontecer, há um exemplo? Depois escreva uma versão simples, rode em dois casos seus, um deles difícil, e conserte uma coisa. Diga em voz alta o que está decidindo. Se o tempo acabar, liste o que testaria em seguida",
      },
      {
        id: "pc-mostrar-trabalho-de-prompt--resposta-com-decisao",
        text: "Resposta de entrevista tem uma decisão no meio. “Usei exemplos no prompt” é descrição. “Tirei os exemplos porque a resposta copiava o nome da loja, e medi em dez casos” é decisão. Prepare três, cada uma com a opção descartada, o motivo e o que você faria hoje de outro jeito",
      },
      {
        id: "pc-mostrar-trabalho-de-prompt--o-cargo-com-outros-nomes",
        text: "O trabalho aparece com outros nomes: conteúdo, atendimento, operações, qualidade, produto, treinamento interno, automação. Procure pelas tarefas da vaga, como escrever instruções, avaliar respostas ou manter base de conhecimento, e não pelo título. Esta área não promete vaga; ela dá algo concreto para mostrar na sua profissão",
      },
      {
        id: "pc-mostrar-trabalho-de-prompt--manter-a-pagina",
        text: "Ponha data, família do modelo e a próxima revisão no pé da página. Um caso de dois anos atrás ainda vale se disser que é de dois anos atrás. A cada seis meses, rode os casos de novo: se o resultado mudou, conte. Mostrar o que envelheceu é um segundo caso, quase pronto",
      },
    ],
    tools: [
      "Modelo de uma página com as seis partes, em documento ou PDF",
      "Placar e notas guardados das fases anteriores, com data",
      "Repositório gratuito no GitHub, se quiser publicar com histórico",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: definir sucesso, com exemplos de meta que se mede",
        url: "https://platform.claude.com/docs/en/test-and-evaluate/develop-tests",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "Meincke e outros, 2025: relatório curto com método e limites",
        url: "https://arxiv.org/abs/2503.04818",
        free: true,
        lang: "en",
        note: "Use como modelo de como contar um resultado, com condição e limite.",
      },
      {
        kind: "documentacao",
        title: "GitHub: aprender sobre o GitHub",
        url: "https://docs.github.com/pt/get-started/learning-about-github",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Escreva a página você mesmo, com as suas palavras tortas, e use o assistente como entrevistador. Se ele redige, a página fica igual à de todo mundo, e na primeira pergunta você tropeça num texto que não é seu. Peça perguntas difíceis, responda em voz alta e só então volte para cortar o que não soube explicar.",
      prompt: `Faça o papel de quem vai decidir se me chama para um trabalho e tem quinze minutos. Você entende do assunto e já leu muitas páginas parecidas.

Minha página:
<pagina>
[cole o texto; os dados são inventados ou autorizados]
</pagina>

O trabalho a que me candidato: [tarefas, não o título]

Conduza assim:
1. Diga em duas frases o que você entendeu que eu fiz. Se não deu para saber o que foi decisão minha e o que foi sugestão de alguém, diga.
2. Faça uma pergunta por vez, seis no total, e espere a minha resposta. Pelo menos duas sobre o número, uma sobre o que deu errado e uma sobre um caso que eu não previ.
3. Depois de cada resposta, comente em uma linha: o que ficou firme e o que você ainda não acredita. Sem elogio por educação.
4. No fim, liste as frases da página que eu não consegui sustentar.

Não escreva respostas por mim e não reescreva a página. Se eu pedir um exemplo de boa resposta, devolva outra pergunta que me ajude a chegar nela.`,
    },
    challenge:
      "Escreva a página de um trabalho que você fez nesta área, com as seis partes, dado inventado ou autorizado e o placar completo. Publique num endereço que abre sem conta e peça a duas pessoas que leiam em três minutos e contem de volta o que entenderam. Grave um ensaio de exercício ao vivo de vinte minutos, com um pedido que outra pessoa escolheu. Entregue a página, o que os dois leitores entenderam errado, a versão corrigida, três respostas com decisão e uma frase honesta sobre o que esse caso não prova.",
    mastery: [
      "Conta um trabalho de prompt em uma página, do problema ao limite.",
      "Apresenta o resultado com o número de casos e a chance de ser sorte.",
      "Mostra apenas material inventado, limpo ou autorizado, e avisa qual é.",
      "Pergunta antes de escrever num exercício ao vivo e testa antes de entregar.",
      "Defende uma escolha citando a opção que descartou.",
    ],
    selfCheck: [
      {
        question: "Meu melhor caso é do emprego atual, com dados de clientes. Como eu uso?",
        answer:
          "Pergunte antes se pode citar o trabalho e o que precisa sair. Mesmo com autorização, refaça com um negócio inventado: mantenha o tipo de falha, a mudança e o jeito de medir, e troque nomes, textos e números internos. Escreva na página que o caso foi reconstruído. Quem lê perde pouco, porque o que interessa é a sua decisão, e percebe que você cuida do material dos outros.",
      },
      {
        question: "O avaliador perguntou por que usei só vinte casos. É uma crítica?",
        answer:
          "É uma boa abertura. Diga o que vinte permitiam: achar defeito grande e comparar de forma grosseira, em uma tarde, sem verba. Diga o que não permitiam: afirmar uma melhora pequena ou garantir que um erro raro não existe. Conte o que você faria com mais tempo, que casos acrescentaria e por quê. A pergunta mede se você conhece o tamanho do que fez.",
      },
      {
        question: "Tenho cinco certificados de curso de prompt e nenhum caso. Por onde começo?",
        answer:
          "Por um problema pequeno de alguém que você conhece: a mensagem que a padaria repete, o aviso que a escola manda e ninguém entende. Passe uma tarde coletando casos, escreva a primeira versão, ache uma falha e conserte. Isso já dá uma página. O certificado mostra que você assistiu; o caso mostra o que você fez quando não funcionou. Deixe os dois, com o caso em cima.",
      },
    ],
  }),
];
