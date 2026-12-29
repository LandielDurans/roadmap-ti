import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "rd-camadas-e-encapsulamento",
  opening:
    "Na véspera de um recital no auditório `farol`, o técnico troca o cabo de cobre do computador `piano` por uma conexão Wi-Fi provisória para testar o áudio. O aplicativo de partituras continua funcionando sem alterar uma única linha de configuração. Horas depois, a transmissão para a `matriz` para de chegar e ninguém sabe se o defeito está no cabo, no comutador, no roteador ou no programa de áudio. Como a rede consegue trocar o meio físico sem quebrar os aplicativos e como essa mesma estrutura aponta onde procurar uma falha?",
  goal: "No fim você relaciona o modelo TCP/IP aos níveis L1 a L7 do OSI, calcula o tamanho de cada envelope durante o encapsulamento e usa a ordem das camadas para isolar falhas da camada física até a aplicação.",
  chapters: [
    {
      id: "por-que-dividir-em-camadas",
      title: "Por que empilhar em camadas: TCP/IP e OSI",
      covers: [
        "rd-camadas-e-encapsulamento--por-que-dividir",
        "rd-camadas-e-encapsulamento--tcpip-versus-osi",
      ],
      blocks: [
        {
          k: "texto",
          text: "Se um navegador precisasse saber como gerar pulsos elétricos em cobre, feixes de luz em fibra óptica e ondas de rádio em Wi-Fi, qualquer cabo novo obrigaria a reescrever todos os programas do computador. A engenharia de redes resolve isso dividindo o trabalho em camadas independentes. Cada camada cumpre um contrato pequeno e conversa fisicamente apenas com as camadas vizinhas dentro da mesma máquina, enquanto troca informações de forma lógica com a camada equivalente no destino.",
        },
        {
          k: "texto",
          text: "Na prática da internet real, a pilha implementada nos sistemas operacionais segue o modelo TCP/IP, formalizado na RFC 1122 em quatro camadas: Acesso à Rede, Internet, Transporte e Aplicação. Ao mesmo tempo, o modelo OSI (Open Systems Interconnection, interconexão de sistemas abertos) divide o mesmo processo em sete níveis numerados de L1 a L7: Física, Enlace, Rede, Transporte, Sessão, Apresentação e Aplicação.",
        },
        {
          k: "tabela",
          caption: "Correspondência entre o modelo TCP/IP (4 camadas) e o modelo OSI (7 camadas)",
          head: ["Camada TCP/IP", "Equivalente OSI", "Função principal na rede"],
          rows: [
            [
              "Aplicação",
              "L7 Aplicação, L6 Apresentação, L5 Sessão",
              "Protocolos usados pelos programas, como HTTP e DNS",
            ],
            [
              "Transporte",
              "L4 Transporte",
              "Entrega processo a processo usando portas (TCP e UDP)",
            ],
            ["Internet", "L3 Rede", "Endereçamento IP e escolha de rotas entre redes diferentes"],
            [
              "Acesso à Rede",
              "L2 Enlace e L1 Física",
              "Quadros com MAC no enlace local e sinais no cabo, fibra ou rádio",
            ],
          ],
        },
        {
          k: "texto",
          text: "Mesmo usando a pilha TCP/IP nos roteadores e servidores do Contratempo, engenheiros de rede falam o tempo todo em L1, L2, L3, L4 e L7. A numeração do OSI sobreviveu como língua franca porque separa claramente o meio físico (L1) do controle de enlace (L2), evitando ambiguidade quando alguém precisa dizer se o defeito está no conector da fibra ou na tabela de endereços MAC do comutador.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ce-tcpip-osi-papel",
            kind: "quiz",
            level: "aquecimento",
            title: "Por que L1 a L7 continuam no vocabulário diário?",
            prompt:
              "A rede do conservatório Contratempo roda a pilha TCP/IP de quatro camadas, mas os relatórios técnicos sempre citam L1, L2, L3 e L7. Qual explicação descreve corretamente a relação entre os dois modelos?",
            options: [
              {
                text: "A pilha executada é TCP/IP, mas os números L1 a L7 do OSI servem de vocabulário comum.",
                correct: true,
                feedback:
                  "Exato: TCP/IP descreve os protocolos reais da internet, enquanto os números do OSI oferecem rótulos curtos e sem ambiguidade, separando L1 de L2.",
              },
              {
                text: "Os roteadores antigos usam OSI e apenas computadores modernos usam TCP/IP.",
                correct: false,
                feedback:
                  "Tanto roteadores quanto servidores atuais implementam TCP/IP; o OSI é usado hoje como modelo de referência e vocabulário.",
              },
              {
                text: "O modelo TCP/IP não possui camada de enlace nem meio físico, por isso depende do OSI para enviar sinais.",
                correct: false,
                feedback:
                  "O modelo TCP/IP agrupa enlace e meio físico na camada de Acesso à Rede; ele não deixa essas funções de fora.",
              },
              {
                text: "Cada pacote na internet precisa carregar sete cabeçalhos separados, um para cada camada do OSI.",
                correct: false,
                feedback:
                  "Na pilha TCP/IP, Sessão, Apresentação e Aplicação são tratadas juntas na camada de Aplicação, sem três cabeçalhos obrigatórios separados.",
              },
            ],
            hints: [
              "Compare quantas camadas existem na base do TCP/IP (Acesso à Rede) e na base do OSI (L1 e L2).",
            ],
            explain:
              "Separar o que é implementação real (TCP/IP) do que é vocabulário de referência (L1 a L7 do OSI) evita confusão ao ler manuais de comutadores, firewalls e roteadores.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ce-mapear-camadas-osi",
            kind: "associar",
            level: "aquecimento",
            title: "Ligue cada número do OSI à sua responsabilidade",
            prompt:
              "Relacione cada camada numerada do modelo OSI com a função que ela desempenha no tráfego do Contratempo.",
            pairs: [
              {
                left: "L1 (Física)",
                right: "Transforma bits em pulsos elétricos, luz na fibra ou ondas de rádio",
              },
              {
                left: "L2 (Enlace)",
                right: "Entrega quadros entre vizinhos na mesma rede local usando MAC",
              },
              {
                left: "L3 (Rede)",
                right: "Encaminha pacotes entre unidades diferentes usando endereços IP",
              },
              {
                left: "L4 (Transporte)",
                right: "Identifica o processo de destino com portas TCP ou UDP",
              },
            ],
            hints: [
              "Comece de baixo para cima: sinal no fio (L1), vizinho local (L2), entre redes (L3) e portas (L4).",
            ],
            explain:
              "Ter L1, L2, L3 e L4 na ponta da língua permite ler qualquer diagrama ou sintoma sabendo na hora qual peça da pilha está em jogo.",
          },
        },
      ],
    },
    {
      id: "pdu-e-encapsulamento",
      title: "PDU e o empilhamento de envelopes na saída",
      covers: [
        "rd-camadas-e-encapsulamento--unidades-pdu",
        "rd-camadas-e-encapsulamento--encapsulamento-descendo",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quando o estúdio `piano` envia um pedido ao servidor de partituras na `matriz`, o dado atravessa a pilha de cima para baixo ganhando um novo envelope a cada degrau. Esse processo chama-se encapsulamento. Em cada camada, o bloco resultante recebe um nome técnico chamado PDU (Protocol Data Unit, unidade de dados de protocolo).",
        },
        {
          k: "diagrama",
          caption:
            "Encapsulamento descendo pela pilha: cada camada adiciona seu cabeçalho ao bloco recebido",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "l7", label: "L7 Aplicação", hint: "Mensagem / dados", accent: true },
              { id: "l4", label: "L4 Transporte", hint: "Segmento (TCP) ou Datagrama (UDP)" },
              { id: "l3", label: "L3 Rede", hint: "Pacote (+ cabeçalho IP)" },
              { id: "l2", label: "L2 Enlace", hint: "Quadro (+ MAC e FCS)" },
              { id: "l1", label: "L1 Física", hint: "Bits / sinal no meio", accent: true },
            ],
            edges: [
              { from: "l7", to: "l4" },
              { from: "l4", to: "l3" },
              { from: "l3", to: "l2" },
              { from: "l2", to: "l1" },
            ],
          },
        },
        {
          k: "texto",
          text: "A camada de Aplicação produz a mensagem (também chamada carga útil). A camada de Transporte cola um cabeçalho com porta de origem, porta de destino e controles, formando um segmento no TCP (20 bytes no formato padrão) ou um datagrama no UDP (8 bytes). Em seguida, a camada de Rede cola o cabeçalho IPv4 (20 bytes sem opções) com os IPs de origem e destino e o TTL, formando o pacote.",
        },
        {
          k: "texto",
          text: "Por fim, a camada de Enlace envolve o pacote IP com o cabeçalho Ethernet de 14 bytes (MAC de destino, MAC de origem e tipo do protocolo interno) e anexa no final um trailer de 4 bytes chamado FCS (Frame Check Sequence, sequência de verificação de quadro), formando o quadro pronto para virar bits na camada Física.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ce-ordem-encapsulamento",
            kind: "ordenar",
            level: "aquecimento",
            title: "A ordem das PDUs ao enviar uma partitura",
            prompt:
              "Ordene as cinco unidades de dados (PDUs) no sentido do encapsulamento, desde a criação pelo aplicativo até a transmissão física no cabo.",
            items: [
              "Mensagem gerada pela aplicação de partituras (L7)",
              "Segmento TCP com portas de origem e destino (L4)",
              "Pacote IPv4 com endereços IP e TTL (L3)",
              "Quadro Ethernet com endereços MAC e FCS (L2)",
              "Sequência de bits convertida em sinal elétrico ou óptico (L1)",
            ],
            hints: [
              "O encapsulamento sempre desce da aplicação (L7) até o cabo físico (L1).",
              "O cabeçalho IP (pacote) envolve o segmento TCP, e o quadro Ethernet envolve o pacote IP.",
            ],
            explain:
              "Cada camada trata o bloco que recebeu de cima como carga opaca e apenas acrescenta suas próprias informações de controle antes de passar adiante.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ce-montar-envelope",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Calcule o tamanho de cada PDU no encapsulamento",
            prompt:
              'Complete `encapsular(carga_bytes, transporte)` em Python para calcular o tamanho total (em bytes) após cada camada de encapsulamento:\n- `transporte` pode ser `"tcp"` (cabeçalho de 20 bytes) ou `"udp"` (cabeçalho de 8 bytes), aceitando maiúsculas ou minúsculas.\n- A camada L3 usa IPv4 padrão (20 bytes de cabeçalho).\n- A camada L2 usa Ethernet padrão (14 bytes de cabeçalho + 4 bytes de trailer FCS = 18 bytes).\n- Devolva um dicionário com as chaves `"l4"`, `"l3"` e `"l2"` contendo o tamanho acumulado em bytes após cada camada.\n- Se `carga_bytes < 0` ou `transporte` não for `"tcp"` nem `"udp"`, lance `ValueError`.',
            setup: `def levantou_value_error(fn):
    try:
        fn()
        return False
    except ValueError:
        return True
`,
            starter: `def encapsular(carga_bytes, transporte="tcp"):
    # Corrija para somar os cabeçalhos de L4, L3 e L2
    return {"l4": carga_bytes, "l3": carga_bytes, "l2": carga_bytes}


print(encapsular(100, "tcp"))
`,
            solution: `def encapsular(carga_bytes, transporte="tcp"):
    if carga_bytes < 0:
        raise ValueError("carga negativa")
    proto = str(transporte).strip().lower()
    if proto == "tcp":
        cab_l4 = 20
    elif proto == "udp":
        cab_l4 = 8
    else:
        raise ValueError("transporte invalido")
    l4 = carga_bytes + cab_l4
    l3 = l4 + 20
    l2 = l3 + 14 + 4
    return {"l4": l4, "l3": l3, "l2": l2}


print(encapsular(100, "tcp"))
`,
            tests: [
              {
                name: "soma 20 B de TCP, 20 B de IPv4 e 18 B de Ethernet sobre 100 B de carga",
                hint: "100 + 20 = 120 (L4); 120 + 20 = 140 (L3); 140 + 18 = 158 (L2).",
                expr: 'encapsular(100, "tcp")',
                expect: "{'l4': 120, 'l3': 140, 'l2': 158}",
              },
              {
                name: "usa 8 B para UDP e aceita maiúsculas",
                hint: "Normalize o texto de `transporte` com `.lower()` antes de comparar.",
                expr: 'encapsular(50, "UDP")',
                expect: "{'l4': 58, 'l3': 78, 'l2': 96}",
              },
              {
                name: "carga de 0 bytes devolve apenas a soma dos cabeçalhos",
                expr: 'encapsular(0, "tcp")',
                expect: "{'l4': 20, 'l3': 40, 'l2': 58}",
              },
              {
                name: "recusa carga negativa com ValueError",
                hint: "Verifique `if carga_bytes < 0: raise ValueError(...)` antes de somar.",
                expr: 'levantou_value_error(lambda: encapsular(-5, "tcp"))',
                expect: "True",
              },
              {
                name: "recusa transporte desconhecido com ValueError",
                hint: "Aceite apenas `tcp` e `udp`, lançando `ValueError` para qualquer outro nome.",
                expr: 'levantou_value_error(lambda: encapsular(10, "icmp"))',
                expect: "True",
              },
            ],
            hints: [
              "Guarde o tamanho de cada camada numa variável e some o próximo cabeçalho em cima dela.",
              "O Ethernet acrescenta 14 bytes na frente e 4 bytes de FCS no final, totalizando 18 bytes.",
            ],
            explain:
              "Uma mensagem de 100 bytes em TCP sobre IPv4 e Ethernet sai no fio com 158 bytes: 20 de TCP, 20 de IPv4 e 18 de quadro Ethernet. Enxergar cada camada somando seu envelope torna óbvio de onde vem o tamanho final no cabo.",
          },
        },
      ],
    },
    {
      id: "desencapsulamento-e-equipamentos",
      title: "Desencapsulamento, trailers e onde cada aparelho atua",
      covers: [
        "rd-camadas-e-encapsulamento--desencapsulamento-e-trailers",
        "rd-camadas-e-encapsulamento--onde-cada-equipamento-atua",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quando o sinal chega ao destino, acontece o caminho inverso, chamado desencapsulamento. A placa de rede recebe os bits, remonta o quadro e confere primeiro o trailer FCS de 4 bytes no final. Se o cálculo de verificação não bater com os bytes recebidos, o quadro foi corrompido no caminho e é descartado silenciosamente na camada L2 antes mesmo de incomodar o sistema operacional.",
        },
        {
          k: "pense",
          question:
            "Por que o verificador de integridade FCS fica no final do quadro Ethernet (trailer) e não no cabeçalho?",
          answer:
            "Porque o FCS depende de todos os bytes do quadro. Colocá-lo no final permite que a placa de rede calcule a soma de verificação enquanto transmite os bytes pelo fio e anexe os 4 bytes ao terminar, sem precisar segurar o quadro inteiro em memória antes de iniciar o envio.",
        },
        {
          k: "texto",
          text: "Com o FCS aprovado, a placa remove o cabeçalho Ethernet e entrega o pacote IP ao sistema operacional. A camada L3 confere o endereço IP de destino e lê o campo de protocolo interno para saber se deve passar o conteúdo para o módulo TCP ou UDP. A camada L4 lê o número da porta de destino e entrega a mensagem limpa ao aplicativo que está ouvindo naquela porta.",
        },
        {
          k: "texto",
          text: "No meio do trajeto, porém, os equipamentos de rede não abrem todos os envelopes: cada um desencapsula apenas até a camada necessária para tomar sua decisão. Isso economiza processamento e mantém as responsabilidades separadas.",
        },
        {
          k: "tabela",
          caption: "Até qual camada cada equipamento típico do Contratempo abre o tráfego",
          head: ["Equipamento", "Camada de atuação", "O que lê para decidir"],
          rows: [
            [
              "Cabo, fibra e transceptor",
              "L1 Física",
              "Apenas sinal elétrico ou óptico, sem ler endereços",
            ],
            ["Comutador (switch) L2", "Até L2 Enlace", "Endereços MAC do quadro Ethernet"],
            [
              "Roteador (router)",
              "Até L3 Rede",
              "Endereço IP de destino e TTL; recria o quadro L2 na saída",
            ],
            [
              "Firewall com estado",
              "Até L3 e L4",
              "IPs, protocolo e portas TCP/UDP, acompanhando sessões",
            ],
            [
              "Proxy ou balanceador web",
              "Até L7 Aplicação",
              "Cabeçalhos HTTP, caminhos de URL e certificados",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ce-fcs-no-trailer",
            kind: "quiz",
            level: "pratica",
            title: "O que acontece quando o FCS falha na chegada?",
            prompt:
              "Um cabo danificado na sala técnica da `matriz` altera dois bits de um quadro Ethernet antes de ele chegar à placa de rede do servidor `partituras`. O que a placa de rede faz ao conferir o trailer FCS?",
            options: [
              {
                text: "Descarta o quadro ainda na camada L2 sem entregá-lo à camada IP.",
                correct: true,
                feedback:
                  "Correto: o FCS detecta corrupção física no enlace e descarta o quadro danificado em L2, incrementando o contador de erros da interface.",
              },
              {
                text: "Corrige automaticamente os dois bits usando o cabeçalho IPv4.",
                correct: false,
                feedback:
                  "O FCS do Ethernet detecta erros, mas não corrige bits trocados, e a placa ainda nem abriu o cabeçalho IPv4.",
              },
              {
                text: "Entrega o quadro corrompido ao navegador para que o usuário decida se aceita.",
                correct: false,
                feedback:
                  "Quadros com FCS inválido são barrados pela própria placa de rede antes de subir para o sistema operacional.",
              },
              {
                text: "Diminui o TTL em 1 e reenvia o quadro de volta ao comutador.",
                correct: false,
                feedback:
                  "A placa de rede final não atua como roteador nem devolve quadros corrompidos; ela descarta e registra o erro.",
              },
            ],
            hints: ["Lembre do papel do verificador de 4 bytes no final do quadro Ethernet."],
            explain:
              "Descartar quadros corrompidos logo na entrada L2 impede que dados inválidos contaminem as camadas superiores. Se o transporte usar TCP, ele perceberá a falta do segmento e pedirá retransmissão.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ce-equipamentos-por-camada",
            kind: "lacunas",
            level: "pratica",
            title: "Até onde cada equipamento desencapsula?",
            prompt:
              "Complete a ficha técnica da sala de equipamentos do Contratempo com o nome da camada (no formato `L1`, `L2`, `L3`, `L4` ou `L7`) ou do termo técnico pedido.",
            lang: "texto",
            template:
              "1. Um comutador Ethernet tradicional abre o trafego apenas ate a camada {{1}} para ler o endereco MAC.\n2. Um roteador abre ate a camada {{2}} para consultar o endereco IP de destino e descontar 1 do TTL.\n3. Um firewall com estado inspeciona IPs e tambem as portas de origem e destino na camada {{3}}.\n4. O verificador de integridade de 4 bytes no final do quadro Ethernet chama-se {{4}}.",
            blanks: [
              { accept: ["L2"], ignoreCase: true },
              { accept: ["L3"], ignoreCase: true },
              { accept: ["L4"], ignoreCase: true },
              { accept: ["FCS", "Frame Check Sequence"], ignoreCase: true },
            ],
            hints: [
              "As três primeiras lacunas pedem códigos no formato `L2`, `L3` e `L4`.",
              "A quarta lacuna pede a sigla de três letras do trailer Ethernet.",
            ],
            explain:
              "Saber o teto de leitura de cada aparelho evita expectativas impossíveis, como pedir a um comutador L2 puro que bloqueie uma URL específica de camada L7.",
          },
        },
      ],
    },
    {
      id: "custo-dos-cabecalhos",
      title: "O custo de empilhar envelopes no fio",
      covers: ["rd-camadas-e-encapsulamento--custo-de-cabecalhos"],
      blocks: [
        {
          k: "texto",
          text: "A divisão em camadas traz flexibilidade, mas não sai de graça: cada cabeçalho consome bytes do espaço disponível no quadro. No Ethernet padrão, o limite máximo da carga entregue pela camada L3 é o MTU (Maximum Transmission Unit, unidade máxima de transmissão) de 1500 bytes.",
        },
        {
          k: "texto",
          text: "Dentro desses 1500 bytes, um pacote IPv4 padrão consome 20 bytes de cabeçalho e o segmento TCP padrão consome outros 20 bytes. Sobram 1460 bytes úteis para os dados da aplicação. Some ainda os 18 bytes do envelope Ethernet (14 de cabeçalho e 4 de FCS) e o quadro inteiro ocupa 1518 bytes no fio para carregar 1460 bytes de música ou partitura: um aproveitamento acima de 96 por cento.",
        },
        {
          k: "comparacao",
          left: {
            title: "Pacote cheio (1460 B de dados)",
            verdict: "prefira",
            text: "58 bytes de envelopes (Ethernet + IPv4 + TCP) para 1460 bytes de carga útil. Mais de 96 por cento dos bytes no fio são informação real da aplicação.",
          },
          right: {
            title: "Pacote minúsculo (10 B de dados)",
            verdict: "evite",
            text: "Os mesmos 58 bytes de envelopes para carregar apenas 10 bytes úteis (68 bytes no total). Quase 85 por cento do tráfego vira apenas controle.",
          },
        },
        {
          k: "texto",
          text: "É por isso que enviar milhares de mensagens minúsculas separadas desperdiça banda e sobrecarrega os roteadores com muito mais pacotes por segundo. Agrupar dados em blocos maiores aproxima o envio do teto útil de 1460 bytes por pacote.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ce-carga-util-1500",
            kind: "numero",
            level: "aquecimento",
            title: "Quanto sobra para a aplicação num quadro Ethernet padrão?",
            prompt:
              "Em um enlace Ethernet com MTU de 1500 bytes, um envio usa cabeçalho IPv4 de 20 bytes e cabeçalho TCP de 20 bytes, sem opções extras. Qual é o máximo de bytes úteis da aplicação que cabe em um único pacote?",
            answer: 1460,
            tolerance: 0,
            unit: "bytes",
            hints: [
              "O MTU de 1500 bytes já representa a carga dentro do quadro Ethernet, ou seja, inclui IPv4, TCP e dados da aplicação.",
              "Subtraia os 20 bytes de IPv4 e os 20 bytes de TCP dos 1500 bytes.",
            ],
            explain:
              "O MTU de 1500 bytes limita o tamanho do pacote IP. Descontando 20 bytes de IPv4 e 20 bytes de TCP, restam 1460 bytes de carga útil por segmento (valor que mais adiante você conhecerá como MSS).",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ce-eficiencia-quadro",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Meça o peso dos cabeçalhos em um envio inteiro",
            prompt:
              'Complete `resumo_envio(total_dados, mtu=1500, cab_l3=20, cab_l4=20, overhead_l2=18)` para calcular o custo total de encapsular `total_dados` bytes da aplicação:\n- Cada pacote carrega no máximo `util_por_pacote = mtu - cab_l3 - cab_l4` bytes de dados.\n- Calcule quantos pacotes são necessários (arredondando para cima, sem cortar o último pedaço).\n- `bytes_fio` é a soma de `total_dados` com os cabeçalhos (`cab_l3 + cab_l4 + overhead_l2`) de todos os pacotes enviados.\n- `aproveitamento` é `round((total_dados / bytes_fio) * 100, 2)`.\n- Se `total_dados <= 0`, devolva `{"pacotes": 0, "bytes_fio": 0, "aproveitamento": 0.0}`.',
            starter: `def resumo_envio(total_dados, mtu=1500, cab_l3=20, cab_l4=20, overhead_l2=18):
    if total_dados <= 0:
        return {"pacotes": 0, "bytes_fio": 0, "aproveitamento": 0.0}
    util = mtu - cab_l3 - cab_l4
    pacotes = total_dados // util
    bytes_fio = total_dados + pacotes * (cab_l3 + cab_l4)
    return {
        "pacotes": pacotes,
        "bytes_fio": bytes_fio,
        "aproveitamento": round((total_dados / bytes_fio) * 100, 2),
    }


print(resumo_envio(3000))
`,
            solution: `import math


def resumo_envio(total_dados, mtu=1500, cab_l3=20, cab_l4=20, overhead_l2=18):
    if total_dados <= 0:
        return {"pacotes": 0, "bytes_fio": 0, "aproveitamento": 0.0}
    util = mtu - cab_l3 - cab_l4
    pacotes = math.ceil(total_dados / util)
    cab_por_pacote = cab_l3 + cab_l4 + overhead_l2
    bytes_fio = total_dados + pacotes * cab_por_pacote
    return {
        "pacotes": pacotes,
        "bytes_fio": bytes_fio,
        "aproveitamento": round((total_dados / bytes_fio) * 100, 2),
    }


print(resumo_envio(3000))
`,
            tests: [
              {
                name: "3000 bytes exigem 3 pacotes e incluem L2, L3 e L4 em cada um",
                hint: "3000 / 1460 dá 2 pacotes cheios e sobram 80 bytes para um terceiro pacote. Não esqueça `overhead_l2`.",
                expr: "resumo_envio(3000)",
                expect: "{'pacotes': 3, 'bytes_fio': 3174, 'aproveitamento': 94.52}",
              },
              {
                name: "múltiplo exato de 1460 não cria pacote extra",
                hint: "2920 bytes cabem em exatamente 2 pacotes de 1460 bytes.",
                expr: "resumo_envio(2920)",
                expect: "{'pacotes': 2, 'bytes_fio': 3036, 'aproveitamento': 96.18}",
              },
              {
                name: "mensagem pequena de 10 bytes mostra baixo aproveitamento",
                expr: "resumo_envio(10)",
                expect: "{'pacotes': 1, 'bytes_fio': 68, 'aproveitamento': 14.71}",
              },
              {
                name: "respeita cabeçalho UDP de 8 bytes e MTU customizado",
                expr: "resumo_envio(2000, mtu=1000, cab_l3=20, cab_l4=8, overhead_l2=18)",
                expect: "{'pacotes': 3, 'bytes_fio': 2138, 'aproveitamento': 93.55}",
              },
              {
                name: "zero bytes devolve tudo zerado sem dividir por zero",
                expr: "resumo_envio(0)",
                expect: "{'pacotes': 0, 'bytes_fio': 0, 'aproveitamento': 0.0}",
              },
            ],
            hints: [
              "`math.ceil(total_dados / util)` ou `(total_dados + util - 1) // util` garante o arredondamento para cima sem pacote sobrando no múltiplo exato.",
              "Cada pacote carrega `cab_l3 + cab_l4 + overhead_l2` bytes de envelope além dos dados.",
            ],
            explain:
              "Com 10 bytes úteis, o aproveitamento cai para 14,71 por cento; com 2920 bytes cheios em dois quadros, sobe para 96,18 por cento. A conta mostra na prática por que pacotes cheios rendem muito mais no mesmo enlace.",
          },
        },
      ],
    },
    {
      id: "camadas-no-diagnostico",
      title: "Usando as camadas como roteiro de diagnóstico",
      covers: ["rd-camadas-e-encapsulamento--camadas-como-roteiro-de-diagnostico"],
      blocks: [
        {
          k: "texto",
          text: "Quando o áudio de um recital no `farol` para de chegar à `matriz`, o erro caro de quem está começando é abrir o aplicativo de áudio e sair trocando configurações antes de conferir se o cabo está aceso. Como cada camada depende das camadas abaixo dela, uma falha em L1 derruba automaticamente L2, L3, L4 e L7.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "L1 (Física): confirmar luz de link acesa, cabo encaixado e ausência de danos ou sujeira no conector.",
            "L2 (Enlace): conferir se a interface está ativa e enxergando o MAC do vizinho local (comutador ou gateway).",
            "L3 (Rede): testar alcance IP até o gateway e até o servidor de destino na `matriz`.",
            "L4 (Transporte): verificar se a porta TCP ou UDP do serviço está aberta e sem bloqueio de firewall.",
            "L7 (Aplicação): só com L1 a L4 confirmadas, investigar configuração do aplicativo, nome DNS ou permissão do usuário.",
          ],
        },
        {
          k: "texto",
          text: "Esse método de baixo para cima (bottom-up) transforma um sintoma vago em testes rápidos e independentes. Em poucos minutos você elimina quatro camadas inocentes e concentra o conserto exatamente onde o envelope parou.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Falha em cascata sempre aponta para baixo",
          text: "Se um monitoramento alerta ao mesmo tempo que o site não abre (L7), a porta 443 não responde (L4) e o gateway não aparece na tabela de vizinhos (L2), não comece pelo servidor web. A camada mais baixa que falhou costuma ser a causa raiz das falhas acima dela.",
        },
      ],
    },
  ],
  challenge: {
    id: "rd-ce-simulador-camadas-contratempo",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Aponte a camada raiz em um incidente do Contratempo",
    prompt:
      'Durante um ensaio no Contratempo, o painel de diagnóstico coleta checagens em qualquer ordem, cada uma no formato `{"camada": "L3", "ok": False, "detalhe": "sem rota"}`.\nComplete `diagnosticar_camada(checagens)` para aplicar o método de baixo para cima:\n- Considere a ordem de precedência `L1`, `L2`, `L3`, `L4`, `L7`.\n- Se uma ou mais camadas falharem (`ok == False`), devolva a falha da camada MAIS BAIXA no formato `{"camada_raiz": ..., "pdu": ..., "equipamento": ..., "detalhe": ...}`.\n- Use este mapeamento exato:\n  - `L1`: pdu `"bits"`, equipamento `"cabo/transceptor"`\n  - `L2`: pdu `"quadro"`, equipamento `"comutador"`\n  - `L3`: pdu `"pacote"`, equipamento `"roteador"`\n  - `L4`: pdu `"segmento"`, equipamento `"firewall"`\n  - `L7`: pdu `"mensagem"`, equipamento `"aplicacao"`\n- Se a lista estiver vazia ou todas as checagens tiverem `ok == True`, devolva `{"camada_raiz": None, "pdu": None, "equipamento": None, "detalhe": "sem falha"}`.',
    starter: `MAPA = {
    "L1": ("bits", "cabo/transceptor"),
    "L2": ("quadro", "comutador"),
    "L3": ("pacote", "roteador"),
    "L4": ("segmento", "firewall"),
    "L7": ("mensagem", "aplicacao"),
}


def diagnosticar_camada(checagens):
    for item in checagens:
        if not item["ok"]:
            camada = item["camada"]
            pdu, equip = MAPA[camada]
            return {
                "camada_raiz": camada,
                "pdu": pdu,
                "equipamento": equip,
                "detalhe": item["detalhe"],
            }
    return {"camada_raiz": None, "pdu": None, "equipamento": None, "detalhe": "sem falha"}


print(diagnosticar_camada([{"camada": "L7", "ok": False, "detalhe": "erro 500"}, {"camada": "L2", "ok": False, "detalhe": "sem MAC"}]))
`,
    solution: `MAPA = {
    "L1": ("bits", "cabo/transceptor"),
    "L2": ("quadro", "comutador"),
    "L3": ("pacote", "roteador"),
    "L4": ("segmento", "firewall"),
    "L7": ("mensagem", "aplicacao"),
}
ORDEM = {"L1": 1, "L2": 2, "L3": 3, "L4": 4, "L7": 7}


def diagnosticar_camada(checagens):
    falhas = [item for item in checagens if not item["ok"]]
    if not falhas:
        return {"camada_raiz": None, "pdu": None, "equipamento": None, "detalhe": "sem falha"}
    raiz = min(falhas, key=lambda item: ORDEM[item["camada"]])
    camada = raiz["camada"]
    pdu, equip = MAPA[camada]
    return {
        "camada_raiz": camada,
        "pdu": pdu,
        "equipamento": equip,
        "detalhe": raiz["detalhe"],
    }


print(diagnosticar_camada([{"camada": "L7", "ok": False, "detalhe": "erro 500"}, {"camada": "L2", "ok": False, "detalhe": "sem MAC"}]))
`,
    tests: [
      {
        name: "escolhe a camada mais baixa mesmo quando L7 aparece primeiro na lista",
        hint: "Não devolva a primeira falha da lista: compare pelo nível da camada (`L1` < `L2` < `L3` < `L4` < `L7`).",
        expr: 'diagnosticar_camada([{"camada": "L7", "ok": False, "detalhe": "timeout HTTP"}, {"camada": "L3", "ok": False, "detalhe": "sem rota"}, {"camada": "L1", "ok": True, "detalhe": "link ativo"}])',
        expect:
          "{'camada_raiz': 'L3', 'pdu': 'pacote', 'equipamento': 'roteador', 'detalhe': 'sem rota'}",
      },
      {
        name: "L1 fora do ar prevalece sobre falhas em L2, L4 e L7",
        expr: 'diagnosticar_camada([{"camada": "L4", "ok": False, "detalhe": "porta fechada"}, {"camada": "L2", "ok": False, "detalhe": "sem vizinho"}, {"camada": "L1", "ok": False, "detalhe": "cabo solto"}])',
        expect:
          "{'camada_raiz': 'L1', 'pdu': 'bits', 'equipamento': 'cabo/transceptor', 'detalhe': 'cabo solto'}",
      },
      {
        name: "quando L1 a L3 passam e só L4 falha, aponta firewall e segmento",
        expr: 'diagnosticar_camada([{"camada": "L1", "ok": True, "detalhe": "ok"}, {"camada": "L2", "ok": True, "detalhe": "ok"}, {"camada": "L3", "ok": True, "detalhe": "ok"}, {"camada": "L4", "ok": False, "detalhe": "porta 443 bloqueada"}])',
        expect:
          "{'camada_raiz': 'L4', 'pdu': 'segmento', 'equipamento': 'firewall', 'detalhe': 'porta 443 bloqueada'}",
      },
      {
        name: "quando tudo está ok, devolve sem falha",
        expr: 'diagnosticar_camada([{"camada": "L1", "ok": True, "detalhe": "ok"}, {"camada": "L7", "ok": True, "detalhe": "200"}])',
        expect: "{'camada_raiz': None, 'pdu': None, 'equipamento': None, 'detalhe': 'sem falha'}",
      },
      {
        name: "lista vazia devolve sem falha",
        expr: "diagnosticar_camada([])",
        expect: "{'camada_raiz': None, 'pdu': None, 'equipamento': None, 'detalhe': 'sem falha'}",
      },
    ],
    hints: [
      'Filtre primeiro apenas os itens com `not item["ok"]`.',
      'Use `min(falhas, key=...)` com um dicionário de precedência `{"L1": 1, "L2": 2, "L3": 3, "L4": 4, "L7": 7}`.',
    ],
    explain:
      "Ordenar as falhas pela camada mais baixa replica exatamente o diagnóstico bottom-up: quando o cabo solta em L1, as falhas de L2, L3, L4 e L7 são apenas consequências em cascata.",
  },
  recap: [
    "A divisão em camadas permite trocar o meio físico (cobre, fibra ou Wi-Fi) sem reescrever os aplicativos.",
    "A internet roda a pilha TCP/IP de quatro camadas, mas o vocabulário L1 a L7 do OSI separa claramente cada função.",
    "As PDUs seguem a ordem mensagem (L7), segmento ou datagrama (L4), pacote (L3), quadro (L2) e bits (L1).",
    "Comutadores L2 olham até o MAC, roteadores L3 olham até o IP e firewalls L4 acompanham portas e sessões.",
    "No diagnóstico de baixo para cima, a camada mais baixa com falha explica os sintomas que aparecem nas camadas acima dela.",
  ],
};
