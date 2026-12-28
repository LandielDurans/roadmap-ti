import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AN_FASE_10: Topic[] = [
  defineTopic("an-hipotese-e-desenho", {
    summary:
      "Desenhar um experimento antes de rodar: o que muda, em quem, por que funcionaria, qual número decide, o que não pode piorar e qual decisão sai de cada resultado.",
    why: "A rede quer mandar um lembrete por mensagem um dia antes do prazo, para reduzir atrasos. Sem desenho, roda por um mês, olha cinco números e escolhe o que melhorou. Um plano assinado antes impede que o resultado escolha a pergunta. O experimento deste caso não tem tela nem versão de programa: muda só quem recebe a mensagem.",
    subtopics: [
      {
        id: "an-hipotese-e-desenho--o-que-muda-e-para-quem",
        text: "Uma mudança e um público: enviar lembrete na véspera do prazo para sócios que retirarem uma ferramenta depois do início e tenham contato autorizado. Quem não tem telefone ou pediu para não receber fica fora antes do sorteio, e o resultado vale só para os demais",
      },
      {
        id: "an-hipotese-e-desenho--por-que-funcionaria",
        text: "Escreva o mecanismo em uma frase: parte dos atrasos é esquecimento, e um aviso na véspera resolve esse tipo. Se a causa for o horário da casa, o lembrete não muda nada, e isso também é uma resposta útil",
      },
      {
        id: "an-hipotese-e-desenho--numero-que-decide",
        text: "Um número decide, escrito como na ficha do indicador: entre os sócios sorteados que retiraram algo depois do início, a fração cujo primeiro empréstimo atrasou, porque voltou depois do prazo ou porque o prazo passou e ele continua fora. Só entra empréstimo cujo prazo já venceu no dia da leitura, nos dois grupos. Uma pessoa conta uma vez, e a unidade da conta é a mesma do sorteio",
      },
      {
        id: "an-hipotese-e-desenho--quem-nao-devolveu",
        text: "Por que as duas regras, com números inventados: de 100 sócios com prazo vencido, 70 devolveram em dia, 15 devolveram com atraso e 15 ainda não devolveram. Contar só quem voltou depois do prazo dá 15%, e o atraso é de 30%. E quem devolveu cedo, com o prazo ainda por vencer, espera: se entrasse, entraria sem os que ainda podem atrasar, e a taxa pareceria menor",
      },
      {
        id: "an-hipotese-e-desenho--o-que-nao-pode-piorar",
        text: "Escolha dois ou três números de proteção: pedidos para sair da lista de mensagens, reclamações no balcão e retiradas por sócio (se o aviso soa como cobrança, a pessoa pega menos). Fixe o quanto de piora para o experimento",
      },
      {
        id: "an-hipotese-e-desenho--menor-diferenca-que-vale",
        text: "Diga a menor queda que justifica o trabalho de manter os envios, por exemplo de 20% para 15% de primeiros empréstimos atrasados (números inventados). Ela vem do custo e do benefício, não do que você espera encontrar",
      },
      {
        id: "an-hipotese-e-desenho--plano-assinado",
        text: "O plano tem hipótese, público, sorteio, número que decide, proteções, tamanho, datas e a tabela “se der isto, fazemos aquilo”. Datado e lido por quem decide antes do primeiro envio; mudança depois vira nota com motivo",
      },
      {
        id: "an-hipotese-e-desenho--quando-nao-vale",
        text: "Não vale experimentar quando a ação é barata e sem risco e seria feita de qualquer jeito, quando a gente é pouca demais para enxergar a diferença que importa, quando negar o benefício a metade seria injusto ou quando o efeito demora mais que a paciência da decisão",
      },
      {
        id: "an-hipotese-e-desenho--quem-precisa-saber",
        text: "Gerentes das cinco casas, quem envia a mensagem e quem atende o balcão precisam saber que existe um teste, para não reforçar o aviso por conta própria em um grupo. Mensagem a sócios pede contato autorizado para essa finalidade; confirme isso antes",
      },
    ],
    tools: ["Documento de texto, para o plano datado", "Google Planilhas ou LibreOffice Calc"],
    resources: [
      {
        kind: "documentacao",
        title: "GrowthBook: fundamentos de experimento",
        url: "https://docs.growthbook.io/using/fundamentals",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: teste A/B como estudo comparativo",
        url: "https://www.gov.uk/guidance/ab-testing-comparative-studies",
        free: true,
        lang: "en",
        note: "Traz um exemplo de teste de redação de mensagem de lembrete, parecido com o deste tópico.",
      },
      {
        kind: "livro-livre",
        title: "Controlled experiments on the web: guia dos autores de referência (PDF)",
        url: "https://exp-platform.com/Documents/GuideControlledExperiments.pdf",
        free: true,
        lang: "en",
        note: "Leia a definição do critério geral de avaliação e a parte sobre efeitos de novidade.",
      },
    ],
    ai: {
      strategy:
        "Escreva o plano primeiro e peça ao assistente o papel de quem vai interpretar o resultado de má-fé: que brechas o texto deixa para declarar vitória de qualquer jeito?",
      prompt:
        "Aqui está o plano de um experimento inventado: lembrete por mensagem na véspera do prazo de devolução, sorteado por sócio.\n[cole o plano]\n\nAja como alguém que quer anunciar sucesso seja qual for o resultado. Aponte cada brecha que você usaria: número não definido, segundo número que poderia virar o principal, grupo que poderia ser recortado depois, data de parada aberta, proteção sem limite. Para cada uma, escreva a frase que fecharia a brecha. Depois diga se há motivo para não fazer o experimento.",
    },
    challenge:
      "Escreva o plano do lembrete em uma página, com a tabela de decisão para três resultados (melhorou o bastante, não mudou de modo que importe, não deu para saber) e para proteção estourada. Peça a outra pessoa que leia e tente dizer, sem perguntar nada, o que você faria se o atraso caísse de 20% para 18%.",
    mastery: [
      "Escreve mudança, público, mecanismo e número que decide antes de qualquer dado.",
      "Fixa números de proteção com limite.",
      "Define a menor diferença útil a partir de custo e benefício.",
      "Reconhece quando o experimento não vale o trabalho.",
    ],
    selfCheck: [
      {
        question:
          "A gerente quer decidir pelo total de atrasos do mês, não pela fração de sócios. O que muda?",
        answer:
          "O total depende de quanta gente pegou ferramenta, o que varia por fora do lembrete, e conta várias vezes quem pega muito. O sorteio foi por sócio, então a conta que respeita o sorteio é por sócio. O total pode ir junto como contexto, sem decidir.",
      },
      {
        question:
          "O lembrete é barato. Por que não mandar para todos e comparar com o mês anterior?",
        answer:
          "Porque o mês anterior difere em feriados, clima, mutirões e gente nova, e a diferença não se separa do lembrete. Sorteando metade, as duas partes vivem o mesmo mês. Se a rede não puder esperar, mandar a todos é uma decisão legítima, desde que não se anuncie que o lembrete causou a queda.",
      },
    ],
  }),

  defineTopic("an-sorteio-e-grupos", {
    summary:
      "Sortear quem recebe e quem não recebe de um jeito que se possa refazer, escolher a unidade do sorteio e conferir a divisão antes de olhar qualquer resultado.",
    why: "Se a gerente escolhe quem recebe o lembrete, escolhe os que atrasam, e o grupo nasce diferente. Se a mensagem falhou em parte dos celulares e essa gente saiu da conta, o grupo que sobrou já não é o sorteado. O sorteio só protege quando é cego, repetível e conferido.",
    subtopics: [
      {
        id: "an-sorteio-e-grupos--unidade",
        text: "A unidade é quem o sorteio decide: sócio, casa ou dia. Sócio dá muitas unidades; casa dá só cinco, o que quase não separa efeito de diferença entre casas; dia alternado mistura quem pega na terça com quem pega no sábado",
      },
      {
        id: "an-sorteio-e-grupos--vizinhos-conversam",
        text: "Quem recebe o lembrete pode avisar o vizinho que não recebe, e a diferença entre os grupos encolhe. Se duas pessoas da mesma casa de família pegam ferramentas, sorteie por domicílio e conte por domicílio",
      },
      {
        id: "an-sorteio-e-grupos--mesmo-sorteio-sempre",
        text: "Gere a lista uma vez com semente dita (`random.Random(2026).shuffle` numa lista ordenada de códigos) ou por um resumo do código do sócio com o nome do experimento (`hashlib`). `hash()` de texto muda a cada execução do Python. Guarde a lista sorteada: a versão do Python pode mudar o resultado do embaralhamento",
      },
      {
        id: "an-sorteio-e-grupos--receita-do-resumo",
        text: 'A receita pelo resumo: `int(hashlib.sha256(f"lembrete:{codigo}".encode()).hexdigest(), 16) % 2`. Ela junta o nome do experimento ao código, tira o resumo SHA-256, lê o resultado como um número e fica com o resto da divisão por 2: 0 é um grupo, 1 é o outro. O mesmo sócio cai sempre no mesmo lado, e um sócio novo não mexe em ninguém. De `s001` a `s900`, ficam 448 num grupo e 452 no outro',
      },
      {
        id: "an-sorteio-e-grupos--conferir-antes",
        text: "Antes de ver o resultado, compare os grupos no que já existia: casa, tempo de sócio, empréstimos no trimestre anterior. Diferença grande em característica medida antes pede explicação, não ajuste escondido",
      },
      {
        id: "an-sorteio-e-grupos--desequilibrio",
        text: "Numa divisão meio a meio, 5.000 contra 5.100 cabe no que o acaso faz (valor-p perto de 0,32); 50.000 contra 51.500 quase não cabe (na casa de 0,000002). Aqui o corte para desconfiar é 0,001, escolha deste texto; a equipe da Microsoft citada abaixo usa 0,0005, e com ela 180 contra 120 (0,00053) passaria por pouco. Escreva o seu no plano. O alarme indica defeito no sorteio, no envio ou na contagem",
      },
      {
        id: "an-sorteio-e-grupos--conta-da-conferencia",
        text: "A conta da divisão meio a meio, sem biblioteca: a diferença entre os dois grupos dividida pela raiz quadrada da soma deles. Para 5.000 e 5.100, 100 / raiz(10.100) = 1,0; para 180 e 120, 60 / raiz(300) = 3,46. Acima de 3,29 o valor-p fica abaixo de 0,001; acima de 3,48, abaixo de 0,0005. Essa forma curta só serve quando o plano era dividir meio a meio",
      },
      {
        id: "an-sorteio-e-grupos--sorteado-e-nao-recebeu",
        text: "Alguns sorteados não recebem (número errado, celular desligado). Compare os grupos como foram sorteados, com esses dentro: tirar só de um lado desfaz o sorteio. Informe à parte quantos receberam de fato",
      },
      {
        id: "an-sorteio-e-grupos--sem-escolha-humana",
        text: "Ninguém decide caso a caso. Se um sócio pede o lembrete, registre e mantenha no grupo sorteado; se a casa quer avisar alguém por fora, isso entra no registro de ocorrências",
      },
      {
        id: "an-sorteio-e-grupos--teste-aa",
        text: "Antes do primeiro experimento, rode o sistema com dois grupos tratados de forma igual (teste A/A): a divisão deve passar na conferência, e a diferença no resultado costuma ficar acima do corte de valor-p. Com corte de 5%, cerca de 1 em cada 20 testes assim acusa diferença sem haver nenhuma",
      },
    ],
    tools: [
      "Python do próprio site (`random`, `hashlib`)",
      "Planilha, para a conferência dos grupos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Microsoft Research: diagnosticar divisão desbalanceada em teste A/B",
        url: "https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/",
        free: true,
        lang: "en",
        note: "Lista onde o defeito costuma nascer: sorteio, execução, registro ou análise.",
      },
      {
        kind: "documentacao",
        title: "Python: o módulo random",
        url: "https://docs.python.org/pt-br/3/library/random.html",
        free: true,
        lang: "pt-BR",
        note: "Veja a nota sobre reprodutibilidade com a mesma semente.",
      },
      {
        kind: "documentacao",
        title: "GrowthBook: fundamentos de experimento",
        url: "https://docs.growthbook.io/using/fundamentals",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente código de sorteio e submeta-o a perguntas de repetição: rodar duas vezes dá a mesma lista? Entrar um sócio novo muda o grupo dos antigos? Rode os dois casos antes de aceitar.",
      prompt:
        "Preciso dividir códigos de sócio inventados (s001 a s900) em dois grupos, tratamento e controle, numa função Python da biblioteca padrão.\nRequisitos: a mesma lista em qualquer execução; um sócio novo não muda o grupo de quem já estava; o nome do experimento entra na conta, para o próximo teste sortear de outro jeito.\n\nEscreva a função e um teste para cada requisito. Depois diga qual requisito uma solução com `random.shuffle` sobre a lista inteira não cumpre, e por quê.",
    },
    challenge:
      "Gere 900 sócios inventados com casa e número de empréstimos anteriores. Sorteie por resumo do código, confira a divisão por casa e a contagem total com um teste de proporção, e depois quebre o sorteio de propósito: perca 12% de um grupo só, primeiro com os 900 e depois com 9.000 sócios. Mostre em qual dos dois a conferência acusa, escreva por que passar na conferência, com pouca gente, não prova que o sorteio está inteiro e por que não se lê o resultado quando ela acusa.",
    mastery: [
      "Escolhe a unidade de sorteio e conta na mesma unidade.",
      "Produz uma divisão que se repete e que não muda com gente nova.",
      "Confere balanço antes de abrir o resultado.",
      "Compara os grupos como sorteados, mesmo quando parte não recebeu.",
    ],
    selfCheck: [
      {
        question: "O envio falhou para 80 sócios do grupo do lembrete. Posso tirá-los da conta?",
        answer:
          "Não sozinhos. Quem tem número desatualizado pode ser justamente quem some ou atrasa mais, e o grupo que sobra fica melhor por seleção. Compare como sorteado e, à parte, informe a fração que de fato recebeu. Se quiser estudar quem recebeu, é outra análise, sem a proteção do sorteio.",
      },
      {
        question:
          "Sortear as cinco casas, duas com lembrete e três sem, resolve a conversa entre vizinhos?",
        answer:
          "Reduz a contaminação, mas deixa só cinco unidades, e qualquer diferença entre casas (horário, gerente, bairro) se confunde com o lembrete. Para este caso, sócio ou domicílio é melhor; casa só faria sentido com muitas casas.",
      },
    ],
  }),

  defineTopic("an-tamanho-e-prazo", {
    summary:
      "Calcular antes quanta gente e quantas semanas o experimento precisa para enxergar a diferença que interessa, com a conta e a simulação lado a lado.",
    why: "Rodar um mês e ver o que dá produz resultado inconclusivo que parece negativo. Com 300 sócios, um lembrete que baixasse o atraso de 20 para 15 em cada 100 passaria despercebido na maior parte das vezes, e a rede concluiria que não funciona. Saber isso antes evita desperdiçar o teste.",
    subtopics: [
      {
        id: "an-tamanho-e-prazo--quatro-ingredientes",
        text: "Quatro escolhas: taxa atual, menor diferença que interessa, chance de alarme falso aceita (alfa, aqui 5%) e chance de enxergar a diferença quando ela existe (poder, aqui 80%). Mudar uma muda o tamanho",
      },
      {
        id: "an-tamanho-e-prazo--a-conta",
        text: "A conta, termo a termo: p1 é a taxa de hoje, p2 a que interessa enxergar e m a média das duas. O 1,96 vem do alfa de 5% e o 0,842, do poder de 80%. Multiplique 1,96 pela raiz de 2 × m × (1 − m); some 0,842 vezes a raiz de p1 × (1 − p1) + p2 × (1 − p2); divida essa soma pela diferença p1 − p2 e eleve ao quadrado. O resultado é a gente de cada grupo, arredondada para cima: de 0,20 para 0,15, 905,6 vira 906",
      },
      {
        id: "an-tamanho-e-prazo--diferenca-pequena-pede-muita-gente",
        text: "Saindo de 20%, a conta clássica pede por grupo cerca de 200 para ver 10%, 900 para ver 15% e 3.800 para ver 17,5%. Dividir a diferença por dois multiplica o tamanho por cerca de quatro",
      },
      {
        id: "an-tamanho-e-prazo--faixa-e-nao-numero-exato",
        text: "Calculadoras usam aproximações diferentes: para sair de 10% e ver 12%, a fórmula clássica dá 3.841 e a biblioteca `statsmodels` dá 3.835 por grupo. Fale em cerca de 3.840, ou em faixa, e diga qual ferramenta usou",
      },
      {
        id: "an-tamanho-e-prazo--conta-e-simulacao",
        text: "Simulando 10.000 experimentos com semente 10, grupos de 906 e queda real de 20% para 15%, cerca de 80% dão valor-p abaixo de 0,05; repetindo com a mesma semente e 150 por grupo, só cerca de 20%. A simulação mostra o que o poder quer dizer",
      },
      {
        id: "an-tamanho-e-prazo--com-trezentos-so-o-enorme",
        text: "Com 300 sócios, 150 por grupo, só há 80% de chance de ver a queda se o atraso fosse a menos da metade: de 20% para cerca de 9%. Diga isso antes: “só dá para ver diferença enorme”",
      },
      {
        id: "an-tamanho-e-prazo--semanas-inteiras",
        text: "Converta gente em tempo pelo ritmo de entrada: quantos sócios fazem por semana a primeira retirada dentro do teste. Feche em semanas inteiras, para todos os dias da semana aparecerem, e inclua o tempo do prazo, porque o último empréstimo ainda precisa vencer",
      },
      {
        id: "an-tamanho-e-prazo--novidade",
        text: "A primeira semana de uma mensagem pode funcionar por ser novidade, ou atrapalhar por estranheza, e o efeito muda com o tempo. Se o ganho some depois, o número da semana um não serve para prever o ano",
      },
      {
        id: "an-tamanho-e-prazo--gente-demais",
        text: "Com muita gente, diferença minúscula sai como valor-p pequeno. Por isso a menor diferença útil está no plano: um efeito real de meio ponto pode não pagar o envio. E, se não há gente nem prazo, mude a mudança (maior), a medida ou o método",
      },
    ],
    tools: [
      "Python do próprio site (biblioteca padrão, `statistics.NormalDist`)",
      "`statsmodels`, no Jupyter ou no Colab, para comparar",
      "Planilha, para a tabela de tamanhos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GrowthBook: poder estatístico",
        url: "https://docs.growthbook.io/statistics/power",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST: tamanho de amostra para proporções",
        url: "https://www.itl.nist.gov/div898/handbook/prc/section2/prc242.htm",
        free: true,
        lang: "en",
        note: "A página deriva o caso de um grupo contra um valor fixo; com dois grupos a variância dos dois entra na conta.",
      },
      {
        kind: "livro-livre",
        title: "Controlled experiments on the web: poder e tamanho (PDF)",
        url: "https://exp-platform.com/Documents/GuideControlledExperiments.pdf",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça a conta com a fórmula escrita e uma simulação independente; se as duas não concordarem, uma está errada. Use números inventados e rode o código você mesmo.",
      prompt:
        "Quero o tamanho de cada grupo para detectar a mudança de uma proporção de [p1] para [p2], teste bicaudal, alfa 0,05, poder 0,8.\n1. Mostre a fórmula e a conta passo a passo com a biblioteca padrão do Python.\n2. Escreva uma simulação com semente fixa que estime o poder para esse tamanho e para a metade dele.\n3. Diga por que outra calculadora poderia dar um número um pouco diferente.\nNão arredonde para baixo o número de pessoas e não apresente o resultado como mais preciso do que é.",
    },
    challenge:
      "Para três diferenças (grande, média, pequena) a partir de uma taxa atual inventada, calcule o tamanho por grupo, converta em semanas com um ritmo de entrada inventado e confirme um dos três por simulação com semente. Entregue a tabela e a frase que diz à direção o que o experimento pode e não pode enxergar.",
    mastery: [
      "Nomeia os quatro ingredientes e o que cada um faz no tamanho.",
      "Converte gente em semanas inteiras, contando o prazo até o resultado.",
      "Apresenta o tamanho como faixa, com a ferramenta usada.",
      "Diz em linguagem comum a menor diferença que o teste enxerga.",
    ],
    selfCheck: [
      {
        question:
          "O experimento rodou com 150 por grupo e não achou diferença. O lembrete não funciona?",
        answer:
          "Não se pode dizer isso. Para quedas de 20% para 15%, esse tamanho só enxerga cerca de 1 vez em 5. O resultado é “não deu para saber”: o intervalo inclui tanto nenhum efeito quanto um efeito útil.",
      },
      {
        question:
          "A conta pede 906 por grupo e 100 sócios por semana fazem a primeira retirada dentro do teste, somando os dois grupos. Quanto dura?",
        answer:
          "São 1.812 sócios, ou cerca de 18,1 semanas de entrada: feche em 19 semanas inteiras, mais o prazo do último empréstimo (7 dias), cerca de 20 semanas. Se isso é longo demais, aceite detectar uma diferença maior e escreva essa troca no plano.",
      },
    ],
  }),

  defineTopic("an-ler-o-resultado", {
    summary:
      "Ler o fim do experimento na ordem certa: sorteio, proteções, tamanho do efeito com intervalo, e a decisão que o plano já tinha combinado.",
    why: "A palavra “significativo” encerra a conversa antes da hora. Um efeito minúsculo pode ser significativo, um efeito grande pode sair sem certeza, e uma proteção estourada pode anular o ganho. Quem decide precisa do número, da margem e da regra escrita, não de um veredito.",
    subtopics: [
      {
        id: "an-ler-o-resultado--sorteio-outra-vez",
        text: "Primeiro confira de novo a divisão e a lista de quem foi contado. Se a proporção não bate ou faltam linhas de um lado, pare: o resultado não se lê até o defeito ser achado",
      },
      {
        id: "an-ler-o-resultado--protecoes",
        text: "Em seguida os números que não podiam piorar. Se os pedidos de saída da lista passaram do limite, a decisão é essa, qualquer que seja o ganho no atraso",
      },
      {
        id: "an-ler-o-resultado--efeito-com-intervalo",
        text: "Informe o efeito em pontos percentuais e o intervalo. Inventado, com 910 e 908 sócios: atraso de 20,0% sem lembrete e 15,0% com, queda de 5,0 pontos, intervalo de 95% aproximado de 1,5 a 8,5 pontos de queda",
      },
      {
        id: "an-ler-o-resultado--conta-da-margem",
        text: "A margem do intervalo: em cada grupo, multiplique a taxa p por (1 − p) e divida pelo número de pessoas n; some os dois resultados, tire a raiz e multiplique por 1,96. Com 182 atrasos em 910 (p = 0,200) e 136 em 908 (p = 0,150): 1,96 × raiz(0,200 × 0,800 / 910 + 0,150 × 0,850 / 908) = 0,035, ou 3,5 pontos. A queda de 5,0, menos e mais 3,5, vai de 1,5 a 8,5. É uma aproximação, que falha com poucos casos",
      },
      {
        id: "an-ler-o-resultado--o-que-o-intervalo-diz",
        text: "O intervalo de 95% vem de um procedimento que, repetido muitas vezes, contém o valor verdadeiro em cerca de 95 de cada 100. Não é a chance de este intervalo específico conter o valor, e o valor-p não é a chance de a hipótese ser verdadeira",
      },
      {
        id: "an-ler-o-resultado--sem-diferenca-clara",
        text: "Com 6.000 por grupo, 20,0% contra 19,5% dá intervalo de queda entre menos 0,9 e 1,9 ponto: descarta o efeito útil de 5 pontos. Com 150 por grupo, 20% contra 16% dá de menos 4,7 a 12,7: cabe nada e cabe muito. São duas conclusões diferentes",
      },
      {
        id: "an-ler-o-resultado--perdeu-e-serve",
        text: "Resultado sem efeito poupa o custo de manter o envio e aponta que o atraso talvez não seja esquecimento. Registre o que se aprendeu e a próxima pergunta, como o horário de devolução",
      },
      {
        id: "an-ler-o-resultado--certeza-e-importancia",
        text: "Certeza (o intervalo não inclui zero) é diferente de importância (o efeito passa da menor diferença útil). Decida pelas duas: efeito certo e pequeno demais também é não",
      },
      {
        id: "an-ler-o-resultado--decidir-pela-regra",
        text: "Aplique a tabela do plano: publicar para todos, manter como está ou repetir com mais gente. Se quiser desviar da regra, escreva por quê e quem decidiu. Depois guarde plano, lista, conta e decisão juntos",
      },
      {
        id: "an-ler-o-resultado--tabela-preenchida",
        text: "A tabela do plano, escrita antes, com 5 pontos como menor queda útil. Proteção estourada: não publica como está. Queda medida de 5 pontos ou mais e intervalo todo acima de zero: publica. Intervalo que não alcança os 5 pontos: não publica. Qualquer outro caso: repete com mais gente. Nos três resultados deste tópico: 1,5 a 8,5 com queda de 5,0 publica; −0,9 a 1,9 não publica; −4,7 a 12,7 repete. Essa regra é mais exigente que o poder de 80%: com 906 por grupo e queda real de exatos 5 pontos, o intervalo fica acima de zero em cerca de 80% das simulações, mas a queda medida só chega a 5 em cerca de metade, e quase todas as outras mandam repetir. Mais gente não muda isso. Quem não aceita esse custo troca a regra antes de começar, por exemplo publicar com o intervalo todo acima de zero",
      },
    ],
    tools: ["Python do próprio site", "Google Planilhas ou LibreOffice Calc"],
    resources: [
      {
        kind: "documentacao",
        title: "GrowthBook: como os resultados são calculados",
        url: "https://docs.growthbook.io/statistics/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "ASA: declaração sobre o valor-p (PDF)",
        url: "https://www.amstat.org/docs/default-source/amstat-documents/p-valuestatement.pdf",
        free: true,
        lang: "en",
        note: "Seis princípios curtos, entre eles o de não decidir só por um corte de valor-p.",
      },
      {
        kind: "livro-livre",
        title: "Controlled experiments on the web: análise (PDF)",
        url: "https://exp-platform.com/Documents/GuideControlledExperiments.pdf",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Cole só as contagens dos dois grupos e o plano. Peça a leitura em linguagem comum e a lista do que não se pode afirmar, e confira o intervalo por conta própria.",
      prompt:
        "Plano (resumo): [número que decide, proteções, menor diferença útil, regra de decisão]\nContagens: controle [casos] de [total]; tratamento [casos] de [total]. Proteções observadas: [valores].\n\nCalcule a diferença em pontos e o intervalo de 95% com a biblioteca padrão do Python, mostrando o código. Depois escreva quatro frases para a direção, sem a palavra significativo, e uma lista de frases que eu não devo dizer (por exemplo, sobre chance de a hipótese ser verdadeira). Aplique a regra do plano sem inventar outra.",
    },
    challenge:
      "Escreva o relatório de três experimentos inventados com as contagens deste tópico (queda certa, efeito útil descartado e inconclusivo). Para cada um, diferença, intervalo calculado por você, proteções e decisão segundo a mesma regra. Peça a outra pessoa que diga, lendo só o relatório, qual deles publicaria.",
    mastery: [
      "Lê na ordem: sorteio, proteções, efeito, decisão.",
      "Diferencia descartar um efeito de não conseguir vê-lo.",
      "Descreve o intervalo sem dizer que é a probabilidade do valor verdadeiro.",
      "Separa certeza de importância e decide pela regra escrita.",
    ],
    selfCheck: [
      {
        question:
          "O valor-p saiu 0,04 e a queda foi de 0,6 ponto, com 40 mil sócios por grupo. Publicar?",
        answer:
          "Uma diferença assim seria rara se o lembrete não fizesse nada, mas 0,6 ponto está muito abaixo dos 5 combinados como mínimo. Pela regra do plano, não vale o custo, salvo se o envio for gratuito e sem incômodo, decisão que se escreve à parte.",
      },
      {
        question:
          "O atraso caiu 5 pontos, mas os pedidos para sair da lista dobraram. O que dizer?",
        answer:
          "Que o ganho veio acompanhado de um dano que o plano pôs como limite. Se o limite estourou, a decisão é não publicar como está: mude o texto ou a frequência e teste de novo. Apresentar só a queda seria esconder metade do resultado.",
      },
    ],
  }),

  defineTopic("an-espiar-antes-da-hora", {
    summary:
      "Ver como parar quando parece ganhar e procurar entre muitos recortes fabricam resultado, e o que fazer para olhar o experimento sem se enganar.",
    why: "Todo dia alguém pergunta como está indo o teste. Parar no primeiro dia bom, ou procurar a fatia que venceu, produz vitórias que não se repetem. Simulando experimentos em que nada mudou, dá para contar quantos ganham assim mesmo.",
    subtopics: [
      {
        id: "an-espiar-antes-da-hora--parar-quando-ganha",
        text: "A diferença entre grupos oscila enquanto os dados chegam. Quem para na primeira vez que o valor-p fica abaixo de 0,05 está escolhendo o momento de sorte, e o alarme falso deixa de ser 5%",
      },
      {
        id: "an-espiar-antes-da-hora--simulacao-sem-efeito",
        text: "Simulação com semente 20: 10.000 experimentos sem efeito, 20% nos dois grupos, dez olhadas de 100 pessoas por grupo. Olhando só no fim, 5,4% “ganham”, perto dos 5% combinados; parando na primeira olhada boa, 19,6%",
      },
      {
        id: "an-espiar-antes-da-hora--vinte-fatias",
        text: "Cortar por casa, ferramenta, dia e idade até achar uma fatia que ganha. Simulação com semente 30: 1.000 experimentos, 20 recortes sem efeito algum, 200 pessoas por grupo em cada um. Em 66% há ao menos um recorte abaixo de 0,05, cerca de 1 por experimento; a conta exata, com recortes independentes, dá 64%",
      },
      {
        id: "an-espiar-antes-da-hora--corrigir-comparacoes",
        text: "Correção divide o limite ou ajusta os valores: a de Bonferroni exige 0,05 dividido por 20 em cada recorte, e na simulação a chance de algum falso cai para 4,4%. Holm protege do mesmo jeito sendo menos rígida; Benjamini-Hochberg controla outra coisa, a fração de falsos entre os achados",
      },
      {
        id: "an-espiar-antes-da-hora--metodo-sequencial",
        text: "Se é preciso olhar no caminho, use um método feito para isso (teste sequencial), decidido no plano: ele mantém o alarme falso ao custo de intervalos mais largos. Escolhido depois de ver o resultado, vira mais uma chance de ganhar",
      },
      {
        id: "an-espiar-antes-da-hora--parar-por-dano",
        text: "Parar porque a mensagem está indo para quem não devia, ou porque as reclamações dispararam, é segurança, não vitória. Escreva no plano o limite de dano e quem pode parar, e acompanhe esse número quando quiser",
      },
      {
        id: "an-espiar-antes-da-hora--fatia-vira-hipotese",
        text: "Achou que o lembrete funciona na casa Ilha? Escreva como hipótese para um próximo teste, com o público e o tamanho próprios. Não entra como resultado deste",
      },
      {
        id: "an-espiar-antes-da-hora--registrar-olhadas",
        text: "Anote cada vez que alguém viu o resultado, o que viu e o que decidiu, e quantos recortes foram testados. Quem lê o relatório precisa saber quantas chances de ganhar foram dadas",
      },
    ],
    tools: ["Python do próprio site, para as simulações", "Planilha, para o registro de olhadas"],
    resources: [
      {
        kind: "documentacao",
        title: "GrowthBook: teste sequencial",
        url: "https://docs.growthbook.io/statistics/sequential",
        free: true,
        lang: "en",
        note: "Explica o problema de espiar e o que se paga para poder olhar.",
      },
      {
        kind: "documentacao",
        title: "GrowthBook: correção para muitas comparações",
        url: "https://docs.growthbook.io/statistics/multiple-corrections",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GrowthBook: armadilhas da experimentação",
        url: "https://docs.growthbook.io/using/experimentation-problems",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça o código da simulação e altere os parâmetros você mesmo, porque o aprendizado está em ver o número subir. Desconfie de explicação que não venha com contagem.",
      prompt:
        "Escreva, só com a biblioteca padrão do Python e semente fixa, uma simulação de experimentos em que os dois grupos têm a mesma taxa [p]. Compare três regras: olhar apenas no fim; olhar [k] vezes e parar na primeira com valor-p abaixo de 0,05; testar [m] recortes e ficar com o melhor. Imprima a fração de vitórias falsas de cada regra.\n\nDepois acrescente a correção de Bonferroni aos recortes e diga, sem jargão, o que ela resolve e o que não resolve no caso de parar cedo.",
    },
    challenge:
      "Rode a simulação com 2 olhadas, 10 olhadas e 30 olhadas, com a semente anotada, e desenhe a fração de vitórias falsas numa tabela. Depois escreva o trecho do plano de um experimento que diz quando se olha, o que se olha, quem pode parar por dano e o que fazer com uma fatia que chamar atenção.",
    mastery: [
      "Mostra por simulação o que parar cedo faz com o alarme falso.",
      "Conta recortes testados e informa esse número.",
      "Separa parada por dano de parada por vitória.",
      "Trata achado de fatia como hipótese do próximo teste.",
    ],
    selfCheck: [
      {
        question:
          "No quinto dia o valor-p é 0,03 e a gerente quer encerrar e publicar. O que responde?",
        answer:
          "Que o plano previa o tamanho completo e que olhar e parar assim aumenta a chance de vitória falsa: na simulação com dez olhadas, passou de cerca de 5% para cerca de 20%. Segue até o fim, ou, se havia método sequencial no plano, aplica o limite dele.",
      },
      {
        question: "Entre vinte recortes, a casa Ilha deu resultado forte. É inútil?",
        answer:
          "Não é inútil, só não é prova. Com vinte recortes, um assim aparece por sorte com frequência. Guarde como pergunta para um teste novo, só com a casa Ilha ou com sorteio que a tenha em número suficiente.",
      },
    ],
  }),

  defineTopic("an-quando-nao-da-para-sortear", {
    summary:
      "Quando a mudança não foi sorteada, comparar o antes e o depois de um grupo com o de outro que não mudou, e escrever a hipótese que sustenta a comparação sem poder prová-la.",
    why: "A multa nova valeu para a rede inteira de um dia para o outro, ou a casa Serra mudou o horário sozinha. Não houve sorteio. Comparar março com fevereiro atribui à mudança tudo o que a estação, o feriado e a gente nova fizeram. Um grupo ao lado que não recebeu a mudança ajuda a descontar isso.",
    subtopics: [
      {
        id: "an-quando-nao-da-para-sortear--antes-e-depois-sozinho",
        text: "Antes e depois sem comparação só diz que mudou, não que a mudança causou. Liste o que mais aconteceu no intervalo (chuva, mutirão, feriado) antes de qualquer conta",
      },
      {
        id: "an-quando-nao-da-para-sortear--grupo-ao-lado",
        text: "Procure quem vive o mesmo mundo e não recebeu a mudança: outra casa, outra rede, um tipo de empréstimo fora da regra. Quanto mais parecido antes, melhor o desconto. Se ela pegou a rede inteira, dentro dela não há outra casa para comparar: procure outra rede ou um empréstimo fora da regra e, sem isso, mostre a série longa de antes e diga que não separou a causa",
      },
      {
        id: "an-quando-nao-da-para-sortear--diferenca-das-diferencas",
        text: "Inventado: atraso na casa que mudou vai de 12% para 9%, e na que não mudou de 11% para 10%. A diferença das diferenças é (9 − 12) − (10 − 11) = −2 pontos: o que sobra depois de tirar o movimento comum",
      },
      {
        id: "an-quando-nao-da-para-sortear--andavam-juntos",
        text: "A conta supõe que sem a mudança os dois seguiriam em paralelo. Desenhe a série dos dois por vários períodos anteriores antes de calcular: se já se afastavam, o número não vale",
      },
      {
        id: "an-quando-nao-da-para-sortear--duas-series",
        text: "Duas séries inventadas, atraso em % nos três meses antes. Juntas: a casa que muda faz 13, 11, 12 e a de comparação 12, 10, 11, sempre 1 ponto de distância; depois, 9 e 10, e a diferença das diferenças é −2. Afastando-se: a que muda vinha de 14, 12, 10 e a outra parada em 11, 11, 11; depois, 9 e 10 também dão −2, mas quem caía 2 pontos por mês chegaria a 8 sem mudança nenhuma, e ficou em 9",
      },
      {
        id: "an-quando-nao-da-para-sortear--corte-por-regra",
        text: "Quando a regra separa por uma linha (só ferramentas acima de certo valor pedem fiador), compare os que ficaram logo abaixo e logo acima, sabendo que a conclusão vale perto da linha e que as pessoas podem contorná-la",
      },
      {
        id: "an-quando-nao-da-para-sortear--corte-por-data",
        text: "Se a linha é uma data (a regra vale para o que sair a partir do dia 10), compare os empréstimos dos dias logo antes e logo depois e desconfie de quem correu para retirar antes da virada",
      },
      {
        id: "an-quando-nao-da-para-sortear--uma-casa-so",
        text: "Com uma casa mudando e uma de comparação, um evento local (a gerente nova) se confunde com a mudança. Diga que é um caso, e use mais de uma casa de controle quando houver",
      },
      {
        id: "an-quando-nao-da-para-sortear--antecipacao-e-vazamento",
        text: "Se o aviso veio antes da regra, o comportamento muda cedo; se sócios migram para a casa de comparação, ela deixa de ser comparação. Verifique os dois",
      },
      {
        id: "an-quando-nao-da-para-sortear--dizer-o-que-nao-se-prova",
        text: "Escreva: esta estimativa vale se as duas casas tivessem seguido juntas sem a mudança, e isso não se testa. Diga o que você viu a favor, o que viu contra e o quanto o número se mexe com outra comparação",
      },
    ],
    tools: [
      "Planilha com gráfico de linhas",
      "SQL do próprio site para as médias por período e casa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GOV.UK: estudo antes e depois",
        url: "https://www.gov.uk/guidance/before-and-after-study-comparative-studies",
        free: true,
        lang: "en",
        note: "Explica por que o desenho sem controle não isola a causa.",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: The Magenta Book, guia de avaliação",
        url: "https://www.gov.uk/government/publications/the-magenta-book",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT OpenCourseWare: análise de dados para ciências sociais (14.310x)",
        url: "https://ocw.mit.edu/courses/14-310x-data-analysis-for-social-scientists-spring-2023/",
        free: true,
        lang: "en",
        note: "A descrição do curso lista estatística, regressão e desenho de experimentos; os exemplos usam R.",
      },
    ],
    ai: {
      strategy:
        "Desenhe no papel a série das duas casas antes de perguntar. Peça ao assistente motivos concretos para a hipótese de paralelismo falhar e verifique um por um no dado.",
      prompt:
        "Mudança: [o que mudou, quando, em qual casa]. Casa de comparação: [qual]. Médias por mês antes e depois das duas (inventadas): [tabela].\n\n1. Calcule a diferença das diferenças mostrando as quatro médias.\n2. Diga se as séries anteriores sustentam a hipótese de que andavam juntas, citando os valores.\n3. Liste cinco acontecimentos plausíveis numa rede de bairro que quebrariam a comparação e como conferir cada um.\nNão use a palavra provou e diga o que faltaria para ter mais confiança.",
    },
    challenge:
      "Invente doze meses de atraso para duas casas, com mudança no sétimo mês em uma delas. Faça um conjunto em que as séries andavam juntas e outro em que já se afastavam. Calcule a diferença das diferenças nos dois, desenhe as linhas e escreva por que o mesmo número merece confiança num caso e não no outro.",
    mastery: [
      "Mostra por que o antes e depois sozinho não isola a mudança.",
      "Calcula a diferença das diferenças e lê o sinal.",
      "Verifica o paralelismo anterior no gráfico antes de calcular.",
      "Declara a hipótese que não dá para provar e o que a ameaça.",
    ],
    selfCheck: [
      {
        question:
          "As duas casas caíram 3 pontos depois da mudança, mas só uma recebeu a mudança. Qual o efeito estimado?",
        answer:
          "Zero: a diferença das diferenças é (−3) − (−3). A queda veio de algo comum às duas. Sem a casa de comparação, o relatório teria atribuído os 3 pontos à mudança.",
      },
      {
        question:
          "Antes da mudança, a casa mudada caía 1 ponto por mês e a outra ficava parada. Que problema há?",
        answer:
          "Elas não andavam juntas: a primeira já vinha caindo. A diferença das diferenças atribuiria essa tendência à mudança e exageraria o efeito. Procure outra casa de comparação ou diga que os dados não separam a tendência do efeito.",
      },
    ],
  }),
];
