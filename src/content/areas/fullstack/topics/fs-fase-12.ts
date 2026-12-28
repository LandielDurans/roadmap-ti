import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FS_FASE_12: Topic[] = [
  defineTopic("fs-recortar-a-fatia", {
    summary:
      "Transformar uma conversa em um pedaço pequeno que já serve para alguém, com exemplo real, o que ficou de fora por escrito e um critério de pronto que se mostra em vez de se afirmar.",
    why: "“Precisamos de um sistema de multas para quem não aparece.” Você passa três semanas em tabela de multas, tela de contestação e relatório. Na apresentação, o síndico comenta: “eu só queria que a máquina voltasse para a fila quando a pessoa some”. O pedido era uma solução inventada na pressa; o problema vinha antes, e cabia em dois dias. Quem trabalha da tela ao banco tem uma vantagem: pode entregar um pedaço inteiro sozinho. Só que o pedaço precisa ser o certo, e isso se decide antes do código.",
    subtopics: [
      {
        id: "fs-recortar-a-fatia--da-solucao-ao-problema",
        text: "Pedido chega vestido de solução: pergunte pela última vez em que aquilo doeu. “Conte o que houve no sábado” rende mais que “o que você precisa?”. Escreva em três linhas quem, o que tentou e o que aconteceu, com horário e máquina, e leia de volta para a pessoa antes de sair",
      },
      {
        id: "fs-recortar-a-fatia--fatia-de-cima-a-baixo",
        text: "Fatia atravessa tudo e serve hoje: um botão “não apareceu”, a ação, a coluna e o aviso ao próximo da fila. Camada é o contrário: a tabela de multas perfeita, sem ninguém usando por um mês. O teste é simples: se o trabalho parar depois deste pedaço, alguém ganhou algo?",
      },
      {
        id: "fs-recortar-a-fatia--cortar-por-caso",
        text: "Corte por caso: comece pelo caminho que mais acontece, como uma pessoa e uma máquina, e deixe a reserva dupla e a de outro bloco para depois. O caso fora do corte precisa de resposta na tela, “ainda não dá para fazer isso com duas máquinas; fale com o zelador”, em vez de um erro",
      },
      {
        id: "fs-recortar-a-fatia--cortar-por-papel-e-regra",
        text: "Corte por papel, em que só o zelador marca a ausência e o morador vê; ou por regra, em que a tolerância é de quinze minutos para todos, e a escolha por prédio vem se alguém pedir. Experimente os três cortes no mesmo pedido, no papel, e compare o que cada um ensina e quando fica pronto",
      },
      {
        id: "fs-recortar-a-fatia--fora-por-escrito",
        text: "Escreva o que ficou de fora e mostre a quem pediu: “sem multa, sem contestação, sem relatório; volto a isso em 30 dias, se ainda acontecer mais de duas vezes por semana”. A lista evita a decepção no dia da entrega, e o número diz quando a conversa reabre",
      },
      {
        id: "fs-recortar-a-fatia--pronto-se-demonstra",
        text: "Critério de pronto é uma cena que outra pessoa consegue assistir: “às 10h15, com a máquina vazia, o zelador toca em ‘não apareceu’; em um minuto, o primeiro da fila recebe o aviso; tocar de novo não avisa duas vezes”. Inclua um caso que deve ser recusado, e escreva a cena antes do código",
      },
      {
        id: "fs-recortar-a-fatia--estimar-comparando",
        text: "Estime comparando com algo já feito: “parecido com o cancelamento, que levou três dias, mais o aviso”. Dê uma faixa e diga o que a faria estourar. Se não há nada parecido, gaste meio dia na parte desconhecida antes de prometer, e anote o tempo real para a próxima comparação",
      },
      {
        id: "fs-recortar-a-fatia--nao-com-saida",
        text: "Dizer não com saída: repita o problema, para mostrar que ouviu, conte o que ele custaria em troca do que já está combinado, e ofereça o pedaço menor ou o jeito de hoje melhorado. “Multa este mês, não. Liberar a máquina em quinze minutos, na quarta. Serve?” Quem pede escolhe melhor entre duas coisas do que diante de um muro",
      },
    ],
    tools: [
      "Folha com três linhas: quem, tentou, aconteceu",
      "Quadro com três cortes do mesmo pedido",
      "Lista “fora, por enquanto”, com data",
      "Registro de estimativa e tempo real",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GOV.UK: escrever histórias de quem usa",
        url: "https://www.gov.uk/service-manual/agile-delivery/writing-user-stories",
        free: true,
        lang: "en",
        note: "Repare no conselho de desconfiar do pedido quando é difícil escrever o objetivo.",
      },
      {
        kind: "documentacao",
        title: "Registro de decisão de arquitetura",
        url: "https://adr.github.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Martin Fowler: mudança paralela",
        url: "https://martinfowler.com/bliki/ParallelChange.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "O assistente é bom parceiro para ser o pedinte chato: faça-o insistir na solução dele e treine chegar ao problema. Não use para inventar o que o síndico quer, porque ele responde com o cliente médio da internet. A conversa verdadeira é com gente; o assistente entra antes, para ensaiar, e depois, para atacar o seu recorte.",
      prompt:
        'Vamos ensaiar uma conversa. Você é [Dona Célia, síndica há doze anos, ocupada, desconfiada de sistema]. Eu mantenho o produto da lavanderia.\n\nO pedido que você me faz, já em forma de solução: [ex.: "quero multa automática para quem não aparece"]\nO que está por trás, que só você sabe e só conta se eu perguntar direito: invente um problema concreto, com um sábado, uma máquina e duas pessoas.\n\nRegras da conversa: responda em uma ou duas frases, do jeito que uma pessoa fala. Se eu perguntar "o que você precisa?", repita a solução. Se eu pedir um caso recente, conte um pedaço. Se eu prometer prazo sem entender, aceite e cobre depois.\n\nQuando eu disser FECHEI, saia do papel e me mostre:\n1. o problema que você tinha em mente, e o quanto dele eu descobri;\n2. a pergunta que faltou;\n3. meu recorte, avaliado assim: se o trabalho parar nele, o sábado melhora?\n4. dois cortes diferentes do meu para o mesmo problema, um por papel e um por regra, com o que cada um deixa de fora.\n\nNão elogie. Não diga o problema antes do FECHEI, nem que eu peça.',
    },
    challenge:
      "Escolha um pedido real que você recebeu, ou peça a alguém para lhe contar um incômodo com qualquer serviço. Converse por quinze minutos e escreva o problema em três linhas, confirmadas pela pessoa. Faça três recortes, por caso, por papel e por regra, com o que fica de fora em cada um. Entregue o menor que serve em até três dias, assistido pela pessoa segundo a cena de pronto. Mostre a comparação entre a estimativa e o tempo real e uma frase dela sobre o que mudou no dia a dia.",
    mastery: [
      "Reescreve um pedido como problema, com exemplo e data.",
      "Apresenta três recortes do mesmo pedido e defende um.",
      "Demonstra o pronto numa cena combinada antes.",
      "Recusa um pedido oferecendo um caminho menor.",
    ],
    selfCheck: [
      {
        question: "Começar pelo banco, com o modelo completo, não evita retrabalho depois?",
        answer:
          "Evita o que você consegue prever, e o que se prevê mal é justamente o uso. A fatia fina também tem tabela, só que com o que ela precisa; acrescentar coluna depois é um passo conhecido e barato. O retrabalho caro é o de três semanas numa contestação de multa que ninguém queria.",
      },
      {
        question: "A fatia ficou tão pequena que parece boba. Como saber se foi longe demais?",
        answer:
          "Pergunte se alguém usaria amanhã. “Botão que não faz nada ainda” é tarefa, e não fatia. “O zelador libera a máquina e o próximo é avisado” serve, mesmo sem configuração nem relatório. Se só serve junto com a seguinte, una as duas; se serve sozinha e parece boba, é provável que seja o tamanho certo.",
      },
      {
        question: "O síndico insiste em um prazo na hora. O que dizer?",
        answer:
          "Diga quando você dará o prazo, e não o prazo. “Isso se parece com o cancelamento, que levou três dias. A parte do aviso eu não conheço; vejo amanhã de manhã e respondo ao meio-dia.” Se precisar de um número já, dê a faixa e o que a faria estourar. Prazo chutado vira compromisso na cabeça de quem ouve.",
      },
    ],
  }),

  defineTopic("fs-escolher-a-pilha", {
    summary:
      "Decidir a tecnologia por critérios escritos antes dos nomes, com uma prova pequena da parte arriscada, a conta de sair e uma data para rever a escolha.",
    why: "O prédio vizinho quer um sistema parecido, e quem vai manter é um rapaz que conhece Java e trabalha sozinho aos sábados. Você abre três vídeos, e cada um garante que a ferramenta dele encerrou a discussão. Dois anos depois, ninguém se lembra do vídeo, mas alguém ainda precisa atualizar a versão, achar quem conheça e consertar às onze da noite. Escolher a pilha é escolher com que problemas você aceita conviver. Dá para fazer isso numa tarde, com uma folha e um experimento.",
    subtopics: [
      {
        id: "fs-escolher-a-pilha--criterio-antes-do-nome",
        text: "Escreva os critérios e o peso de cada um antes de citar qualquer nome: quem vai manter, quanto tempo de suporte existe, quanto custa sair, quem mais no lugar conhece, onde pode rodar, o que o produto tem de incomum. Se o nome vem primeiro, os critérios aparecem depois para combinar com ele",
      },
      {
        id: "fs-escolher-a-pilha--quem-mantem",
        text: "O critério que decide projeto pequeno é quem mantém: a ferramenta que a pessoa já domina ganha de uma melhor que ela aprenderia sozinha, à noite, com o prédio esperando. Aprender algo novo é um bom motivo num projeto seu; num produto dos outros, é um custo a declarar",
      },
      {
        id: "fs-escolher-a-pilha--data-de-validade",
        text: "Olhe a data de validade na página oficial: o Node 26 está em suporte longo, e o projeto recomenda produção só em versões com esse suporte; cada versão principal do Next.js é mantida por dois anos a partir do lançamento (consulta em 28/12/2026). Conte quantas trocas grandes caem na vida do produto",
      },
      {
        id: "fs-escolher-a-pilha--prova-pequena",
        text: "Prova pequena: escolha a parte que mais pode dar errado, e não a tela de entrada. Na lavanderia, são duas reservas ao mesmo tempo, o aviso ao vivo no tablet e a publicação com gente dentro. Dê dois dias, escreva antes o que faria você desistir e jogue o código fora",
      },
      {
        id: "fs-escolher-a-pilha--tres-formas",
        text: "Três formas honestas: TypeScript da tela ao servidor, com um só idioma e tipos que atravessam; tela em React com API em Java, C# ou Python, boa quando já existe equipe ou regra nessa linguagem; ou framework que traz tudo pronto, como Django, Rails ou Laravel, com administração e tarefas na caixa. Escreva onde fica o trabalho extra de cada uma",
      },
      {
        id: "fs-escolher-a-pilha--o-que-esta-area-usa",
        text: "Esta área usa Next.js, TypeScript e PostgreSQL com SQL à vista porque dá para mostrar todas as camadas num repositório só, e o SQL serve em qualquer lugar. Pagamos por isso: regras de cache próprias, mudanças grandes frequentes e um framework que esconde a rede. A parte de regra, banco, sessão e publicação você leva para as outras pilhas",
      },
      {
        id: "fs-escolher-a-pilha--custo-de-sair",
        text: "Faça a conta de sair: o dado sai em formato aberto? quantos arquivos citam a ferramenta? o que só existe naquele fornecedor? Regra sem importar o framework e SQL padrão deixam a saída barata. Banco é o mais difícil de trocar, então seja conservador nele e ouse, se quiser, numa peça que se troca em uma semana",
      },
      {
        id: "fs-escolher-a-pilha--novidade-e-data-de-rever",
        text: "Novidade gasta atenção: ponha no máximo uma no projeto, no ponto em que ela resolve a sua dor principal, e o resto que seja conhecido e sem graça. Registre a decisão em uma página, com as opções descartadas, o motivo e a condição de rever, por exemplo “se passar de três pessoas ou em doze meses”",
      },
    ],
    tools: [
      "Folha de critérios com pesos, feita antes dos nomes",
      "Dois dias de prova, com critério de desistência",
      "Página de suporte oficial de cada peça",
      "Registro de decisão no repositório",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Registro de decisão de arquitetura",
        url: "https://adr.github.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "React: criar uma aplicação",
        url: "https://react.dev/learn/creating-a-react-app",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: política de suporte",
        url: "https://nextjs.org/support-policy",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Node.js: versões e datas",
        url: "https://nodejs.org/en/about/previous-releases",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "O assistente puxa para o que mais aparece nos textos que leu, e isso costuma ser o popular, não o adequado. Mostre os critérios com pesos e peça que argumente a favor da opção que está perdendo. Prazo de suporte, versão e preço, confira na página oficial: ele responde com o que valia quando foi treinado.",
      prompt:
        "Preciso escolher a pilha para [descreva o produto em duas frases]. Já escrevi os critérios, e eles não estão em discussão:\n\n[critério | peso de 1 a 5 | como eu verificaria]\nQuem vai manter: [pessoas, o que já sabem, horas por semana]\nOpções na mesa: [A, B, C]\nMinha preferência, para você desconfiar dela: [qual]\n\nFaça três advogados. Um para cada opção, com cinco linhas, defendendo-a só com os meus critérios. O advogado da minha preferência fala por último.\n\nDepois faça uma testemunha: a pessoa que mantém, dois anos à frente. Ela conta uma noite ruim em cada opção: o que quebrou, quem ela chamou, o que a pilha facilitou.\n\nEntão pare de argumentar e escreva o experimento: qual é a parte mais arriscada deste produto, como testá-la em dois dias nas duas opções finalistas, o que medir e que resultado eliminaria cada uma.\n\nMarque com VERIFICAR toda afirmação sobre versão, data de suporte ou limite, e diga em que página oficial eu a encontro.\nNão feche com vencedor. A decisão sai depois do experimento, e quem assina sou eu.",
    },
    challenge:
      "Escolha a pilha para o produto do prédio vizinho, mantido por uma pessoa aos sábados. Escreva critérios e pesos, peça a outra pessoa para mudar um peso e veja se o resultado vira. Construa a prova da parte mais arriscada em duas opções, com duas reservas ao mesmo tempo e uma publicação no meio, em até dois dias. Entregue a folha, as medidas, o tempo gasto em cada prova, a conta de sair e o registro de decisão com as opções descartadas e a data de rever. Diga também o que faria você mudar de ideia.",
    mastery: [
      "Escreve critérios com peso antes de citar ferramentas.",
      "Prova a parte arriscada em dois dias e joga o código fora.",
      "Diz até quando cada peça recebe correção, com a página que confirma.",
      "Defende bem uma pilha que não escolheria.",
    ],
    selfCheck: [
      {
        question: "Uma empresa grande usa determinada tecnologia. Isso conta a favor?",
        answer:
          "Conta pouco. Ela tem equipe dedicada, ferramentas internas e problemas de um tamanho que você não tem. O que vale daquele exemplo é indireto: a tecnologia provavelmente será mantida, e há gente que conhece. Compare com quem se parece com você, uma ou três pessoas, algumas centenas de usuários, e pergunte o que elas gostariam de não ter adotado.",
      },
      {
        question: "O framework que traz tudo parece antigo. É uma escolha ruim?",
        answer:
          "Idade não é defeito. Django, Rails e Laravel entregam administração, migração, sessão e tarefas com o mesmo estilo, o que poupa semanas de quem trabalha sozinho. O que você avalia é se a tela precisa de muita interação ao vivo, quem mantém e se há versão com suporte. Se o produto é formulário, lista e relatório, ele pode ser a opção mais tranquila.",
      },
      {
        question: "Depois de seis meses, a escolha incomoda. Como saber se é hora de trocar?",
        answer:
          "Abra o registro e veja a condição que você mesmo escreveu. Depois separe incômodo de custo: quantas horas por mês, em quais pedidos. Se o custo está numa peça, troque a peça. Mudar a pilha inteira raramente se paga por incômodo; costuma se pagar quando o suporte acaba, quando quem mantém saiu ou quando o produto virou outra coisa.",
      },
    ],
  }),

  defineTopic("fs-agente-na-fatia-inteira", {
    summary:
      "Entregar a um agente de código uma fatia com contrato, limites e um jeito de conferir sozinho, ler o plano antes, revisar pelo risco e só aceitar o que você consegue explicar.",
    why: "Você pediu ao agente “transferir reserva para outro morador”. Vinte minutos depois, há catorze arquivos, testes verdes e uma tela bonita. Você aprova. Na terça, alguém transferiu a reserva de um vizinho: a ação não conferia de quem ela era. E os testes? O agente tinha escrito os testes olhando o próprio código, então eles concordavam com o furo. A velocidade é real, e o defeito também. O que muda o resultado é o que você escreve antes e onde você olha depois.",
    subtopics: [
      {
        id: "fs-agente-na-fatia-inteira--o-que-ele-precisa-saber",
        text: "Antes de pedir, escreva o que o agente não descobre lendo o código: comandos que valem (`npm run verificar`), o que não se toca, a regra que surpreende (“cancelada não conta como conflito”) e onde está o contrato. Ferramentas costumam ler um arquivo de instruções na raiz, como `AGENTS.md` ou `CLAUDE.md`; deixe-o curto, com o que faria falta",
      },
      {
        id: "fs-agente-na-fatia-inteira--fatia-com-prova",
        text: "Entregue uma fatia com prova que ele mesmo rode: “pronto quando estes quatro testes passarem e `verificar` sair com zero”. Você escreve os casos, ou ao menos os nomes deles; ele escreve o código. Sem critério executável, o agente para quando parece pronto, e parecer pronto é o que ele faz melhor",
      },
      {
        id: "fs-agente-na-fatia-inteira--plano-primeiro",
        text: "Peça o plano antes do código: arquivos, ordem, migração, o que ele supôs. Ler vinte linhas custa um minuto, e desfazer catorze arquivos custa uma tarde. Corrija a suposição errada ali; se o plano toca em pasta que não devia, o pedido estava largo, e é o pedido que se conserta",
      },
      {
        id: "fs-agente-na-fatia-inteira--revisar-pelo-risco",
        text: "Leia a mudança pela ordem do estrago, e não pela ordem dos arquivos: quem pode fazer isto? o que está na mesma transação? a migração serve com dados e com a versão antiga de pé? que erro foi engolido? que pacote entrou, e ele existe mesmo? Só depois, nome e estilo",
      },
      {
        id: "fs-agente-na-fatia-inteira--teste-que-espelha",
        text: "Desconfie do teste escrito pelo mesmo autor do código: ele repete a conta em vez de conferi-la, simula o banco justamente onde estava o risco e afirma que “não deu erro”. Estrague a regra de propósito e veja o teste cair; se não cair, ele não testa. Os casos de permissão e de corrida, escreva você",
      },
      {
        id: "fs-agente-na-fatia-inteira--limite-de-verdade",
        text: "Limite escrito é pedido; limite de verdade é o que ele não consegue fazer: ramo próprio, banco de estudo, nenhuma credencial do ar no ambiente, publicação só pela esteira, comando perigoso negado na configuração. Texto de fora que ele lê, como um chamado ou uma página, pode conter ordem disfarçada; por isso ele não pode ter poder de sobra",
      },
      {
        id: "fs-agente-na-fatia-inteira--dado-e-segredo",
        text: "Dado real fica fora: nada de despejo do banco, registro com morador ou `.env` na conversa. Mostre estrutura, nomes de coluna e três linhas inventadas que repitam o caso feio. Saiba também para onde vai o que você cola e o que o contrato do serviço diz sobre guardar e treinar, inclusive no seu trabalho",
      },
      {
        id: "fs-agente-na-fatia-inteira--explicar-cada-linha",
        text: "Regra de entrada: você explica cada linha sem reler a conversa, porque é você quem atende às onze da noite. Trecho que não sabe explicar tem três destinos: aprender agora, trocar por algo mais simples ou sair. Peça mudança pequena para isso caber, e escreva no pull request o que foi feito com ajuda",
      },
    ],
    tools: [
      "Arquivo de instruções do repositório, com menos de uma página",
      "Um comando único que confere tudo",
      "Ramo e banco só para o agente",
      "Lista de revisão por risco, colada no modelo de pull request",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Next.js: agentes de código",
        url: "https://nextjs.org/docs/app/guides/ai-agents",
        free: true,
        lang: "en",
        note: "A partir da 16.2, a documentação da versão instalada vem dentro do pacote; aponte o agente para ela.",
      },
      {
        kind: "documentacao",
        title: "Claude Code: melhores práticas",
        url: "https://code.claude.com/docs/en/best-practices",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude Code: memória do projeto",
        url: "https://code.claude.com/docs/en/memory",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: autorização",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use dois papéis separados: quem escreve e quem procura defeito, em conversas diferentes, para o segundo não herdar as desculpas do primeiro. Ao revisor, dê o pedido e a mudança, e não a explicação do autor. A aprovação continua sendo sua. Meça por um mês quantos defeitos vieram de mudança com agente e quantos sem, e ajuste o tamanho do que você delega.",
      prompt:
        'Você vai implementar uma fatia neste repositório. Leia antes: [arquivo de instruções], [contrato], [migração mais recente].\n\nFatia: [ex.: a moradora transfere a própria reserva futura a outra pessoa do mesmo prédio]\nFora desta fatia: [ex.: transferência em lote, troca entre prédios, aviso por e-mail]\n\nPronto quando:\n- os casos abaixo passam, e você não alterou nenhum deles: [caminho do arquivo de casos]\n- `[comando de verificação]` termina com zero\n- a migração roda num banco com dados e com a versão anterior ainda de pé\n\nLimites: não toque em [pastas]; não instale pacote; não desligue regra de lint nem teste; não faça commit.\n\nEtapa 1, agora: devolva só o plano. Arquivos, ordem, a consulta que decide quem pode, o que entra na transação, como a recusa chega à tela e a lista de SUPOSIÇÕES. Pare e espere a minha resposta.\n\nEtapa 2, depois do meu "pode": implemente em passos que eu consiga ler em cinco minutos cada.\n\nEtapa 3: entregue a saída real do comando, o que você não conseguiu provar e as três linhas da mudança em que você mais desconfia de si mesmo.\nSe um caso parecer errado, diga qual e por quê, em vez de contorná-lo.',
    },
    challenge:
      "Escolha uma fatia pequena com permissão e disputa, como transferir uma reserva. Escreva o contrato, os limites e cinco casos, incluindo o do vizinho e o de duas transferências ao mesmo tempo. Deixe o agente fazer e revise pelo risco. Antes de unir, plante três defeitos, um de permissão, um fora da transação e um erro engolido, e peça a outra pessoa ou a outra conversa que os ache. Entregue o plano corrigido, o que a revisão pegou de verdade, quantos dos três foram achados e a sua explicação, gravada ou escrita, de um trecho sorteado.",
    mastery: [
      "Escreve uma fatia que o agente consegue conferir sozinho.",
      "Acha um furo de permissão numa mudança com testes verdes.",
      "Mostra o que o agente está impedido de fazer, e não só proibido.",
      "Explica qualquer linha sorteada da mudança que uniu.",
    ],
    selfCheck: [
      {
        question: "Todos os testes passam, e foi o agente que os escreveu. O que ainda falta?",
        answer:
          "Saber se eles provam algo. Troque a comparação de dono por `true` e rode de novo: se continua verde, faltava o caso do vizinho. Veja se o banco foi simulado onde a regra dependia dele. E leia os casos como lista: há recusa, há repetição, há dois ao mesmo tempo? Teste verde de um só autor é a opinião dele repetida.",
      },
      {
        question: "O agente quer instalar um pacote para formatar datas. Você aceita?",
        answer:
          "Primeiro confirme que o pacote existe, com esse nome exato, na página do projeto, e que é mantido; nome inventado acontece, e alguém pode tê-lo registrado. Depois pergunte se `Intl` já resolve. Em geral a resposta fica no segundo passo. Diga isso no arquivo de instruções, para a pergunta não voltar.",
      },
      {
        question:
          "Revisar catorze arquivos leva mais tempo do que escrever. Vale a pena usar o agente?",
        answer:
          "Com catorze arquivos, talvez não. O problema é o tamanho do pedido: divida em três fatias que você lê em dez minutos cada, com prova própria. Vale mais onde o caminho é conhecido e a conferência é barata, como uma tela a mais no mesmo padrão. Onde você não saberia julgar o resultado, faça o primeiro à mão e delegue o segundo.",
      },
    ],
  }),

  defineTopic("fs-rotina-de-poucas-maos", {
    summary:
      "Manter um produto com uma a três pessoas sem viver de plantão: decisões escritas, roteiro para as falhas prováveis, aviso honesto de horário, relato sem culpado e semana com folga.",
    why: "Você é a única pessoa que sabe publicar. Em outubro, viaja para um casamento, e no sábado a lavanderia para. A zeladora liga, você explica pelo telefone, no meio da festa, qual botão apertar, e descobre que ninguém mais tem acesso ao servidor. O problema era pequeno: disco cheio. Produto de poucas mãos raramente cai por falta de talento; cai porque tudo mora numa cabeça só. Duas páginas escritas numa tarde comum valem mais do que qualquer ferramenta naquele sábado.",
    subtopics: [
      {
        id: "fs-rotina-de-poucas-maos--decisao-em-uma-pagina",
        text: "Decisão em uma página: a situação, o que foi escolhido, o que foi descartado e por quê, o que faria rever. Escreva no dia, no repositório, com número e data, e não edite depois: se mudou de ideia, faça uma nova que substitui a anterior. O que se perde sem ela é o motivo, e sem motivo alguém desfaz",
      },
      {
        id: "fs-rotina-de-poucas-maos--pasta-do-posto",
        text: "Uma pasta de passagem do posto, testada por outra pessoa: o que o produto faz e para quem, desenho com as peças, onde cada uma mora, quem paga, como publicar, como voltar, onde está a cópia e com quem falar em cada fornecedor. Segredo não entra ali; entra em que cofre ele está e quem abre",
      },
      {
        id: "fs-rotina-de-poucas-maos--cinco-roteiros",
        text: "Escreva o roteiro das cinco falhas prováveis: disco cheio, publicação ruim, fornecedor de e-mail fora, certificado ou domínio vencido, banco sem conexões. Cada um cabe em meia página: como reconhecer, o primeiro comando que não piora nada, como confirmar que passou e quando chamar alguém",
      },
      {
        id: "fs-rotina-de-poucas-maos--plantao-honesto",
        text: "Plantão honesto: com uma pessoa, ninguém está de plantão 24 horas, e dizer isso é melhor que fingir. Combine: “respondo das 8h às 20h; fora disso, use a folha na parede”. O modo de papel faz parte do produto. Com três, revezem por semana, com troca combinada e folga depois de uma noite ruim",
      },
      {
        id: "fs-rotina-de-poucas-maos--relato-sem-culpado",
        text: "Depois da falha, um relato: linha do tempo, quem foi atingido, o que ajudou, o que confundiu e no máximo três mudanças com dono e data. Escreva “o comando aceitou rodar sem condição”, e não “fulano esqueceu a condição”. Defina antes o que merece relato, como dado perdido ou mais de uma hora parado, e peça a alguém que leia",
      },
      {
        id: "fs-rotina-de-poucas-maos--semana-com-folga",
        text: "Reserve um dia fixo da semana para o que mantém o produto de pé: atualizar, ler erros, ensaiar a cópia a cada mês, apagar uma chave vencida. Se a novidade ocupa os cinco dias, a manutenção acontece de madrugada, por urgência. Quando faltar tempo, corte da novidade, e avise quem espera",
      },
      {
        id: "fs-rotina-de-poucas-maos--prazo-com-margem",
        text: "Prazo com margem é uma faixa e uma condição: “entre quarta e sexta; se o fornecedor demorar, aviso na terça”. Some o que sempre aparece, que é revisar, publicar e responder dúvida. Atraso se conta no dia em que você desconfia dele, com a nova data e o que sai do pacote",
      },
      {
        id: "fs-rotina-de-poucas-maos--dois-com-acesso",
        text: "Conte em quantas cabeças cada coisa mora: publicar, restaurar, pagar o domínio, abrir o cofre. Onde a resposta é uma, resolva neste mês. Dê à segunda pessoa acesso próprio, e não o seu, e peça que ela publique uma mudança boba sozinha, enquanto você só olha",
      },
    ],
    tools: [
      "Pasta `docs` com decisões, posto e roteiros",
      "Calendário com vencimentos: domínio, certificado, versões",
      "Folha de papel na parede da lavanderia",
      "Cofre de senhas compartilhado, com duas pessoas",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE: a cultura do relato sem culpados",
        url: "https://sre.google/sre-book/postmortem-culture/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: estar de plantão",
        url: "https://sre.google/sre-book/being-on-call/",
        free: true,
        lang: "en",
        note: "Escrito para equipes grandes; aproveite a preocupação com o tamanho do turno e com a noite de sono.",
      },
      {
        kind: "documentacao",
        title: "Registro de decisão de arquitetura",
        url: "https://adr.github.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Diátaxis: quatro tipos de documentação",
        url: "https://diataxis.fr/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Deixe o assistente ser a pessoa nova que recebeu só a pasta e um sábado ruim. As perguntas que ele faz mostram os buracos, melhor do que uma leitura sua, que já sabe a resposta. No relato de uma falha, use-o para achar frases que apontam culpado. A linha do tempo, monte você com o registro: ele preenche horários que não existiram.",
      prompt:
        'É sábado, 9h40. Você é [Rui], entrou no projeto há duas semanas e eu estou num avião. Você tem só a pasta abaixo e acesso ao servidor.\n\nPasta do posto e roteiros:\n[cole os textos, sem segredos]\n\nO que chegou para você: [ex.: "a página abre mas nenhuma reserva é salva", mensagem da zeladora]\n\nAja passo a passo. Em cada passo, diga:\n- a frase da pasta em que se apoiou, citada;\n- o que vai fazer;\n- o que espera ver.\n\nEu respondo com o que apareceu na tela. Quando a pasta não disser o que fazer, escreva BURACO e a pergunta, e escolha a ação que menos estraga. Se um passo do roteiro for perigoso no contexto, recuse e explique.\n\nEncerre quando a lavanderia voltar ou depois de doze passos.\n\nEntão produza:\n1. a lista de buracos, em ordem de quanto tempo custaram;\n2. o texto que eu deveria acrescentar em cada um, em até três linhas;\n3. um rascunho do relato, com impacto, linha do tempo só com o que eu informei, o que ajudou, o que confundiu e até três mudanças. Nenhuma frase pode ter uma pessoa como causa.',
    },
    challenge:
      "Escreva a pasta do posto e os cinco roteiros do seu produto. Depois passe o posto de verdade: outra pessoa, com acesso próprio, publica uma mudança pequena e resolve uma falha que você provocou, enquanto você fica calado e anota onde ela travou. Escreva o relato do episódio com no máximo três mudanças e faça uma delas. Entregue a pasta corrigida, o tempo que a pessoa levou, a tabela de quantas cabeças sabem cada coisa, antes e depois, e o texto que o prédio lê sobre o horário de atendimento.",
    mastery: [
      "Fica um fim de semana sem telefone, e outra pessoa consegue publicar e voltar.",
      "Mostra o motivo de uma decisão tomada há seis meses.",
      "Escreve o relato de uma falha sem pôr uma pessoa como causa.",
      "Avisa um atraso antes da data, com nova faixa.",
    ],
    selfCheck: [
      {
        question: "Escrever tudo isso não é burocracia para um produto de duas pessoas?",
        answer:
          "Seria, se fosse tudo. São uma página por decisão que custou discussão, uma pasta de duas ou três páginas e cinco meias páginas. O critério é o sábado: o que alguém precisaria ler para resolver sem você? O que não passa por essa pergunta fica de fora, e documento que ninguém usou em um ano pode sair.",
      },
      {
        question: "O relato diz “erro humano: rodou o comando no banco errado”. O que falta?",
        answer:
          "O começo da investigação. Por que o banco errado parecia o certo? Os dois terminais tinham a mesma cor, a credencial do ar estava na máquina, o comando não pedia confirmação. Cada resposta vira uma mudança que funciona também com a próxima pessoa. “Prestar mais atenção” não é mudança, porque ninguém consegue conferir se foi feita.",
      },
      {
        question: "O síndico quer atendimento a qualquer hora, e você está só. O que responder?",
        answer:
          "Com a verdade e uma alternativa. Uma pessoa não cobre noite e fim de semana sem falhar em um dos dois. Mostre o que funciona sem você: a folha de papel, o aviso na tela, o robô que reinicia o serviço. Diga em que horário responde e quanto custaria ter uma segunda pessoa. Prometer e não atender estraga mais do que o horário curto.",
      },
    ],
  }),

  defineTopic("fs-produto-no-portfolio", {
    summary:
      "Mostrar um produto no ar que alguém entende em cinco minutos: conta de demonstração, a parte difícil contada em uma página, desenho simples, número com condição e o que é seu.",
    why: "Seu perfil tem oito repositórios: um clone de rede social, dois cursos, três começos. Uma pessoa que contrata abre o primeiro, vê a tela de entrada pedindo cadastro e fecha a aba. O produto da lavanderia, que você mantém para gente de verdade, está no meio da lista, com o texto padrão do gerador. Quem olha tem poucos minutos e não vai adivinhar que há uma disputa por horário resolvida no banco. Mostrar bem é parte do trabalho, e começa por escolher um só.",
    subtopics: [
      {
        id: "fs-produto-no-portfolio--um-so-inteiro",
        text: "Escolha um produto e termine: no ar, com domínio, com alguém usando, ainda que seja a sua família. Um inteiro mostra o que oito começos escondem: publicação, erro tratado, dado que não se perde. Deixe os outros sem destaque e escreva na primeira linha o que ele faz e para quem",
      },
      {
        id: "fs-produto-no-portfolio--entrar-sem-cadastro",
        text: "Entrar em um toque: botões “ver como moradora” e “ver como zelador”, num prédio de demonstração, sem cadastro. A tela já traz uma semana cheia, com conflito, fila e cancelamento para mexer. Avise que é demonstração e que tudo volta ao começo, e quando",
      },
      {
        id: "fs-produto-no-portfolio--demo-que-se-refaz",
        text: "A demonstração se refaz sozinha: uma tarefa de madrugada apaga e recria só aquele prédio, na mesma transação, com datas relativas a hoje, para a agenda não envelhecer. Nela, e-mail e pagamento não saem de verdade, texto livre é curto e os limites são mais baixos, porque qualquer visitante pode escrever ali",
      },
      {
        id: "fs-produto-no-portfolio--a-parte-dificil",
        text: "Conte a parte difícil em uma página: a situação (“dois vizinhos tocam em reservar no mesmo segundo”), o que você tentou primeiro, por que não bastou, o que ficou e como provou. Uma decisão com o que foi descartado diz mais sobre você do que uma lista de tecnologias com ícones",
      },
      {
        id: "fs-produto-no-portfolio--tres-caixas",
        text: "Desenhe três caixas: navegador, aplicação (página e trabalhador) e banco, com setas que dizem o que passa por elas, mais as pessoas e os serviços de fora. É o nível de contêineres do modelo C4, e cabe numa tela. Se o leitor precisa de legenda para entender a cor, tire a cor",
      },
      {
        id: "fs-produto-no-portfolio--numero-com-condicao",
        text: "Número com condição ou nenhum: “o painel foi de 3,9 para 1,2 segundo no tablet da portaria, valor do meio de dez medidas, com um ano de reservas” convence; “muito mais rápido” não. Diga também quantas pessoas usam de verdade, mesmo que sejam doze. Doze contadas com honestidade valem mais que um número inventado",
      },
      {
        id: "fs-produto-no-portfolio--o-que-quebrou",
        text: "Conte o que quebrou e o que mudou por causa disso, em um parágrafo, sem expor morador nem falha ainda aberta. E diga o que é seu: o que veio de curso, de modelo pronto, de colega ou de IA, e o que você decidiu e consegue explicar. A pergunta virá, e é melhor que a resposta já esteja escrita",
      },
      {
        id: "fs-produto-no-portfolio--barato-de-pe",
        text: "Mantenha no ar gastando pouco, com limite escrito: um servidor pequeno ou plano gratuito, teto de gasto, uma checagem de fora e um lembrete por mês para entrar e conferir. Se for desligar, deixe um vídeo curto e as telas no texto, e diga a data. Endereço morto no currículo pesa mais do que a falta dele",
      },
    ],
    tools: [
      "Prédio de demonstração, recriado por tarefa agendada",
      "README com cinco partes: o quê, entrar, desenho, a parte difícil, como rodar",
      "Vídeo de um minuto, para quando o endereço cair",
      "Alguém de fora, com cinco minutos e um relógio",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "C4: desenho de sistema em quatro níveis",
        url: "https://c4model.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Diátaxis: quatro tipos de documentação",
        url: "https://diataxis.fr/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: procurar trabalho na área",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Soft_skills/Finding_a_job",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub: conceitos básicos do Git",
        url: "https://docs.github.com/pt/get-started/git-basics",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente perguntas sobre o seu texto, e não o texto. O portfólio escrito por ele fica com a mesma voz de todos os outros e com números que você não mediu. Depois dê o endereço a uma pessoa e fique calado por cinco minutos: o que ela não achou sozinha vale mais do que qualquer revisão de estilo.",
      prompt:
        "Você avalia candidaturas e tem cinco minutos por projeto. É cético, educado e já viu muito projeto de curso.\n\nMeu README: [cole]\nO que se vê ao entrar na demonstração: [descreva a primeira tela e os dois botões]\nTrecho de que mais me orgulho, com o caminho do arquivo: [cole até 40 linhas]\n\nLeia na ordem em que uma pessoa leria e narre os cinco minutos: no que clicou, o que entendeu, em que momento quase saiu.\n\nDepois me faça sete perguntas, uma por vez, esperando a resposta:\n- duas sobre a parte difícil;\n- uma sobre uma opção que descartei;\n- uma sobre um número que citei e a condição dele;\n- uma sobre o que quebrou;\n- uma sobre o que não fui eu que fiz;\n- uma sobre o que eu faria com dez vezes mais uso.\n\nA cada resposta, diga se um colega que mantém sistemas acreditaria, e qual detalhe concreto faltou.\nNo fim, aponte frases do README que qualquer projeto poderia ter e que eu deveria apagar.\n\nNão reescreva o meu texto, não invente métrica e não avalie minhas chances de contratação.",
    },
    challenge:
      "Prepare o seu produto para ser visto por alguém com cinco minutos. Crie o prédio de demonstração, com dois papéis e recriação diária, e prove que ela não toca em outro prédio nem envia e-mail. Escreva o README nas cinco partes, com o desenho de três caixas e um número com condição. Dê o endereço a três pessoas, uma delas da área, e cronometre até cada uma explicar o que o produto faz. Entregue os três tempos, o que cada uma não achou, o texto antes e depois e a lista do que veio pronto ou de IA.",
    mastery: [
      "Faz um estranho entender o produto em cinco minutos, sem ajuda.",
      "Recria a demonstração sem tocar nos dados de quem usa.",
      "Conta a parte difícil com a opção descartada e a prova.",
      "Separa com clareza o que é seu do que veio pronto.",
    ],
    selfCheck: [
      {
        question:
          "O produto é usado por um cliente, e você não pode mostrar o código. O que fazer?",
        answer:
          "Peça autorização por escrito para o que quiser mostrar, e respeite a resposta. Sem ela, faça uma versão pequena sua, com outro assunto e dados inventados, que resolva a mesma dificuldade. Conte a decisão em termos gerais, sem nome, tela nem número do cliente. Cuidado com o que é dos outros também é algo que quem contrata observa.",
      },
      {
        question: "Doze pessoas usam. Não é melhor omitir?",
        answer:
          "Não. Doze pessoas de verdade significam que você publicou com gente dentro, recebeu reclamação e consertou. Escreva o número e o que aprendeu com elas. O que afasta é o número sem contexto ou inflado, porque a pergunta seguinte derruba. Se ninguém usa, diga que é um estudo e mostre a prova que você fez com pedidos simultâneos.",
      },
      {
        question: "Boa parte do código foi escrita com um agente. Como contar isso?",
        answer:
          "Com simplicidade: o que você decidiu, o que delegou, como conferiu e um defeito que achou na revisão. Isso mostra critério. Depois, esteja pronto para explicar qualquer trecho, porque vão escolher um. Se houver parte que você não explica, estude-a ou tire-a antes de publicar o endereço.",
      },
    ],
  }),

  defineTopic("fs-entrevista-full-stack", {
    summary:
      "Atravessar uma funcionalidade inteira diante de outra pessoa: perguntar antes, desenhar do botão à tabela, trazer falha e permissão sem ser provocado e dizer onde você é forte e onde é raso.",
    why: "“Desenhe a reserva de uma sala de reunião.” Você começa pelo que domina, a tela, e aos trinta minutos ainda está escolhendo o componente de calendário. Ninguém falou de duas pessoas ao mesmo tempo. Ou acontece o contrário: um desenho cheio de filas e réplicas para um escritório de quarenta pessoas. A vaga pede alguém que atravesse as camadas, e a conversa mede isso: se você enxerga o caminho todo, escolhe o que importa e avisa o que não sabe. É uma habilidade que se treina em voz alta.",
    subtopics: [
      {
        id: "fs-entrevista-full-stack--perguntar-antes",
        text: "Cinco minutos de perguntas valem o resto da conversa: quem usa e quantos, o que não pode dar errado, o que já existe, o que fica de fora hoje. Repita o combinado em duas frases e escreva no canto. Se a pessoa responder “você decide”, decida em voz alta e siga",
      },
      {
        id: "fs-entrevista-full-stack--quarenta-minutos",
        text: "Divida os quarenta minutos: cinco para perguntas, dez para o caminho principal do botão à tabela, dez para o que dá errado, dez para aprofundar uma parte e cinco para o que você mudaria. Olhe o relógio e avise ao mudar de parte. Ficar meia hora numa camada esconde que você conhece as outras",
      },
      {
        id: "fs-entrevista-full-stack--botao-a-tabela",
        text: "Percorra um clique só, dizendo o que passa de mão em mão: o que o formulário envia, o que o servidor confere, quem é a pessoa, a consulta, a restrição no banco, a resposta e o que a tela mostra em cada caso. Escreva duas ou três colunas e uma linha de SQL; é concreto e convida perguntas boas",
      },
      {
        id: "fs-entrevista-full-stack--falha-sem-esperar",
        text: "Traga a falha antes que perguntem: dois ao mesmo tempo (restrição no banco), clique repetido (chave de intenção), vizinho trocando o id (pergunta de dono na consulta), rede que cai depois de gravar. Diga também o que você deixaria sem resolver neste tamanho, e por quê; isso mostra medida",
      },
      {
        id: "fs-entrevista-full-stack--codigo-ao-vivo",
        text: "No exercício ao vivo, leia o enunciado inteiro, diga o plano e comece por um caso de teste pequeno que falha. Fale o que está pensando quando trava, rode cedo e deixe algo funcionando antes de embelezar. Pergunte se pode consultar documentação e se pode usar IA; as regras mudam de empresa para empresa",
      },
      {
        id: "fs-entrevista-full-stack--defeito-entre-camadas",
        text: "Defeito que atravessa camadas é um bom treino para este papel: “a pessoa salva, vê sucesso, recarrega e sumiu”. Não chute: divida o caminho em quatro pontos (tela, resposta, banco, releitura), diga o que olharia em cada um e qual resposta corta o problema ao meio. Só então proponha o conserto",
      },
      {
        id: "fs-entrevista-full-stack--forte-e-raso",
        text: "Diga onde é forte e onde é raso, com exemplo: “modelo dados e transação com segurança; em animação eu preciso de ajuda; fila eu usei num produto pequeno”. Quando não souber, diga o que faria para descobrir em uma hora. Pessoa que atravessa tudo sem nenhum lado raso soa como quem não olhou direito",
      },
      {
        id: "fs-entrevista-full-stack--perguntar-da-vaga",
        text: "Pergunte para saber se a vaga é uma pessoa ou três: quem desenha a tela, quem cuida do servidor e do plantão, quantos produtos por pessoa, como foi a última publicação que deu errado, o que se espera nos primeiros três meses. Resposta vaga também é resposta. Anote na hora, porque depois todas as conversas se parecem",
      },
    ],
    tools: [
      "Folha em branco, relógio e um colega",
      "Lista de dez funcionalidades do dia a dia para desenhar",
      "O seu próprio produto, como fonte de exemplos",
      "Gravação da própria voz, com autorização de quem participa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: procurar trabalho e se preparar",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Soft_skills/Finding_a_job",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "C4: desenho de sistema em quatro níveis",
        url: "https://c4model.com/",
        free: true,
        lang: "en",
        note: "Os dois primeiros níveis bastam para um quadro de quarenta minutos.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: sumário do livro aberto",
        url: "https://sre.google/sre-book/table-of-contents/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: restrições",
        url: "https://www.postgresql.org/docs/current/ddl-constraints.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Treine falando, com o assistente no papel de quem entrevista e uma regra: ele só pergunta, e a avaliação vem no fim. Peça enunciados do cotidiano, e não os que circulam em listas. Durante uma entrevista de verdade, siga a regra combinada com a empresa: usar ajuda escondida é enganar quem vai trabalhar com você, e o trabalho cobra depois.",
      prompt:
        'Conduza uma simulação de entrevista de quarenta minutos para uma vaga que vai da tela ao banco. Você trabalha num time de cinco pessoas e quer saber como eu penso, sem pegadinha.\n\nMeu nível: [ex.: dois anos, um produto pequeno no ar]\nOnde sou mais forte: [ex.: banco] | Onde sou raso: [ex.: acessibilidade]\nFormato de hoje: [desenhar uma funcionalidade | achar um defeito entre camadas | exercício com teste]\n\nEscolha um assunto comum que não seja lavanderia, loja nem rede social, e dê o enunciado em duas frases, com uma lacuna de propósito.\n\nDurante a conversa:\n- uma pergunta por vez, curta;\n- se eu ficar mais de dez minutos numa camada só, olhe o relógio em voz alta;\n- na metade, mude uma condição ("agora são dois prédios", "a rede cai");\n- não ensine, não complete minhas frases e não elogie.\n\nQuando eu disser TEMPO, saia do papel e mostre a linha do tempo da conversa: minuto aproximado, camada, o que eu trouxe sozinho e o que só veio depois de pergunta. Aponte duas coisas para treinar, com um exercício de quinze minutos para cada, e cite a minha frase mais vaga.\n\nNão dê nota nem fale de chance de contratação.',
    },
    challenge:
      "Faça três simulações em semanas diferentes, com pelo menos uma pessoa de verdade: desenhar uma funcionalidade, achar um defeito que atravessa camadas e um exercício com teste. Grave a voz com autorização e ouça uma vez, marcando em que minuto você tocou em permissão, em disputa e em falha de rede, e se foi por conta própria. Entregue os três desenhos, a marcação de tempo, o que melhorou da primeira para a terceira, a sua resposta escrita sobre onde é forte e onde é raso e oito perguntas para fazer à empresa.",
    mastery: [
      "Leva um clique da tela à tabela e de volta em dez minutos, com o que é conferido em cada ponto.",
      "Traz disputa, permissão e falha sem ser provocado.",
      "Diz “não sei” e descreve como descobriria.",
      "Faz perguntas que revelam o tamanho real da vaga.",
    ],
    selfCheck: [
      {
        question:
          "Você percebe, aos vinte e cinco minutos, que o desenho não trata duas pessoas ao mesmo tempo. Esconde ou conta?",
        answer:
          "Conta. “Notei um furo: se duas confirmarem juntas, as duas passam. Eu poria uma restrição de intervalo no banco e trataria a recusa na tela.” Achar o próprio erro e consertar com calma é o que se faz toda semana no trabalho. Esconder deixa a outra pessoa com a dúvida de se você viu.",
      },
      {
        question: "O enunciado cita milhões de acessos. Você começa por filas e réplicas?",
        answer:
          "Comece perguntando o que são esses milhões: por dia ou por segundo, leitura ou gravação, todos na mesma coisa? Faça a conta em voz alta. Depois desenhe o caminho simples e aponte onde ele quebra primeiro. A peça nova entra naquele ponto, com o custo dela. Desenho grande sem conta parece decorado.",
      },
      {
        question:
          "A empresa diz que a pessoa “cuida de tudo um pouco”. Como descobrir o que isso significa?",
        answer:
          "Peça a semana passada de quem ocupa um papel parecido: o que publicou, quem desenhou, quem atendeu no fim de semana. Pergunte quantas pessoas dividem o plantão e o que acontece nas férias. Tudo um pouco pode ser um time pequeno que se ajuda, ou três vagas numa só. Os exemplos mostram a diferença; o anúncio, não.",
      },
    ],
  }),
];
