import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AN_FASE_12: Topic[] = [
  defineTopic("an-lei-na-analise", {
    summary:
      "Cuidar da cópia que quem analisa tem na mão: para que ela serve, quais colunas precisa, quem pode vê-la, quando é apagada e como um pedido da pessoa chega até ela. Orientação de estudo, não consultoria jurídica.",
    why: "A planilha exportada com nome, CPF e telefone de todos os sócios fica na pasta de downloads, é enviada por mensagem “só para conferir” e sobrevive à pergunta que a motivou. A Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018, consultada em 28/12/2026) vale para essa cópia também. Este tópico não substitui a orientação de quem responde pelos dados na organização.",
    subtopics: [
      {
        id: "an-lei-na-analise--pessoal-sensivel-anonimizado",
        text: "Pessoal é a informação sobre pessoa identificada ou identificável; sensível inclui origem racial ou étnica, religião, opinião política, filiação sindical, saúde, vida sexual, genética e biometria (art. 5º). Anonimizado é o que não permite identificar com meios razoáveis; tirar o nome, sozinho, não basta (art. 12)",
      },
      {
        id: "an-lei-na-analise--finalidade-antes",
        text: "Escreva a finalidade antes de exportar: a pergunta que a cópia responde. Usar o mesmo arquivo depois para outra coisa incompatível com a informada ao sócio esbarra no princípio da finalidade (art. 6º, I)",
      },
      {
        id: "an-lei-na-analise--o-minimo-de-colunas",
        text: "Exporte só o que a conta usa (art. 6º, III): código, casa, datas. CPF, telefone, endereço e observação livre ficam fora; se precisar juntar tabelas, use um código interno e guarde a chave com quem já tem o cadastro",
      },
      {
        id: "an-lei-na-analise--de-onde-vem-a-permissao",
        text: "O tratamento precisa de uma das hipóteses do art. 7º (consentimento, execução de contrato, obrigação legal, legítimo interesse, entre outras), e dado sensível segue o art. 11. Quem escolhe e documenta é o controlador (a organização que decide sobre o uso), com o encarregado, a pessoa de contato sobre dados, se houver; quem analisa pergunta antes de usar",
      },
      {
        id: "an-lei-na-analise--quem-fica-de-fora",
        text: "A lei não se aplica ao tratamento feito por uma pessoa só para fins particulares e sem fim econômico (art. 4º, I). A planilha de sócios de uma associação não é isso",
      },
      {
        id: "an-lei-na-analise--estudo-por-orgao-de-pesquisa",
        text: "A hipótese de estudos vale para órgão de pesquisa: entidade pública ou sem fins lucrativos com pesquisa na missão (art. 5º, XVIII). Uma análise interna de um negócio ou associação não vira “pesquisa” só porque alguém a chamou assim",
      },
      {
        id: "an-lei-na-analise--prazo-e-a-copia",
        text: "Terminada a finalidade, o dado é eliminado, salvo as exceções do art. 16. Ponha data na cópia e apague também o anexo no e-mail, a pasta de downloads, a lixeira e a versão na nuvem que o editor guarda",
      },
      {
        id: "an-lei-na-analise--pedido-da-pessoa",
        text: "O sócio pode pedir confirmação, acesso e correção, e a eliminação do que foi tratado com consentimento dele ou é desnecessário, excessivo ou irregular (art. 18). A declaração completa de acesso sai em até 15 dias contados do pedido (art. 19, II), ou o dobro para agente de pequeno porte sem tratamento de alto risco (Resolução CD/ANPD 2/2022); correção e eliminação não têm esse prazo. Uma lista das cópias é o que permite alcançá-las",
      },
      {
        id: "an-lei-na-analise--dado-de-crianca",
        text: "O art. 14 pede o melhor interesse da criança e do adolescente. O § 1º fala em consentimento de um dos pais ou responsável para dado de criança, e a ANPD entende que as outras hipóteses dos arts. 7º e 11 também servem, desde que o melhor interesse prevaleça no caso concreto (Enunciado 1/2023). Quem analisa não escolhe sozinho: não inclua menores sem falar com quem responde pelos dados",
      },
    ],
    tools: ["Planilha com uma aba de inventário das cópias", "Texto da lei no portal da Câmara"],
    resources: [
      {
        kind: "norma",
        title: "LGPD (Lei 13.709/2018), texto atualizado na Câmara",
        url: "https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html",
        free: true,
        lang: "pt-BR",
        note: "Consultada em 28/12/2026. A autoridade nacional é a ANPD, transformada em Agência pela Lei 15.352/2026.",
      },
      {
        kind: "documentacao",
        title: "ANPD: guias e materiais educativos",
        url: "https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes",
        free: true,
        lang: "pt-BR",
        note: "Há guia sobre legítimo interesse e sobre uso para estudos e pesquisas.",
      },
      {
        kind: "documentacao",
        title: "ANPD: perguntas frequentes",
        url: "https://www.gov.br/anpd/pt-br/acesso-a-informacao/perguntas-frequentes",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "norma",
        title: "Resolução CD/ANPD 2/2022: agentes de pequeno porte",
        url: "https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-2-de-27-de-janeiro-de-2022",
        free: true,
        lang: "pt-BR",
        note: "Consultada em 28/12/2026: arts. 2º, 3º, 11 e 14; alterada pela Resolução 15/2024.",
      },
      {
        kind: "norma",
        title: "Enunciado CD/ANPD 1/2023: dados de crianças e adolescentes",
        url: "https://www.in.gov.br/web/dou/-/enunciado-cd/anpd-n-1-de-22-de-maio-de-2023-485306934",
        free: true,
        lang: "pt-BR",
        note: "Consultado em 28/12/2026. Publicado no Diário Oficial em 24/05/2023.",
      },
    ],
    ai: {
      strategy:
        "Cole só os nomes das colunas e a pergunta, nunca linhas reais. Peça que o assistente diga o que sobra e confira cada artigo citado no texto da Câmara, porque número de artigo é fácil de inventar.",
      prompt:
        "Vou exportar uma planilha para responder: [pergunta]. Colunas disponíveis: [lista de nomes, sem nenhum dado].\n\nPara cada coluna, diga se a pergunta precisa dela, se pode ser trocada por algo menos identificador (faixa, código, mês no lugar da data) e se parece dado sensível pela LGPD. Depois liste as perguntas que eu devo levar a quem responde pelos dados. Não dê parecer jurídico; quando citar artigo, avise que preciso conferir no texto oficial. Se a pergunta puder ser respondida só com totais, diga.",
    },
    challenge:
      "Com uma base inventada de sócios, faça o inventário das cópias de um mês de trabalho: onde está cada uma, com quais colunas, para qual pergunta, quem tem acesso e quando é apagada. Refaça uma delas com o mínimo de colunas e verifique que a conta dá o mesmo resultado. Ensaie um pedido de eliminação de um sócio e marque todas as cópias que ele alcança.",
    mastery: [
      "Diferencia dado pessoal, sensível e anonimizado num exemplo novo.",
      "Exporta só as colunas que a pergunta usa e apaga na data combinada.",
      "Localiza todas as cópias atingidas por um pedido da pessoa.",
      "Sabe quando parar e perguntar a quem responde pelos dados.",
    ],
    selfCheck: [
      {
        question:
          "A planilha teve os nomes apagados, mas mantém casa, rua e data de nascimento. Está anonimizada?",
        answer:
          "Provavelmente não. A combinação de rua e data de nascimento costuma apontar para uma pessoa num bairro pequeno, e identificável também é dado pessoal. Seria preciso generalizar (faixa de idade, sem rua) e avaliar o que ainda permite reconhecer alguém.",
      },
      {
        question: "Um colega pede a planilha inteira “caso precise”. O que responde?",
        answer:
          "Pergunto para quê. Sem finalidade definida, envio um resumo por casa ou o que a pergunta dele usar. Se for preciso o detalhe, sai com as colunas necessárias, por um acesso controlado em vez de anexo, e com data para apagar.",
      },
    ],
  }),

  defineTopic("an-grupo-pequeno", {
    summary:
      "Publicar totais por casa, faixa ou período sem que uma pessoa possa ser reconhecida, inclusive pela diferença entre duas tabelas.",
    why: "“Na casa Ilha, o sócio com mais de 70 anos que levou multa em março” é uma só pessoa, mesmo sem nome. O resumo parece seguro porque é soma, e entrega quem deve. A lei não fixa um número mínimo por grupo; o 5 usado aqui é escolha da casa e precisa ser decidido e escrito por quem publica.",
    subtopics: [
      {
        id: "an-grupo-pequeno--um-caso-e-a-pessoa",
        text: "Célula com um ou dois casos revela quem foi: os vizinhos sabem quem são os três sócios da rua. Contagem pequena de algo delicado (multa, recusa por dívida) é o pior caso",
      },
      {
        id: "an-grupo-pequeno--esconder-o-pequeno",
        text: "Não mostre o número abaixo do corte: escreva `menos de 5` ou um símbolo explicado na legenda (a orientação britânica para planilhas de estatística usa `[c]`, de confidencial). Deixar em branco confunde com zero. Se esconder mais de uma célula sob o mesmo total, use `[c]` em todas: dois `menos de 5` que somam 8 só podem ser 4 e 4",
      },
      {
        id: "an-grupo-pequeno--diferenca-com-o-total",
        text: "Se só uma célula da linha foi escondida, o total a devolve: total 43, visível 40, escondido 3. Esconder uma segunda célula (supressão complementar) só resolve se o total de cada coluna também não devolver nada, e numa tabela com total nas duas direções isso falha fácil",
      },
      {
        id: "an-grupo-pequeno--tabela-atacada",
        text: "Ataque numa tabela inventada de sócios com multa, nas faixas até 29, 30 a 59 e 60 ou mais: Centro 12, 9 e 3 (total 24); Barra 15, 11 e 8 (34); Ilha 10, 2 e 9 (21); totais das colunas 37, 22 e 20. Escondendo só o 3 e o 2, o total da linha devolve: 24 − 21 = 3 e 21 − 19 = 2. Escondendo também o 9 do Centro e o 10 da Ilha, cada um é o único escondido numa coluna: 37 − 27 = 10 e 20 − 17 = 3, e o resto sai pelas linhas",
      },
      {
        id: "an-grupo-pequeno--tres-colunas-comuns",
        text: "Casa, faixa de idade e mês são inofensivos sozinhos e podem sobrar uma pessoa quando cruzados. Conte o tamanho de cada combinação antes de publicar qualquer corte",
      },
      {
        id: "an-grupo-pequeno--juntar-faixas",
        text: "Juntar faixas (60 ou mais no lugar de 70 ou mais), casas ou meses aumenta o grupo e costuma informar mais que uma tabela cheia de células escondidas",
      },
      {
        id: "an-grupo-pequeno--junta-e-ataque",
        text: "A saída na mesma tabela: só até 29 e 30 ou mais. Centro 12 e 12, Barra 15 e 19, Ilha 10 e 11; não há célula abaixo de 5 nem escondida para descobrir. Isso protege uma publicação. Se a tabela de faixas finas já saiu, ou sair depois, com o 9 do Centro visível, 12 − 9 = 3 devolve o grupo de 60 ou mais",
      },
      {
        id: "an-grupo-pequeno--arredondar",
        text: "Arredondar para múltiplos de 5 ou publicar taxa sem contagem dificulta a subtração, mas não resolve sozinho: 100% de um grupo de 3 ainda diz que os três estão lá",
      },
      {
        id: "an-grupo-pequeno--duas-publicacoes",
        text: "Antes de soltar uma tabela, confira contra o que já saiu. A versão fina e a junta se subtraem. A mesma tabela acumulada em dois meses seguidos também: se os de 30 ou mais da Ilha eram 11 em março e são 12 em abril, a diferença é uma pessoa. Publique um corte só e guarde o que já foi publicado",
      },
      {
        id: "an-grupo-pequeno--decidir-e-escrever",
        text: "Escreva a regra (corte, o que é escondido, o que é somado, quem aprova exceção) e aplique no código ou na fórmula, não a olho. Anonimização não é garantida: reavalie quando entrar outra fonte que se cruze",
      },
    ],
    tools: ["SQL do próprio site, para contar combinações", "Planilha, para a tabela publicada"],
    resources: [
      {
        kind: "norma",
        title: "LGPD: texto atualizado na Câmara",
        url: "https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html",
        free: true,
        lang: "pt-BR",
        note: "Consultada em 28/12/2026: arts. 5º e 12. A lei não diz quantas pessoas um grupo precisa ter.",
      },
      {
        kind: "documentacao",
        title: "Analysis Function: publicar estatísticas em planilhas",
        url: "https://analysisfunction.civilservice.gov.uk/policy-store/releasing-statistics-in-spreadsheets/",
        free: true,
        lang: "en",
        note: "Marcas padronizadas para célula confidencial, indisponível e não aplicável.",
      },
      {
        kind: "documentacao",
        title: "Governo Digital: dados abertos",
        url: "https://www.gov.br/governodigital/pt-br/dados-abertos",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Faça o ataque você mesmo primeiro. Depois cole a tabela de números inventados e peça ao assistente mais formas de descobrir a célula escondida, para testar a regra.",
      prompt:
        "Esta é uma tabela inventada que pretendo publicar, com a regra de esconder contagens abaixo de 5:\n[cole a tabela]\nJá publiquei antes: [descreva outra tabela, se houver].\n\nTente descobrir cada célula escondida por subtração, por totais de linha e coluna, por porcentagens e comparando com a publicação anterior. Mostre a conta de cada descoberta. Depois proponha a menor mudança que impede todas e diga o que a tabela deixa de informar. Não afirme que ficou anônima.",
    },
    challenge:
      "Monte uma tabela inventada de multas por casa e faixa de idade com pelo menos três células pequenas. Esconda só as pequenas e descubra cada uma pela diferença. Corrija juntando faixas ou casas até não sobrar célula abaixo do corte, ataque de novo (inclusive contra a primeira versão, como se ela já tivesse saído) e peça a outra pessoa que tente. Entregue a tabela publicada, a regra escrita e o ataque.",
    mastery: [
      "Encontra por subtração uma célula escondida numa tabela alheia.",
      "Junta faixas até não sobrar célula pequena e confere que a subtração, por linha e por coluna, não devolve nada.",
      "Compara a publicação nova com as anteriores.",
      "Diz que o corte é escolha da casa e onde ele está escrito.",
    ],
    selfCheck: [
      {
        question:
          "Numa casa: 8 sócios jovens, 2 idosos, total 10. A célula dos idosos foi trocada por “menos de 5”. Está protegido?",
        answer:
          "Não: 10 menos 8 dá 2. Junte as faixas e publique só o total, 10. Esconder o total só serve se ele não aparecer em nenhum outro lugar, nesta publicação ou numa anterior.",
      },
      {
        question: "Com corte de 5, uma taxa de 100% em um grupo de 6 pode ser publicada?",
        answer:
          "Passa na contagem e ainda assim revela algo de cada um: todos os seis atrasaram. Se o fato é delicado, o corte por tamanho não basta; junte grupos ou publique faixas, e escreva o porquê.",
      },
    ],
  }),

  defineTopic("an-numero-que-prejudica", {
    summary:
      "Perguntar, antes de publicar ou automatizar um número, quem aparece mal, quem paga por ele, quem ficou fora da conta e como a pessoa pode contestar.",
    why: "A multa automática por dia de atraso parece igual para todos e pesa mais em quem mora longe e depende de carona. Um ranking de casas premia a que aceita menos sócios difíceis. O número está certo e o efeito não é justo, e quem analisa é quem tem os dados para ver isso antes.",
    subtopics: [
      {
        id: "an-numero-que-prejudica--quem-aparece-mal",
        text: "Para cada lista ou ranking, escreva quem fica no fim e o que acontece com essa pessoa ou casa: conversa, corte de verba, vergonha. Se a consequência é grave, o número precisa de mais conferência e de contexto junto",
      },
      {
        id: "an-numero-que-prejudica--facil-no-lugar-do-importante",
        text: "Mede-se o que o registro tem (multas pagas) no lugar do que importa (ferramentas que voltaram em bom estado). Quem é medido passa a cuidar do número fácil; diga o que ele não mostra",
      },
      {
        id: "an-numero-que-prejudica--regra-igual-efeito-desigual",
        text: "Abra o efeito por grupo: multa média por distância até a casa, por horário, por tempo de sócio. A média da rede esconde que uma parte pequena paga quase tudo",
      },
      {
        id: "an-numero-que-prejudica--quem-nao-foi-contado",
        text: "Quem desistiu antes de se associar, quem não tem celular para receber o aviso e quem a casa anota no caderno não aparecem no dado. Diga de quem o número não fala",
      },
      {
        id: "an-numero-que-prejudica--decisao-automatica",
        text: "A LGPD dá direito a pedir revisão de decisão tomada unicamente por tratamento automatizado que afete interesses, e a informações sobre os critérios (art. 20). O texto da lei não exige que o revisor seja uma pessoa; a rede pode decidir que será",
      },
      {
        id: "an-numero-que-prejudica--ouvir-quem-e-medido",
        text: "Converse com quem atrasa, com quem atende o balcão e com quem seria afetado: eles conhecem o motivo que o registro não tem, como o ônibus que não passa no horário da casa",
      },
      {
        id: "an-numero-que-prejudica--publicar-com-nota",
        text: "Três saídas: publicar, publicar com o contexto que evita a leitura errada ao lado do número, ou não publicar e entregar só a quem pode agir. Escolha e escreva o motivo",
      },
      {
        id: "an-numero-que-prejudica--registrar-quem-perde",
        text: "No registro da decisão, anote quem perde, quanto, como pode contestar e quando o efeito será medido de novo. Sem data, a injustiça conhecida vira rotina",
      },
    ],
    tools: [
      "Planilha ou SQL do próprio site, para abrir o efeito por grupo",
      "Documento de registro da decisão",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GOV.UK: estrutura de ética de dados e IA",
        url: "https://www.gov.uk/government/publications/data-ethics-framework",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Catalogue of Bias, Universidade de Oxford",
        url: "https://catalogofbias.org/biases/",
        free: true,
        lang: "en",
        note: "Procure viés de seleção e de resposta ao pensar em quem não foi contado.",
      },
      {
        kind: "norma",
        title: "LGPD: texto atualizado na Câmara",
        url: "https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html",
        free: true,
        lang: "pt-BR",
        note: "Consultada em 28/12/2026: art. 6º, IX, e art. 20. Não é consultoria jurídica.",
      },
    ],
    ai: {
      strategy:
        "Descreva a regra e peça ao assistente que se coloque em cada posição prejudicada. As histórias que ele inventar são hipóteses para conferir no dado e em conversa.",
      prompt:
        "Regra proposta numa rede inventada de empréstimo de ferramentas: [regra]. Número que será publicado: [número].\n\nDescreva quatro pessoas fictícias que a regra trata de forma dura sem intenção, cada uma com o motivo que o registro não mostra. Para cada uma, diga qual dado eu poderia olhar para saber quantas existem, como ela contestaria e uma mudança na regra. Não generalize sobre grupos reais de pessoas. Termine dizendo quem continuaria prejudicado depois da mudança e por que vale a pena ou não.",
    },
    challenge:
      "Simule 100 empréstimos inventados em que a distância da casa aumenta a chance de atraso. Calcule a multa média por faixa de distância e a fatia da multa total paga pelo quinto mais distante. Proponha uma alternativa (tolerância, devolução em qualquer casa), recalcule e escreva quem ganha, quem perde e quem continua fora da conta.",
    mastery: [
      "Abre o efeito de uma regra por grupo antes de adotá-la.",
      "Diz quem não aparece no dado e por quê.",
      "Explica o que o art. 20 oferece e o que não exige.",
      "Escreve a decisão de publicar, anotar ou reter com motivo.",
    ],
    selfCheck: [
      {
        question:
          "A direção quer um ranking público das casas por atraso. Que perguntas fazer antes?",
        answer:
          "Para que decisão serve, quem pode fazer algo com ele, se as casas são comparáveis (horário, tamanho, distância dos sócios), o que a última colocada passaria a fazer (recusar quem atrasa?) e se o resultado alcança o mesmo objetivo entregue só a quem gerencia.",
      },
      {
        question:
          "O sistema bloqueia sozinho quem tem duas multas. Basta o sócio poder reclamar no balcão?",
        answer:
          "Ajuda, mas confira: o art. 20 permite pedir revisão e informação sobre critérios. É preciso ter quem revise, prazo, o critério escrito em linguagem comum e um jeito de desfazer o bloqueio. Uma reclamação sem resposta não é revisão.",
      },
    ],
  }),

  defineTopic("an-ia-como-ajudante", {
    summary:
      "Usar um assistente de inteligência artificial para rascunhar fórmulas, consultas e nomes de coluna, enviando a estrutura e exemplos falsos no lugar do dado.",
    why: "O assistente acelera o começo, e a tentação é colar a planilha inteira. O dado de sócios sai do controle da rede, e a resposta chega segura mesmo quando a conta está errada. Quem sabe o que enviar e o que pedir aproveita a ajuda sem entregar gente.",
    subtopics: [
      {
        id: "an-ia-como-ajudante--em-que-ajuda",
        text: "Ajuda em rascunho de consulta e fórmula, explicação de erro, sugestão de nomes e de casos de teste, e revisão de texto. Decidir o que conta, ler o resultado e responder por ele continuam com você",
      },
      {
        id: "an-ia-como-ajudante--dicionario-de-dados",
        text: "Envie o dicionário: tabela, coluna, tipo, valores possíveis e o que significa vazio (`voltou` vazio = ainda está fora). Sem ele o assistente adivinha o sentido pelo nome",
      },
      {
        id: "an-ia-como-ajudante--linhas-inventadas",
        text: "Monte poucas linhas falsas com os casos difíceis (vazio, repetido, devolvido no dia do prazo), códigos como `s001` e nomes que não existem. Trocar o nome real por outro e manter o resto não é inventar",
      },
      {
        id: "an-ia-como-ajudante--o-que-nao-enviar",
        text: "Não envie dado real de pessoa, CPF, contato, texto livre de atendimento, senha, chave de acesso nem arquivo de banco. Confira também o que a regra da organização permite, mesmo para dado que parece neutro",
      },
      {
        id: "an-ia-como-ajudante--pedir-a-conta",
        text: "Peça a consulta ou o código e a explicação de cada filtro, para rodar você mesmo sobre o dado. Um resultado solto, sem o caminho, não se confere",
      },
      {
        id: "an-ia-como-ajudante--pedir-o-que-pode-errar",
        text: "Peça as suposições que fez, o que aconteceria com vazio e repetido, e um caso que derrubaria a resposta. Leia como lista de testes, não como garantia",
      },
      {
        id: "an-ia-como-ajudante--assistente-embutido",
        text: "Assistente dentro da planilha ou do painel pode ler o que está aberto sem você copiar nada. Antes de ligar, veja o que ele lê, onde processa e o que a organização aprovou",
      },
      {
        id: "an-ia-como-ajudante--anotar-o-que-veio",
        text: "Anote na consulta ou no relatório o que veio do assistente e o que você conferiu. Se refazer leva mais que escrever, escreva: nem todo passo vale a conversa",
      },
    ],
    tools: [
      "Um assistente de IA em plano sem custo, só com dados falsos",
      "Editor de texto para o dicionário de dados",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Central de ajuda do Claude: criar e editar arquivos",
        url: "https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude",
        free: true,
        lang: "en",
        note: "Mostra que um assistente pode executar código sobre arquivo enviado, e por isso o que você envia importa.",
      },
      {
        kind: "documentacao",
        title: "NIST: AI Risk Management Framework 1.0",
        url: "https://www.nist.gov/itl/ai-risk-management-framework",
        free: true,
        lang: "en",
        note: "A versão publicada é a 1.0. Em 28/12/2026 a página avisa de um rascunho 2.0, com outro nome, de 09/12/2026, em consulta até 08/02/2027.",
      },
      {
        kind: "norma",
        title: "LGPD: texto atualizado na Câmara",
        url: "https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html",
        free: true,
        lang: "pt-BR",
        note: "Consultada em 28/12/2026: enviar dado a um serviço também é tratamento (art. 5º, X).",
      },
    ],
    ai: {
      strategy:
        "Comece toda conversa pelo dicionário e pelas linhas falsas. Confirme o resultado rodando a consulta no dado verdadeiro, na sua máquina ou na ferramenta aprovada, nunca colando o dado no chat.",
      prompt:
        "Contexto: dados inventados de uma rede de empréstimo de ferramentas.\nDicionário:\n- emprestimo: id (número), casa (texto), ferramenta (texto), saiu (data), prazo (data), voltou (data, vazio se ainda está fora)\nLinhas falsas:\n[cole de 4 a 8 linhas inventadas]\n\nTarefa: escreva a consulta SQL que responde [pergunta]. Explique cada filtro em uma linha, liste o que você supôs e dê o resultado esperado para as linhas acima, calculado à mão, para eu comparar.",
    },
    challenge:
      "Escreva o dicionário de uma tabela inventada de pedidos e seis linhas falsas com vazio, repetido e um caso de borda. Peça uma consulta a um assistente, rode-a no seu SQL e compare com a conta feita à mão. Registre uma vez em que a resposta errou ou supôs algo que você não disse, e como descobriu.",
    mastery: [
      "Descreve a estrutura sem enviar dado real.",
      "Monta linhas falsas que exercitam os casos difíceis.",
      "Pede o código e a explicação em vez do número pronto.",
      "Registra o que veio do assistente e o que foi conferido.",
    ],
    selfCheck: [
      {
        question:
          "Você trocou os nomes por letras, mas deixou rua, data de nascimento e multas reais. Pode colar no assistente?",
        answer:
          "Não. As pessoas continuam identificáveis pela combinação, e o comportamento delas é justamente o que a rede precisa proteger. Para ajudar na consulta bastam a estrutura e linhas inventadas do zero.",
      },
      {
        question: "A resposta veio com um resultado numérico e sem consulta. O que fazer?",
        answer:
          "Não usar como está. Peça a consulta ou o código, rode no dado de verdade por conta própria e compare. Número sem caminho não se audita nem se refaz no mês seguinte.",
      },
    ],
  }),

  defineTopic("an-conferir-a-ia", {
    summary:
      "Conferir uma análise feita por inteligência artificial como se fosse de um colega novo e apressado: caso com resposta conhecida, segundo caminho, filtros e fontes abertas.",
    why: "A resposta errada vem com a mesma segurança da certa: coluna que não existe, filtro esquecido, taxa dividida pelo grupo errado, fonte que ninguém abriu. Conferir é construir uma prova que falharia se a conta estivesse errada, e isso é trabalho de quem vai assinar.",
    subtopics: [
      {
        id: "an-conferir-a-ia--caso-com-resposta-conhecida",
        text: "Antes de usar no dado real, rode num conjunto de dez linhas cujo resultado você calculou à mão, com os casos de borda dentro. Se a consulta erra ali, não passa adiante",
      },
      {
        id: "an-conferir-a-ia--segundo-caminho",
        text: "Refaça por outro meio: tabela dinâmica contra SQL, soma das partes contra o total, contagem de linhas contra o cadastro. Dois caminhos que repetem a mesma suposição não contam",
      },
      {
        id: "an-conferir-a-ia--coluna-que-nao-existe",
        text: "Compare cada nome usado com o dicionário: `devolvido_em` quando a coluna é `voltou`, ou um status que ninguém registra. Se a ferramenta roda código, veja se o erro foi contornado em silêncio",
      },
      {
        id: "an-conferir-a-ia--filtro-esquecido",
        text: "Leia o `WHERE` contra a definição: cancelados, testes, a casa fechada, o período incluindo o último dia. Inventado: 4 recusas em 20 pedidos dão 20%; sem os 2 cancelados, 22%. Diga qual é a regra",
      },
      {
        id: "an-conferir-a-ia--denominador-errado",
        text: "Veja quem está embaixo da divisão. Inventado, 30 empréstimos: 20 devolvidos (5 com atraso) e 10 fora (2 já vencidos). Sobre todos dá 7 de 30, e mistura quem ainda está no prazo; sobre os que já têm desfecho (devolvidos ou vencidos), 7 de 22; só entre os devolvidos, 5 de 20, que é a regra da taxa nesta rede, com os 2 vencidos ainda fora ditos à parte. Diga qual pergunta cada conta responde",
      },
      {
        id: "an-conferir-a-ia--texto-seguro-numero-errado",
        text: "Cada número do texto precisa bater com a tabela da mesma resposta e com a sua conta. Releia frases de causa (“subiu por causa da multa”): a conta não mostrou causa",
      },
      {
        id: "an-conferir-a-ia--fonte-aberta",
        text: "Abra cada link e procure a frase ou o número citado. Fonte que não existe, que diz outra coisa ou que você não conseguiu abrir sai do texto",
      },
      {
        id: "an-conferir-a-ia--quando-nao-da",
        text: "Se não há como conferir (dado que você não vê, método que não entende, pressa), não use o número: diga que não está verificado, ou faça a conta mais simples que você sabe defender",
      },
    ],
    tools: ["SQL do próprio site", "Planilha para o caso pequeno feito à mão"],
    resources: [
      {
        kind: "documentacao",
        title: "Garantia de qualidade de código de análise (Duck Book)",
        url: "https://best-practice-and-impact.github.io/qa-of-code-guidance/intro.html",
        free: true,
        lang: "en",
        note: "Testes e revisão proporcionais ao risco do resultado.",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: The Aqua Book",
        url: "https://www.gov.uk/government/publications/the-aqua-book-guidance-on-producing-quality-analysis-for-government",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST: AI Risk Management Framework 1.0",
        url: "https://www.nist.gov/itl/ai-risk-management-framework",
        free: true,
        lang: "en",
        note: "A versão publicada é a 1.0. Em 28/12/2026 a página avisa de um rascunho 2.0, com outro nome, de 09/12/2026, em consulta até 08/02/2027.",
      },
    ],
    ai: {
      strategy:
        "Peça a um assistente três análises de um caso inventado com defeitos escondidos e exercite a detecção sem ver o gabarito. Depois confira se achou todos e anote o tipo de defeito que passou.",
      prompt:
        "Invente uma tabela de 15 pedidos de ferramenta (dados falsos) com situacao atendido, recusado ou cancelado, e casa. Escreva três análises curtas sobre a taxa de recusa, cada uma com consulta SQL e conclusão: uma correta, uma com um filtro ou denominador errado e uma com um número no texto que não sai da consulta.\n\nNão diga qual é qual. Só depois que eu escrever GABARITO, revele os defeitos e a conferência que pegaria cada um. Inclua a tabela inteira na resposta, para eu rodar as consultas.",
    },
    challenge:
      "Pegue três análises (suas, de um colega ou geradas com dados falsos), duas com um defeito plantado cada. Construa para cada uma uma conferência que acusaria o erro: caso pequeno, segundo caminho ou leitura do filtro. Entregue o que cada conferência achou e o que nenhuma delas seria capaz de achar.",
    mastery: [
      "Monta um caso pequeno com resposta feita à mão antes de confiar.",
      "Acha coluna inventada, filtro esquecido e denominador errado.",
      "Confere cada número do texto e abre cada fonte.",
      "Recusa o que não consegue verificar e diz por quê.",
    ],
    selfCheck: [
      {
        question:
          "A soma das taxas de atraso das cinco casas bate com a taxa da rede, segundo o assistente. Isso é conferência?",
        answer:
          "Não: taxas de grupos de tamanhos diferentes não se somam nem se tiram por média simples. A conferência é somar os atrasos e somar os empréstimos das casas e ver se dão os da rede, e só então dividir.",
      },
      {
        question: "A consulta deu o resultado esperado no seu caso de dez linhas. Está provada?",
        answer:
          "Está provada para aquelas dez. Se nenhuma tinha vazio, cancelado ou data no limite, esses casos não foram testados. Acrescente uma linha de cada tipo e confira que o resultado muda como deveria.",
      },
    ],
  }),

  defineTopic("an-analise-que-outro-refaz", {
    summary:
      "Organizar pasta, histórico e registro de decisões para que uma colega chegue ao mesmo número sem mandar mensagem.",
    why: "Três meses depois ninguém sabe qual dos arquivos `final_v3` gerou o número da ata, nem por que os cancelados saíram. Quem refaz chega a outro valor e a confiança some junto. Refazer precisa ser um percurso escrito, não memória de quem fez.",
    subtopics: [
      {
        id: "an-analise-que-outro-refaz--pasta-que-se-explica",
        text: "Pastas separadas para dado original (nunca editado), código, resultado e texto, com um `README` que diz a pergunta, a ordem para rodar e de onde vem cada dado",
      },
      {
        id: "an-analise-que-outro-refaz--historico-com-git",
        text: 'Git guarda versões com mensagem. Uma vez por máquina, diga quem você é: `git config --global user.name` e `git config --global user.email`, cada um seguido do seu valor entre aspas. O e-mail fica gravado em cada versão; em repositório público, use o endereço noreply que o GitHub oferece. Depois: `git init`, `git add arquivo` e `git commit -m "tira cancelados da taxa"`',
      },
      {
        id: "an-analise-que-outro-refaz--comparar-e-voltar",
        text: "Antes do `git add`, `git diff` mostra o que mudou; depois dele, `git diff --staged`. `git log` mostra quando. Para jogar fora a mudança e voltar à última versão guardada: `git restore --source=HEAD --staged --worktree arquivo`. O que ainda não foi guardado se perde, e um arquivo que nunca teve versão é apagado. Só `git restore arquivo` devolve o que está no `git add`, que pode não ser a última versão. Planilha binária não mostra a diferença linha a linha; consulta e código mostram",
      },
      {
        id: "an-analise-que-outro-refaz--o-que-nao-vai",
        text: "Dado de pessoa, senha e chave ficam fora do repositório, listados no `.gitignore` antes do primeiro `git add`: arquivo já adicionado entra mesmo listado. Leia o `git status` antes de cada `commit`. Apagar depois não basta: o arquivo continua no histórico",
      },
      {
        id: "an-analise-que-outro-refaz--registro-de-decisao",
        text: "Para cada escolha que muda o número, uma nota curta: contexto, o que se decidiu, a alternativa descartada, o motivo e a data. “Cancelado não conta como pedido recusado” evita a mesma discussão todo mês",
      },
      {
        id: "an-analise-que-outro-refaz--registro-preenchido",
        text: "Um registro preenchido (inventado). Data: 1º de abril de 2026. Contexto: a taxa de recusa mudava conforme os cancelados entravam ou não. Decisão: pedido cancelado pelo sócio sai antes da conta. Alternativa descartada: deixá-lo entre os pedidos. Motivo: ninguém chegou a atender nem a recusar. Efeito: com 4 recusas em 20 pedidos, 2 deles cancelados, a taxa passa de 20% para 22%. Rever se a casa passar a cancelar em vez de recusar",
      },
      {
        id: "an-analise-que-outro-refaz--revisao-por-colega",
        text: "Peça revisão antes de publicar, nesta ordem: a pergunta e a definição, a origem do dado, os filtros e junções, os totais contra uma segunda conta e por fim o texto. Estilo vem depois",
      },
      {
        id: "an-analise-que-outro-refaz--outra-maquina",
        text: "Anote versão do Python e das bibliotecas, semente de sorteio e simulação e comandos usados. Teste numa pasta limpa ou em outro computador: caminho fixo da sua máquina é o defeito que só ali aparece",
      },
      {
        id: "an-analise-que-outro-refaz--dado-que-nao-vai-junto",
        text: "Quando o dado não pode acompanhar, entregue o dicionário, um conjunto falso de mesma forma, quem autoriza o acesso e o resultado esperado sobre o falso",
      },
      {
        id: "an-analise-que-outro-refaz--validade",
        text: "Diga até quando o resultado vale e o que o envelhece: regra de multa nova, casa que entrou, mudança no registro. Uma análise antiga sem data é lida como atual",
      },
    ],
    tools: ["Git", "Editor de texto para o `README` e os registros de decisão"],
    resources: [
      {
        kind: "livro-livre",
        title: "Pro Git, em português",
        url: "https://git-scm.com/book/pt-br/v2",
        free: true,
        lang: "pt-BR",
        note: "O capítulo sobre os fundamentos cobre guardar, comparar e desfazer.",
      },
      {
        kind: "documentacao",
        title: "GitHub: sobre arquivos README",
        url: "https://docs.github.com/pt/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Garantia de qualidade de código de análise (Duck Book)",
        url: "https://best-practice-and-impact.github.io/qa-of-code-guidance/intro.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Registros de decisão (ADR)",
        url: "https://adr.github.io/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que leia só o README e os nomes de arquivos, como alguém recém-chegado, e liste o que não conseguiria fazer. Não envie dado nem senha, nem o nome real de pessoas.",
      prompt:
        "Você chegou hoje e precisa refazer esta análise sem falar com ninguém. Abaixo estão o README e a lista de arquivos, sem dados.\n[cole o README e a lista]\n\nListe na ordem o que você faria e onde travaria: passo sem comando, dado sem origem, versão não informada, decisão sem motivo, resultado sem valor esperado. Para cada trava, escreva a frase que falta no README. Não presuma nada que não esteja escrito e não elogie o que já está certo. Comece pela trava que impediria chegar ao número.",
    },
    challenge:
      "Transforme uma análise sua em um repositório com `README`, `.gitignore`, pelo menos quatro versões com mensagens que expliquem a mudança e dois registros de decisão. Peça a uma colega que refaça numa pasta limpa, só com o que está ali, e corrija o que ela precisou perguntar. Use apenas dados falsos ou abertos.",
    mastery: [
      "Separa dado original de resultado e descreve a ordem de execução.",
      "Lê o histórico para achar quando e por que um número mudou.",
      "Mantém dado sensível e segredo fora do repositório desde o início.",
      "Passa no teste de uma colega que refaz sem pedir ajuda.",
    ],
    selfCheck: [
      {
        question:
          "Você enviou sem querer a planilha de sócios ao repositório e apagou no commit seguinte. Resolvido?",
        answer:
          "Não. A versão anterior continua no histórico e em cópias de quem baixou. Avise quem responde pelos dados, retire o repositório do acesso, reescreva o histórico com apoio de quem sabe e trate o conteúdo como já exposto.",
      },
      {
        question:
          "Uma colega roda o código e chega a 18 recusas; o relatório diz 21. Por onde procurar?",
        answer:
          "Pelo dado primeiro: mesmo arquivo e mesma data de extração? Depois versão do código no commit do relatório, filtros, bibliotecas e semente. O registro de decisões diz se a regra mudou entre as duas execuções.",
      },
    ],
  }),
];
