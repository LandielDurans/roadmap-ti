import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const RD_FASE_00: Topic[] = [
  defineTopic("rd-caminho-do-pacote", {
    summary:
      "O trajeto completo de um pedido na rede, do clique no navegador até a resposta voltar: tradução de nome, enlace local, comutador, roteador, saltos externos e as métricas que medem se o caminho está saudável.",
    why: "Quando uma página não abre ou uma transmissão de áudio engasga, culpar genericamente a internet não resolve nada. Entre o computador de quem aperta o botão e o servidor que responde existem dezenas de passos concretos, e cada equipamento olha só para a parte do envelope que lhe diz respeito. Enxergar esse trajeto inteiro logo no primeiro dia muda o modo de investigar problemas: em vez de reiniciar aparelhos no escuro, você aponta em qual trecho o dado parou ou atrasou.",
    subtopics: [
      {
        id: "rd-caminho-do-pacote--caso-contratempo",
        text: "O caso que acompanha esta área inteira é o Contratempo, uma rede fictícia de conservatório e escolas de música com números inventados: a sede `matriz`, a escola `olaria` e o auditório litorâneo `farol`, ligados em anel para aulas, administração e transmissões de recitais ao vivo",
      },
      {
        id: "rd-caminho-do-pacote--nome-vira-numero",
        text: "Antes de enviar o primeiro dado ao destino, o computador precisa descobrir o endereço numérico IP (Internet Protocol, protocolo de internet) correspondente ao nome digitado; para isso consulta o DNS (Domain Name System, sistema de nomes de domínio), que funciona como o catálogo telefônico da rede",
      },
      {
        id: "rd-caminho-do-pacote--saida-pelo-enlace-local",
        text: "Com o IP de destino em mãos, a placa de rede decide se o destino está na mesma rede local ou fora dela. No estúdio `piano` do `farol`, ao pedir um arquivo na `matriz`, o computador entrega o pacote ao roteador local (chamado gateway padrão) usando o endereço físico MAC (Media Access Control) desse vizinho imediato",
      },
      {
        id: "rd-caminho-do-pacote--comutador-versus-roteador",
        text: "Dentro da sala técnica, o comutador (switch) encaminha o quadro entre portas da mesma rede local olhando o endereço físico MAC, sem abrir o destino final. O roteador (router) recebe o pacote, lê o endereço IP de destino, consulta sua tabela de rotas e decide por qual saída seguir para o próximo salto",
      },
      {
        id: "rd-caminho-do-pacote--o-que-muda-em-cada-salto",
        text: "A cada roteador atravessado no caminho, o envelope de enlace (endereços MAC de origem e destino) é trocado para valer só até o próximo vizinho, e o contador de vida útil TTL (Time to Live) diminui em 1 para evitar que um pacote perdido circule para sempre; já o IP de origem, o IP de destino e os dados transportados seguem intactos até o fim",
      },
      {
        id: "rd-caminho-do-pacote--ida-e-volta-podem-divergir",
        text: "A resposta do servidor faz a viagem de volta de forma independente, seguindo as tabelas de rotas de cada roteador no sentido contrário. Em redes com mais de um enlace, como o anel do Contratempo ou dois provedores de internet (ISP, Internet Service Provider), a ida pode sair por um caminho e a volta entrar por outro",
      },
      {
        id: "rd-caminho-do-pacote--latencia-banda-vazao-perda",
        text: "Quatro medidas descrevem o comportamento do caminho: latência (tempo para um pacote ir, ou ida e volta no RTT, Round-Trip Time), largura de banda (capacidade máxima teórica do enlace), vazão (volume real entregue por segundo) e perda de pacotes (fração descartada por erro físico ou fila cheia)",
      },
      {
        id: "rd-caminho-do-pacote--onde-o-atraso-nasce",
        text: "Aumentar a largura de banda de um enlace não reduz automaticamente a latência quando o atraso vem da distância física ou de filas congestionadas no meio do caminho. Para uma aula de música remota no Contratempo, latência estável e perda próxima de zero pesam mais do que banda sobrando",
      },
    ],
    tools: [
      "Papel ou editor de diagramas para desenhar os saltos do caminho",
      "Navegador web com a aba de Rede das ferramentas de desenvolvedor",
      "Terminal do sistema operacional para observar nomes e tempos de resposta",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Capítulo 1 (Fundamentos)",
        url: "https://book.systemsapproach.org/",
        free: true,
        lang: "en",
        note: "Livro universitário aberto que apresenta enlaces, comutadores, roteadores e métricas de desempenho.",
      },
      {
        kind: "especificacao",
        title: "RFC 791 — Internet Protocol (IPv4)",
        url: "https://www.rfc-editor.org/info/rfc791",
        free: true,
        lang: "en",
        note: "Especificação original do endereçamento e encaminhamento de pacotes IP.",
      },
      {
        kind: "documentacao",
        title: "BCP NIC.br — Boas Práticas Operacionais de Redes",
        url: "https://bcp.nic.br/",
        free: true,
        lang: "pt-BR",
        note: "Guias em português mantidos pelo NIC.br sobre operação e diagnóstico de redes no Brasil.",
      },
    ],
    ai: {
      strategy:
        "Use a IA como ouvinte crítico do trajeto que você mesmo desenhou. Descreva salto por salto o que acontece quando um computador pede um arquivo em outra unidade e peça que ela aponte onde você confundiu endereço físico com endereço lógico ou pulou uma consulta de nome.",
      prompt:
        "Vou narrar, com minhas próprias palavras, o trajeto de um pacote desde um computador do estúdio até um servidor em outra sede, e quero que você corrija apenas imprecisões conceituais.\n\nMeu cenário (sem endereços públicos reais nem dados pessoais):\n- Origem: [descreva o equipamento e a rede local]\n- Destino: [nome do servidor e rede de destino]\n- Saltos intermediários: [liste comutadores e roteadores que imaginei]\n\nMinha explicação do passo a passo:\n[cole aqui seu texto de 6 a 10 linhas]\n\nAvalie o texto em quatro blocos:\n1. O que ficou certo sobre consulta de nome (DNS), papel do comutador e papel do roteador.\n2. Em qual salto eu troquei ou esqueci de trocar o endereço físico (MAC) ou o endereço IP.\n3. Qual métrica (latência, banda, vazão ou perda) melhor explicaria um sintoma de [escolha: áudio picotando / download lento / página sem abrir] nesse trajeto.\n4. Duas perguntas curtas para testar se eu realmente entendi a diferença entre ida e volta.",
    },
    challenge:
      "No conservatório Contratempo (números inventados), o computador do estúdio `piano` na unidade `farol` acessa o servidor de partituras `partituras.contratempo.example` guardado na `matriz`. O trajeto passa por um comutador local no `farol`, pelo roteador `farol`, pelo roteador `olaria` (porque o enlace direto caiu em manutenção), pelo roteador `matriz` e por um comutador local na `matriz`. Escreva um relatório de uma página listando, para cada um dos seis trechos: quem envia, quem recebe, qual endereço muda naquele salto, qual endereço permanece igual do início ao fim e o que aconteceria se a latência subisse de 4 ms para 180 ms durante um ensaio remoto.",
    mastery: [
      "Descreve em ordem o caminho de um pedido desde a consulta DNS até a resposta do servidor.",
      "Explica o que muda a cada salto de roteador (MAC e TTL) e o que permanece constante (IP de origem e destino).",
      "Distingue comutador de roteador pelo tipo de endereço que cada equipamento examina.",
      "Separa largura de banda, vazão, latência e perda ao interpretar uma reclamação de lentidão.",
    ],
    selfCheck: [
      {
        question:
          "Se o enlace entre o estúdio e a sede tem largura de banda de 1 Gbps, por que uma chamada de áudio ainda pode chegar atrasada?",
        answer:
          "Largura de banda mede quantos bits cabem no fio por segundo, não quão rápido um único pacote chega ao outro lado. Se o trajeto der uma volta longa entre roteadores, sofrer fila cheia num ponto intermediário ou tiver perda de pacotes exigindo reenvio, a latência sobe e o áudio chega atrasado ou picotado mesmo com banda sobrando.",
      },
      {
        question:
          "Ao passar por três roteadores entre `farol` e `matriz`, quantas vezes o endereço IP de origem muda em uma rede interna sem tradução?",
        answer:
          "Nenhuma vez. O endereço IP de origem e o IP de destino identificam as pontas da comunicação e atravessam todos os roteadores intactos (exceto quando há tradução NAT na borda, assunto de fases futuras). O que é reescrito em cada salto são os endereços físicos MAC do envelope de enlace, válidos apenas entre dois equipamentos vizinhos.",
      },
      {
        question:
          "Por que a resposta de um servidor pode não percorrer os mesmos roteadores que o pedido usou na ida?",
        answer:
          "Cada roteador decide o próximo salto de forma independente olhando apenas a própria tabela de rotas para o endereço de destino daquele pacote. Quando existem múltiplos caminhos ou dois provedores conectados, o melhor caminho escolhido na ida pode diferir do melhor caminho escolhido na volta, gerando roteamento assimétrico.",
      },
    ],
  }),

  defineTopic("rd-camadas-e-encapsulamento", {
    summary:
      "Por que protocolos de rede são empilhados em camadas independentes, a correspondência entre os modelos TCP/IP e OSI, o nome da unidade de dados em cada nível e como usar camadas para isolar falhas.",
    why: "Sem divisão em camadas, trocar um cabo de cobre por fibra óptica ou Wi-Fi obrigaria a reescrever o navegador, o aplicativo de áudio e o servidor inteiro. As camadas separam responsabilidades com contratos claros: cada nível acrescenta um cabeçalho com o que precisa e entrega o pacote pronto para o nível abaixo. Entender esse empilhamento é o mapa mental que impede você de procurar um defeito de cabo no servidor de nomes ou um erro de roteamento na placa de som.",
    subtopics: [
      {
        id: "rd-camadas-e-encapsulamento--por-que-dividir",
        text: "A divisão em camadas isola mudanças: a aplicação pede envio de dados sem saber se o computador está ligado por cabo Ethernet, fibra óptica ou Wi-Fi. Cada camada conversa logicamente com a camada equivalente no destino, mas fisicamente só entrega e recebe dados das camadas vizinhas na mesma máquina",
      },
      {
        id: "rd-camadas-e-encapsulamento--tcpip-versus-osi",
        text: "O modelo TCP/IP (RFC 1122) descreve a internet real em quatro camadas: Acesso à Rede (enlace e meio físico), Internet (IP), Transporte (TCP/UDP) e Aplicação. O modelo OSI (Open Systems Interconnection) divide o mesmo processo em sete camadas (Física, Enlace, Rede, Transporte, Sessão, Apresentação e Aplicação) e serve de vocabulário numérico (L1 a L7) no dia a dia",
      },
      {
        id: "rd-camadas-e-encapsulamento--unidades-pdu",
        text: "Cada camada batiza o bloco de dados com um nome próprio, chamado PDU (Protocol Data Unit, unidade de dados de protocolo): carga útil ou mensagem na Aplicação, segmento (no TCP) ou datagrama (no UDP) no Transporte, pacote na camada de Rede (L3), quadro no Enlace (L2) e sinais ou bits na camada Física (L1)",
      },
      {
        id: "rd-camadas-e-encapsulamento--encapsulamento-descendo",
        text: "Ao enviar dados no Contratempo, a pilha empilha envelopes de cima para baixo: a aplicação gera a mensagem, a camada de transporte cola portas e controle formando o segmento, a camada de rede cola os endereços IP formando o pacote e a camada de enlace cola os endereços MAC e o verificador final formando o quadro pronto para virar sinal no fio",
      },
      {
        id: "rd-camadas-e-encapsulamento--desencapsulamento-e-trailers",
        text: "No destino ocorre o caminho inverso (desencapsulamento): a placa confere o trailer de integridade FCS (Frame Check Sequence, 4 bytes de verificação de erros) no final do quadro Ethernet, descarta o envelope L2, entrega o pacote IP ao sistema operacional, que lê o campo de protocolo para encaminhar o segmento ao processo certo da aplicação",
      },
      {
        id: "rd-camadas-e-encapsulamento--onde-cada-equipamento-atua",
        text: "Nem todo equipamento abre todos os envelopes: um repetidor ou cabo atua só em L1, um comutador Ethernet tradicional abre até L2 (quadro e MAC), um roteador abre até L3 (pacote e IP), um firewall com estado acompanha L3 e L4 (portas e sessões) e um proxy ou balanceador web inspeciona até L7",
      },
      {
        id: "rd-camadas-e-encapsulamento--custo-de-cabecalhos",
        text: "Cada envelope consome bytes do espaço útil do quadro. Em uma rede Ethernet comum com limite de 1500 bytes de carga, somar 20 bytes de cabeçalho IPv4 e 20 bytes de cabeçalho TCP deixa 1460 bytes para dados da aplicação; enviar mensagens minúsculas de poucos bytes gera mais cabeçalho do que informação",
      },
      {
        id: "rd-camadas-e-encapsulamento--camadas-como-roteiro-de-diagnostico",
        text: "Quando o áudio de um recital no `farol` não chega à `matriz`, as camadas dão ordem ao teste: primeiro confirmar luz e link (L1), depois vizinho local (L2), depois alcance IP até o destino (L3), porta aberta (L4) e só por último a configuração do programa (L7), sem pular etapas por palpite",
      },
    ],
    tools: [
      "Diagrama comparativo das pilhas TCP/IP (4 camadas) e OSI (7 camadas)",
      "Calculadora simples para somar tamanhos de cabeçalhos e carga útil",
      "Caderno de anotações para mapear dispositivos da rede doméstica por camada",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Arquitetura em Camadas",
        url: "https://book.systemsapproach.org/foundation/architecture.html",
        free: true,
        lang: "en",
        note: "Explica encapsulamento, abstrações de protocolo e a diferença prática entre OSI e TCP/IP.",
      },
      {
        kind: "especificacao",
        title: "RFC 1122 — Requirements for Internet Hosts (Communication Layers)",
        url: "https://www.rfc-editor.org/info/rfc1122",
        free: true,
        lang: "en",
        note: "Define as quatro camadas clássicas da arquitetura da internet.",
      },
      {
        kind: "livro-livre",
        title: "An Introduction to Computer Networks — Capítulo de Visão Geral",
        url: "https://intronetworks.cs.luc.edu/",
        free: true,
        lang: "en",
        note: "Texto universitário aberto com exemplos visuais de pacotes encapsulados.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que crie mini-incidentes fictícios onde só um sintoma aparece e tente adivinhar a camada culpada antes de ver a resposta. Evite pedir resumos prontos do modelo OSI para decorar; use o assistente para testar se você sabe aplicar L1 a L7 num equipamento real.",
      prompt:
        "Monte um exercício interativo de diagnóstico por camadas de rede sem me dar as respostas antes que eu tente.\n\nRegras do jogo:\n- Crie 4 cenários curtos de falha em uma escola de música fictícia (sem dados reais), cada um causado por uma camada diferente entre L1, L2, L3 e L4.\n- Para cada cenário, descreva apenas o sintoma observado pelo músico e o equipamento mais próximo: [escolha se quer começar pelos fáceis ou misturados].\n- Espere eu responder qual camada suspeito primeiro, qual unidade de dados (PDU) está envolvida e qual equipamento abre aquele cabeçalho.\n- Só depois da minha resposta corrija meu raciocínio, mostrando em qual camada o problema realmente mora e qual envelope foi lido ou descartado.",
    },
    challenge:
      "Desenhe no papel ou em texto estruturado o encapsulamento completo de uma mensagem de 100 bytes enviada pelo aplicativo de agenda da sala de aula (`matriz`) para o servidor central, usando Ethernet (14 bytes de cabeçalho + 4 bytes de trailer FCS), IPv4 (20 bytes) e TCP (20 bytes). Some o tamanho total no fio, nomeie a PDU em cada camada (L7, L4, L3, L2, L1) e indique, para um comutador L2 e um roteador L3 no meio do caminho, exatamente até qual envelope cada aparelho desencapsula antes de encaminhar.",
    mastery: [
      "Mapeia as quatro camadas do modelo TCP/IP para os números L1 a L7 do modelo OSI.",
      "Nomeia corretamente a PDU de cada camada (bits, quadro, pacote, segmento e mensagem).",
      "Explica o que um comutador L2 e um roteador L3 fazem com os envelopes ao encaminhar tráfego.",
      "Classifica sintomas de rede pela camada mais baixa que pode explicar a falha.",
    ],
    selfCheck: [
      {
        question:
          "Se o modelo TCP/IP tem quatro camadas, por que engenheiros de rede falam o tempo todo em camada 2, camada 3 e camada 7?",
        answer:
          "Porque a numeração de 1 a 7 do modelo OSI separa claramente meio físico (L1) de enlace (L2) e dá rótulos curtos e inequívocos para os papéis dos equipamentos. Na prática de engenharia, a pilha implementada nos sistemas é TCP/IP, mas os números L1, L2, L3, L4 e L7 do OSI viraram a língua franca para descrever onde cada protocolo ou falha atua.",
      },
      {
        question:
          "O que acontece com o cabeçalho da camada de transporte (L4) quando um pacote atravessa um roteador comum?",
        answer:
          "Em um roteador comum sem tradução de endereços nem filtragem por porta, o cabeçalho L4 não é alterado nem precisa ser aberto para a decisão básica de encaminhamento. O roteador desencapsula apenas L2, inspeciona o cabeçalho IP em L3, atualiza campos de L3 como o TTL e reencapsula o pacote em um novo quadro L2 para o próximo enlace.",
      },
      {
        question:
          "Por que o quadro Ethernet possui um campo de verificação no final (trailer) e não no cabeçalho?",
        answer:
          "O verificador de erros FCS (Frame Check Sequence) depende de todos os bytes do quadro. Colocá-lo no final permite que a placa de rede calcule a soma de verificação enquanto transmite os bytes pelo fio e anexe o resultado ao terminar, sem precisar segurar o quadro inteiro em memória antes de começar a enviar.",
      },
    ],
  }),

  defineTopic("rd-binario-hex-e-unidades", {
    summary:
      "Conversão entre decimal, binário e hexadecimal aplicada a IPv4, MAC e IPv6, operações bit a bit para máscaras, a diferença entre Mbps e MiB/s e o cálculo de atraso de transmissão versus propagação.",
    why: "Máscaras de rede, endereços físicos MAC, endereços IPv6 e campos de cabeçalho parecem códigos arbitrários quando lidos só em decimal, mas ficam transparentes assim que você enxerga os bits por baixo. Além disso, confundir megabit por segundo com mebibyte por segundo ou misturar atraso de transmissão com atraso de propagação gera cálculos errados de capacidade e expectativas irreais ao auditar um enlace contratado.",
    subtopics: [
      {
        id: "rd-binario-hex-e-unidades--potencias-de-dois-e-octeto",
        text: "Um endereço IPv4 tem 32 bits divididos em quatro octetos de 8 bits. Cada posição de um octeto vale uma potência de 2 da esquerda para a direita: 128, 64, 32, 16, 8, 4, 2 e 1. Somando apenas os bits ligados em 1, `11000000` vira `192` e `00101000` vira `40`, o octeto da `matriz` do Contratempo (`10.40.0.0`)",
      },
      {
        id: "rd-binario-hex-e-unidades--hexadecimal-e-nibbles",
        text: "Um dígito hexadecimal (0 a 9 e A a F) representa exatamente 4 bits, um grupo chamado nibble. Dois dígitos hexadecimais formam 1 byte (8 bits), de `00` (0) a `ff` (255). Por isso endereços MAC de 48 bits cabem em seis pares hexadecimais (como `02:40:10:00:00:11`) e endereços IPv6 de 128 bits usam oito blocos de quatro dígitos hexadecimais",
      },
      {
        id: "rd-binario-hex-e-unidades--and-or-xor-bit-a-bit",
        text: "A operação lógica AND bit a bit compara dois números posição por posição e devolve 1 somente quando ambos são 1: é exatamente assim que o roteador aplica uma máscara sobre um IP para descobrir a rede. Já OR devolve 1 se qualquer bit for 1 (útil para montar o endereço de broadcast) e XOR devolve 1 quando os bits diferem",
      },
      {
        id: "rd-binario-hex-e-unidades--bits-base10-versus-bytes-base2",
        text: "Taxas de rede são medidas em bits por segundo na base decimal (SI): `1 Mbps` equivale a `1.000.000 bits/s` e `1 Gbps` a `1.000.000.000 bits/s`. Já o tamanho de arquivos no sistema operacional costuma aparecer em bytes na base binária (IEC): `1 MiB` vale `1.048.576 bytes` (`8.388.608 bits`). Por isso, um enlace de `100 Mbps` sem perdas transfere no máximo cerca de `11,92 MiB/s` brutos, e ainda menos descontando cabeçalhos",
      },
      {
        id: "rd-binario-hex-e-unidades--atraso-de-transmissao",
        text: "O atraso de transmissão (também chamado serialização) é o tempo que a placa leva para colocar todos os bits do pacote no fio: tamanho em bits dividido pela taxa do enlace em bits por segundo. Um quadro de 1500 bytes (12.000 bits) leva 120 microssegundos em um enlace de 100 Mbps, mas apenas 12 microssegundos em 1 Gbps",
      },
      {
        id: "rd-binario-hex-e-unidades--atraso-de-propagacao",
        text: "O atraso de propagação é o tempo que o sinal físico leva para viajar de uma ponta à outra do cabo ou fibra: distância dividida pela velocidade do sinal no meio (perto de 200.000 km/s na fibra óptica, cerca de dois terços da velocidade da luz no vácuo). Entre `matriz` e `farol` a 40 km de fibra (distância inventada), a ida consome cerca de 0,2 ms apenas de propagação, independente de o enlace ser 1 Gbps ou 100 Gbps",
      },
      {
        id: "rd-binario-hex-e-unidades--deslocamento-de-bytes-e-endianness",
        text: "Cabeçalhos de protocolo são descritos como posições de bytes (offsets) contadas a partir de zero: no cabeçalho IPv4 padrão, o byte 8 guarda o TTL, o byte 9 indica o protocolo interno e os bytes 12 a 15 guardam o IP de origem. Protocolos de rede usam ordem big-endian (network byte order), colocando o byte mais significativo primeiro no fio",
      },
      {
        id: "rd-binario-hex-e-unidades--estimativa-rapida-sem-calculadora",
        text: "Memorizar poucas âncoras acelera qualquer diagnóstico: potências de 2 até 1024 (`2^10`), os valores acumulados de máscara (`128, 192, 224, 240, 248, 252, 254, 255`) e a regra prática de dividir Mbps por 8 para obter MB/s aproximados evitam erros grosseiros na frente de um cliente ou numa entrevista",
      },
    ],
    tools: [
      "Papel e caneta para praticar conversões antes de conferir em calculadora",
      "Interpretador Python no terminal (`bin()`, `hex()`, `int()`, operadores `&`, `|`, `^`) para conferência",
      "Tabela de referência rápida de nibbles (4 bits) e potências de 2",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Métricas de Desempenho (Banda e Latência)",
        url: "https://book.systemsapproach.org/foundation/performance.html",
        free: true,
        lang: "en",
        note: "Mostra o cálculo formal de atraso de transmissão, propagação e produto atraso-banda.",
      },
      {
        kind: "especificacao",
        title: "RFC 4632 — Classless Inter-domain Routing (CIDR)",
        url: "https://www.rfc-editor.org/info/rfc4632",
        free: true,
        lang: "en",
        note: "Referência oficial de como prefixos em bits substituíram classes fixas em IPv4.",
      },
      {
        kind: "livro-livre",
        title: "An Introduction to Computer Networks — Representação Binária e Atrasos",
        url: "https://intronetworks.cs.luc.edu/",
        free: true,
        lang: "en",
        note: "Apresenta aritmética de pacotes e unidades de taxa com exemplos passo a passo.",
      },
    ],
    ai: {
      strategy:
        "Resolva sempre as conversões e operações bit a bit à mão primeiro, e só depois entregue seus cálculos à IA para conferência linha por linha. Modelos de linguagem erram somas binárias longas se você apenas pedir a resposta final; peça que ela mostre o peso de cada bit ao conferir.",
      prompt:
        "Fiz conversões e contas de rede no papel e quero que você confira meu raciocínio passo a passo, apontando apenas onde errei.\n\nMeus cálculos:\n1. Conversão de IP para binário: [ex.: 10.40.10.11 = ...]\n2. Conversão de 2 bytes hexadecimais de um MAC para binário e decimal: [ex.: 0x28 0x0a = ...]\n3. Operação AND entre um IP e uma máscara: [cole os dois valores e seu resultado]\n4. Tempo mínimo teórico para transferir um arquivo de [tamanho em MiB] em um enlace de [taxa em Mbps], separando transmissão de propagação em [distância em km] de fibra.\n\nPara cada item, verifique bit a bit ou passo a passo na unidade certa (bits base 10 vs bytes base 2). Se algum resultado estiver errado, diga exatamente qual peso de bit ou qual conversão de unidade causou o desvio, sem pular etapas.",
    },
    challenge:
      "A gravação bruta de um recital do estúdio `piano` no `farol` tem 600 MiB (tamanho inventado) e precisa ser enviada à `matriz` por um enlace de fibra óptica de 100 Mbps com 40 km de extensão (números inventados, propagação a 200.000 km/s). Primeiro, converta o endereço `10.42.10.11` para binário e hexadecimal byte a byte e aplique AND bit a bit com `255.255.255.0`. Depois, calcule: o tempo de transmissão de um único quadro de 1500 bytes, o tempo de propagação de ida nos 40 km e o tempo mínimo teórico para enviar os 600 MiB inteiros, explicando por que na prática o relógio vai marcar mais do que esse mínimo.",
    mastery: [
      "Converte qualquer octeto entre decimal, binário de 8 bits e dois dígitos hexadecimais sem calculadora.",
      "Executa AND e OR bit a bit em um octeto e explica como isso extrai a rede de um endereço IP.",
      "Converte corretamente entre Mbps (bits base 10) e MiB/s (bytes base 2) sem errar o fator 8.",
      "Calcula separadamente atraso de transmissão e atraso de propagação para um pacote num enlace.",
    ],
    selfCheck: [
      {
        question:
          "Um cliente contratou um enlace de 200 Mbps e reclama que o download no navegador marca cerca de 22 MiB/s. O enlace está entregando muito menos que o contratado?",
        answer:
          "Não necessariamente. Em base binária, 200.000.000 bits/s equivalem a cerca de 23,84 MiB/s brutos no fio (dividindo por 8 e por 1.048.576). Descontando os cabeçalhos Ethernet, IP e TCP e pequenas pausas de protocolo, observar cerca de 22 MiB/s úteis está muito próximo da capacidade máxima real de um enlace de 200 Mbps.",
      },
      {
        question:
          "Qual é a diferença entre os valores `0x10` e `10` quando você lê um campo de cabeçalho?",
        answer:
          "O prefixo `0x` indica base hexadecimal: `0x10` representa 1 grupo de 16 mais 0 unidades, ou seja, 16 em decimal (`00010000` em binário). Sem prefixo, `10` em decimal vale `0x0a` em hexadecimal (`00001010` em binário). Confundir as duas bases altera completamente portas, VLANs e campos de comprimento.",
      },
      {
        question:
          "Se o Contratempo trocar o enlace de 40 km de fibra entre `matriz` e `farol` de 1 Gbps para 10 Gbps, o atraso de propagação cai dez vezes?",
        answer:
          "Não. O atraso de propagação depende apenas da distância física e da velocidade da luz no vidro da fibra (cerca de 200.000 km/s), continuando perto de 0,2 ms na ida. O que cai dez vezes é o atraso de transmissão (serialização) de cada quadro, porque a interface consegue empurrar dez vezes mais bits no mesmo segundo.",
      },
    ],
  }),

  defineTopic("rd-cabo-fibra-e-sinal", {
    summary:
      "Meios físicos reais de rede: par trançado de cobre e seus limites, fibra óptica monomodo e multimodo, transceptores, orçamento óptico, negociação de duplex, contadores de erro e alimentação PoE.",
    why: "É tentador achar que engenharia de redes vive só em arquivos de configuração, mas um conector de fibra sujo, um cabo de cobre passado perto de reator elétrico ou uma porta com duplex desalinhado derrubam o melhor roteamento do mundo. Saber ler a camada física (L1) permite diferenciar rapidamente um enlace saudável de um cabo defeituoso que faz a taxa cair para uma fração do esperado.",
    subtopics: [
      {
        id: "rd-cabo-fibra-e-sinal--par-trancado-categorias",
        text: "Cabos de par trançado de cobre (UTP, Unshielded Twisted Pair) trançam os pares de fios para cancelar interferência eletromagnética. Cat5e atende 1 Gbps até 100 metros; Cat6 chega a 10 Gbps em trechos curtos (até cerca de 55 m em ambiente sem ruído severo); Cat6A garante 10 Gbps nos 100 metros completos do canal (90 m de cabeamento fixo mais até 10 m de cordões)",
      },
      {
        id: "rd-cabo-fibra-e-sinal--padroes-t568a-t568b",
        text: "Os padrões TIA/EIA T568A e T568B definem a ordem de cores nos oito pinos do conector RJ45; a única diferença é a troca entre os pares verde e laranja. Usar o mesmo padrão nas duas pontas forma um cabo direto; placas Gigabit modernas têm Auto-MDIX, que detecta e ajusta transmissão e recepção automaticamente, mas misturar pinos fora do par trançado estraga o cancelamento de ruído",
      },
      {
        id: "rd-cabo-fibra-e-sinal--fibra-monomodo-versus-multimodo",
        text: "A fibra óptica transmite pulsos de luz sem sofrer interferência eletromagnética. A fibra multimodo (OM3, OM4, OM5, núcleo de 50 micrômetros, geralmente capa azul-turquesa ou violeta) usa LEDs/VCSELs econômicos para dezenas ou centenas de metros dentro do prédio; a monomodo (OS2, núcleo de 9 micrômetros, geralmente capa amarela) usa laser para quilômetros, como o anel externo entre `matriz`, `olaria` e `farol`",
      },
      {
        id: "rd-cabo-fibra-e-sinal--conectores-e-transceptores",
        text: "Os conectores ópticos mais encontrados em salas técnicas são LC (compacto, usado em transceptores modernos) e SC (quadrado, comum em painéis e acessos ópticos), com polimento UPC (Ultra Physical Contact, azul, face reta) ou APC (Angled Physical Contact, verde, face angulada — nunca misture UPC com APC). Os módulos encaixáveis definem taxa e meio: SFP para 1 Gbps, SFP+ para 10 Gbps e QSFP28 para 100 Gbps",
      },
      {
        id: "rd-cabo-fibra-e-sinal--atenuacao-e-orcamento-optico",
        text: "A luz perde intensidade ao percorrer a fibra, emendas e conectores; essa atenuação é medida em decibéis (dB). O orçamento óptico compara a potência transmitida em dBm (decibéis relativos a 1 miliwatt, escala absoluta de potência) com a sensibilidade mínima do receptor: se o transmissor emite -3 dBm, o receptor exige ao menos -18 dBm (margem de 15 dB) e o enlace perde 17 dB, o link cai ou gera erros contínuos",
      },
      {
        id: "rd-cabo-fibra-e-sinal--duplex-e-autonegociacao",
        text: "Em half-duplex uma ponta só transmite quando a outra silencia; em full-duplex ambas transmitem e recebem ao mesmo tempo. A autonegociação (IEEE 802.3) combina velocidade e duplex automaticamente; fixar uma ponta em 100 Mbps full-duplex e deixar a outra em autonegociação cria duplex mismatch (a ponta automática cai para half-duplex), produzindo colisões tardias e lentidão severa",
      },
      {
        id: "rd-cabo-fibra-e-sinal--contadores-de-erro-fisico",
        text: "Sinais degradados aparecem nos contadores da interface: erros de CRC/FCS (Cyclic Redundancy Check / Frame Check Sequence) indicam quadros corrompidos no fio, runts são quadros menores que 64 bytes e giants ultrapassam o limite máximo da porta. No Linux, `ip -s link show` (comando apresentado no próximo tópico; não existe no PowerShell do Windows) exibe contadores de erros de recepção e transmissão (RX/TX errors, dropped e overrun) em segundos",
      },
      {
        id: "rd-cabo-fibra-e-sinal--poe-basico",
        text: "PoE (Power over Ethernet, família IEEE 802.3af/at/bt) envia energia elétrica de baixa tensão pelo mesmo cabo de par trançado que transporta dados, eliminando tomadas no teto para pontos de acesso Wi-Fi, câmeras e telefones IP do conservatório. O comutador negocia a classe de potência antes de energizar o par, protegendo placas comuns",
      },
    ],
    tools: [
      "Testador simples de continuidade e mapa de fios para cabo RJ45 (quando trabalhar com cabo físico)",
      "`ip -s link` e `ethtool` no Linux para inspecionar velocidade, duplex e erros de interface",
      "Planilha de orçamento óptico para somar perdas por quilômetro, conectores e emendas",
    ],
    resources: [
      {
        kind: "norma",
        title: "IEEE 802.3 — Padrão Ethernet (meios físicos, cobre, fibra e PoE)",
        url: "https://standards.ieee.org/ieee/802.3/10422/",
        free: true,
        lang: "en",
        note: "Página oficial da norma Ethernet no IEEE com escopo das revisões.",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Codificação e Enlaces Diretos",
        url: "https://book.systemsapproach.org/direct/encoding.html",
        free: true,
        lang: "en",
        note: "Explica como bits viram sinais elétricos e ópticos e por que há detecção de erros.",
      },
      {
        kind: "datasheet-manual",
        title: "Manual Linux ip-link(8) — Estado e estatísticas de interfaces",
        url: "https://man7.org/linux/man-pages/man8/ip-link.8.html",
        free: true,
        lang: "en",
        note: "Referência oficial das opções e contadores mostrados pelo comando `ip link`.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar planilhas de escolha de cabo e contas de orçamento óptico, sempre informando os valores de potência e atenuação tirados do datasheet do fabricante. Não confie em limites de distância sem conferir se a fibra é monomodo ou multimodo e qual comprimento de onda (850 nm, 1310 nm ou 1550 nm) está sendo usado.",
      prompt:
        "Preciso revisar um projeto físico de enlaces para três salas técnicas fictícias antes de escolher cabos e módulos.\n\nDados dos três enlaces (inventados):\n- Enlace 1: [distância, ambiente interno/externo, taxa desejada]\n- Enlace 2: [distância, tipo de fibra, número de conectores e emendas]\n- Enlace 3: [equipamento alimentado por PoE, distância em cobre, potência necessária]\n\nFaça uma revisão crítica cobrindo:\n1. Se o meio físico escolhido (Cat5e/6/6A, OM3/OM4 ou OS2) respeita o limite de distância para a taxa informada.\n2. Para o enlace óptico, calcule a atenuação total passo a passo assumindo [X dB/km] na fibra, [Y dB] por par de conectores e [Z dB] por emenda, comparando com um orçamento óptico de [W dB].\n3. Quais dois contadores de erro na interface eu deveria vigiar no primeiro dia de operação e qual sintoma físico cada um denuncia.",
    },
    challenge:
      "O Contratempo vai ligar o rack principal da `matriz` a uma sala de gravação no mesmo prédio a 75 metros de distância (taxa de 10 Gbps, passando perto de cabos de iluminação de palco) e ligar `matriz` a `olaria` por 14 km de fibra externa (distância inventada). Monte uma tabela de decisão escolhendo meio físico, conector e módulo transceptor para cada enlace. Para o trecho de 14 km em fibra monomodo OS2, calcule a perda total considerando números inventados de 0,35 dB/km na fibra, 4 pares de conectores a 0,5 dB cada e 4 emendas a 0,1 dB cada; diga se um par de módulos SFP+ com orçamento de 10 dB fecha com folga de pelo menos 2 dB.",
    mastery: [
      "Escolhe corretamente entre Cat5e, Cat6, Cat6A, fibra multimodo e monomodo segundo distância, taxa e ruído.",
      "Calcula um orçamento óptico simples somando atenuação por quilômetro, conectores e emendas.",
      "Explica o mecanismo de duplex mismatch e por que deixar autonegociação nos dois lados evita o problema.",
      "Interpreta contadores de CRC/FCS, runts e giants como sinais de defeito na camada física.",
    ],
    selfCheck: [
      {
        question:
          "Por que nunca se deve plugar um cordão óptico de ponta verde (APC) em um acoplador de ponta azul (UPC)?",
        answer:
          "O conector APC (Angled Physical Contact) tem a face polida em um ângulo de 8 graus para reduzir reflexão de luz, enquanto o UPC (Ultra Physical Contact) tem face reta levemente curva. Encaixar os dois deixa uma fenda de ar entre os núcleos, elevando drasticamente a atenuação e podendo lascar a cerâmica do ferrolho.",
      },
      {
        question:
          "Uma porta de 100 Mbps funciona para abrir texto, mas transfere arquivos grandes a menos de 2 Mbps e acumula erros de colisão tardia. Qual é uma hipótese forte de camada física?",
        answer:
          "Duplex mismatch. Se o switch foi travado manualmente em 100 Mbps full-duplex e o computador ficou em autonegociação, o computador detecta a velocidade mas, sem receber os pulsos de negociação do outro lado, assume half-duplex por padrão da norma. Quando ambos transmitem juntos, o lado half-duplex descarta quadros como colisões tardias e derruba a vazão.",
      },
      {
        question:
          "Qual a diferença prática entre usar fibra multimodo OM4 e monomodo OS2 para interligar dois racks a 150 metros dentro do mesmo prédio?",
        answer:
          "A 150 metros em 10 Gbps, tanto OM4 (limite típico de 300 m a 400 m em 10GBASE-SR) quanto OS2 (10GBASE-LR até 10 km) funcionam tecnicamente. A escolha considera o parque existente e a longevidade: transceptores multimodo costumam ser mais baratos em grandes quantidades de curta distância, enquanto monomodo suporta saltos futuros de velocidade e distância sem trocar o vidro instalado.",
      },
    ],
  }),

  defineTopic("rd-terminal-de-rede", {
    summary:
      "Os comandos essenciais de terminal para enxergar interfaces, endereços IP, tabela de rotas, vizinhos locais, portas abertas e testar conectividade e DNS sem adivinhar.",
    why: "Interfaces gráficas escondem o que o sistema operacional realmente colocou nas tabelas de rede: elas mostram um ícone de conectado mesmo quando falta rota padrão, o DNS não responde ou o serviço está ouvindo só em `127.0.0.1`. Saber abrir o terminal e ler em trinta segundos o estado das interfaces, endereços, rotas, vizinhos e soquetes transforma qualquer diagnóstico em verificação objetiva.",
    subtopics: [
      {
        id: "rd-terminal-de-rede--ambiente-linux-versus-powershell",
        text: "Os comandos `ip`, `ss`, `resolvectl`, `nc` e `dig` são próprios de ambientes Linux/Unix e não existem nativamente no PowerShell do Windows (onde até `ping` e `curl` mudam de sintaxe). Se você usa Windows, rode-os no Ubuntu dentro do WSL (Windows Subsystem for Linux) ou numa VM Linux; no PowerShell nativo, os equivalentes básicos são `ipconfig /all`, `Get-NetRoute`, `Test-NetConnection` e `Resolve-DnsName`",
      },
      {
        id: "rd-terminal-de-rede--interfaces-com-ip-link",
        text: "`ip -br link` lista todas as interfaces em formato resumido mostrando nome, estado (`UP`, `DOWN`, `UNKNOWN`) e endereço MAC. `ip -s link` mostra também o MTU (Maximum Transmission Unit — tamanho máximo de pacote de camada 3 aceito no enlace, 1500 bytes no Ethernet padrão) e contadores de pacotes recebidos, enviados, descartados e com erro, distinguindo `UP` (ligada por software) de `LOWER_UP` (cabo com sinal físico)",
      },
      {
        id: "rd-terminal-de-rede--enderecos-com-ip-addr",
        text: "`ip -br addr` e `ip addr show` exibem quais endereços IPv4 (`inet`) e IPv6 (`inet6`) estão configurados em cada interface, junto com o tamanho do prefixo (como `/24`), o endereço de broadcast e o escopo (`host`, `link` ou `global`), permitindo conferir se a máquina recebeu o IP esperado da sub-rede",
      },
      {
        id: "rd-terminal-de-rede--rotas-e-vizinhos",
        text: "`ip route` exibe a tabela de roteamento do sistema: as redes conectadas diretamente na interface e a linha `default via <ip>` que aponta o gateway padrão para tudo que está fora da rede local. Já `ip neigh` mostra o cache de vizinhos locais (qual IP na mesma rede corresponde a qual MAC e se está `REACHABLE`, `STALE` ou `FAILED`)",
      },
      {
        id: "rd-terminal-de-rede--portas-abertas-com-ss",
        text: "`ss -tulnp` lista os soquetes de escuta TCP (`-t`) e UDP (`-u`), só os que aguardam conexão (`-l`), com portas numéricas (`-n`) e o processo dono (`-p`, que pode pedir `sudo`). Olhar a coluna de endereço local revela na hora se um serviço escuta apenas na própria máquina (`127.0.0.1`) ou em todas as interfaces (`0.0.0.0` ou `::`)",
      },
      {
        id: "rd-terminal-de-rede--testar-alcance-e-portas",
        text: "`ping -c 4 <ip>` (no Windows PowerShell/CMD use `ping -n 4 <ip>`) envia quatro sondas ICMP (Internet Control Message Protocol) para medir perda e tempo de ida e volta. Como um servidor pode responder ao `ping` mas ter o serviço fechado, `nc -zv <host> <porta>` (netcat; no PowerShell, `Test-NetConnection <host> -Port <porta>`) testa se a porta TCP aceita conexão, e `curl -I <url>` (no PowerShell 5.1, `curl.exe -I <url>`, pois `curl` é apelido de `Invoke-WebRequest`) consulta os cabeçalhos HTTP",
      },
      {
        id: "rd-terminal-de-rede--consultar-dns-no-terminal",
        text: "`dig <nome>` (no Windows PowerShell, use `Resolve-DnsName` ou `nslookup`) envia uma consulta DNS detalhada mostrando qual servidor respondeu, o registro retornado, o tempo de consulta e o TTL restante no cache (tempo de validade em segundos no cache DNS — diferente do TTL de saltos do IP); `dig +short <nome>` devolve só o resultado enxuto. No Linux com systemd, `resolvectl status` mostra o servidor DNS configurado por interface",
      },
      {
        id: "rd-terminal-de-rede--mudanca-temporaria-versus-persistente",
        text: "Alterações feitas diretamente com `ip addr add` ou `ip route add` valem imediatamente na memória do kernel, mas desaparecem ao reiniciar a máquina (ótimas para testar sem se trancar fora). Para tornar uma configuração permanente no Linux usam-se gerenciadores como Netplan, NetworkManager ou `systemd-networkd`, aprofundados na área de Linux",
      },
    ],
    tools: [
      "Terminal Linux (nativo, WSL no Windows ou máquina virtual Ubuntu)",
      "Pacote `iproute2` (`ip` e `ss`)",
      "Utilitários `ping`, `nc` (netcat-openbsd), `curl` e `dig` (pacote `dnsutils` / `bind-utils`)",
    ],
    resources: [
      {
        kind: "datasheet-manual",
        title: "Manual Linux ip-address(8) — Endereços IP nas interfaces",
        url: "https://man7.org/linux/man-pages/man8/ip-address.8.html",
        free: true,
        lang: "en",
        note: "Documentação oficial da sintaxe e da saída de `ip addr`.",
      },
      {
        kind: "datasheet-manual",
        title: "Manual Linux ip-route(8) — Tabela de roteamento no Linux",
        url: "https://man7.org/linux/man-pages/man8/ip-route.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title: "Manual Linux ss(8) — Inspeção de soquetes abertos",
        url: "https://man7.org/linux/man-pages/man8/ss.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Microsoft Learn — Instalar o Linux no Windows com WSL",
        url: "https://learn.microsoft.com/pt-br/windows/wsl/install",
        free: true,
        lang: "pt-BR",
        note: "Caminho oficial para rodar `ip`, `ss` e ferramentas de rede Linux em computadores Windows.",
      },
    ],
    ai: {
      strategy:
        "Cole saídas reais dos seus comandos de leitura (removendo IPs públicos pessoais se houver) e tente escrever primeiro o que cada linha significa antes de pedir a revisão da IA. Nunca execute um comando de alteração sugerido sem entender qual interface ou rota ele modifica.",
      prompt:
        "Executei comandos de inspeção de rede no meu ambiente Linux de estudo e tentei interpretar a saída sozinho. Confira minha leitura sem pular os detalhes.\n\nSaída anonimizada (sem dados pessoais nem endereços públicos reais):\n```\n[cole aqui a saída de ip -br addr, ip route e ss -tulnp]\n```\n\nO que eu concluí olhando essas linhas:\n- Interface ativa e endereço IPv4: [sua resposta]\n- Gateway padrão: [sua resposta]\n- Serviços escutando fora de localhost: [sua resposta]\n\nCorrija o que eu li errado, destaque qualquer flag de interface (como `LOWER_UP` ou `NO-CARRIER`) que eu ignorei e sugira o próximo comando somente de leitura para testar se a resolução de nomes está funcionando.",
    },
    challenge:
      "Abra um terminal Linux (nativo, WSL ou VM) e rode apenas comandos de leitura para montar o retrato de rede da sua máquina: `ip -br link`, `ip -br addr`, `ip route`, `ip neigh`, `ss -tulnp` e `dig example.com`. Sem expor endereços públicos pessoais, escreva um relatório curto identificando: a interface principal de saída, se o link físico está ativo (`LOWER_UP`), o IP privado e a máscara, o IP e o MAC do gateway padrão, uma porta aberta em `127.0.0.1` (se houver) e qual servidor DNS respondeu à consulta do `dig`.",
    mastery: [
      "Lê o estado de link, endereço IP, gateway padrão e tabela de vizinhos usando o conjunto `ip` no Linux.",
      "Distingue um serviço escutando apenas em `127.0.0.1` de um serviço acessível pela rede usando `ss -tulnp`.",
      "Separa teste de alcance IP (`ping`), teste de porta TCP (`nc`) e teste de resolução de nomes (`dig`).",
      "Explica a diferença entre alteração temporária via `ip` e configuração persistente após reinício.",
    ],
    selfCheck: [
      {
        question:
          "Um servidor web responde ao `ping`, mas o navegador acusa conexão recusada na porta 80. O que `ss -tulnp` no servidor ajuda a descobrir em segundos?",
        answer:
          "Ele mostra se existe de fato algum processo escutando na porta 80 e em qual endereço local. É comum descobrir que o processo está parado, escutando em outra porta (como 8080) ou preso apenas ao endereço `127.0.0.1`, aceitando conexões só da própria máquina e recusando pedidos vindos da rede.",
      },
      {
        question:
          "O comando `ip -br link` mostra a interface `eth0` como `DOWN`, mas o cabo está plugado. O que isso indica?",
        answer:
          "Indica que a interface está administrativamente desligada no sistema operacional (falta `ip link set eth0 up`) ou que não há sinal físico válido no enlace (`NO-CARRIER` ao olhar `ip link show eth0`). Diferenciar estado administrativo de sinal físico (`LOWER_UP`) evita trocar um cabo bom quando a porta só estava desabilitada.",
      },
      {
        question:
          "Você adicionou uma rota de teste com `ip route add` e ela funcionou, mas sumiu no dia seguinte após queda de energia. Por quê?",
        answer:
          "Porque comandos do `iproute2` alteram somente as tabelas ativas na memória do kernel Linux. Ao reiniciar o sistema, essas mudanças se perdem e prevalece o que está gravado nos arquivos do gerenciador de rede configurado no sistema operacional.",
      },
    ],
  }),

  defineTopic("rd-laboratorio-de-redes", {
    summary:
      "Como montar topologias virtuais descartáveis em casa usando Containerlab e FRRouting: pares `veth`, arquivo `.clab.yml`, console `vtysh`, comparação com GNS3/EVE-NG/Packet Tracer e versionamento no Git.",
    why: "Estudar redes apenas lendo slides deixa tudo abstrato, mas comprar vários roteadores físicos ou arriscar mudanças na rede da empresa é inviável para quem está aprendendo. Com Containerlab e FRRouting você sobe os três roteadores do Contratempo em segundos num notebook comum, quebra um enlace de propósito, observa o resultado e reconstrói tudo limpo a partir de um único arquivo de texto versionado no Git.",
    subtopics: [
      {
        id: "rd-laboratorio-de-redes--conteineres-e-veth",
        text: "Em vez de emular máquinas virtuais pesadas para cada roteador, o Containerlab usa contêineres Linux leves — cada um com sua própria tabela de interfaces e rotas — ligados por pares `veth` (virtual Ethernet), que funcionam como um cabo de rede virtual entre dois contêineres dentro do mesmo kernel Linux",
      },
      {
        id: "rd-laboratorio-de-redes--requisito-de-sistema",
        text: "Como o Containerlab depende de recursos nativos do kernel Linux e de Docker (ou runtime compatível), ele roda diretamente em Linux ou dentro do WSL 2 no Windows, e não no PowerShell puro. No macOS, é possível executá-lo dentro de uma máquina virtual Linux leve (como Lima ou Multipass)",
      },
      {
        id: "rd-laboratorio-de-redes--anatomia-clab-yml",
        text: 'Toda topologia nasce em um arquivo declarativo `.clab.yml` com três blocos principais: `name` (nome do laboratório), `topology.nodes` (cada roteador ou estação, sua imagem de contêiner e arquivos de configuração montados) e `topology.links` (pares de portas como `["matriz:eth1", "olaria:eth1"]`)',
      },
      {
        id: "rd-laboratorio-de-redes--ciclo-subir-inspecionar-destruir",
        text: "O ciclo de trabalho é descartável e reproduzível: `sudo containerlab deploy -t contratempo.clab.yml` cria os nós e enlaces, `sudo containerlab inspect` mostra nomes e IPs de gerência, `docker exec -it <no> sh` entra num equipamento e `sudo containerlab destroy -t contratempo.clab.yml --cleanup` remove tudo sem deixar sobras",
      },
      {
        id: "rd-laboratorio-de-redes--frrouting-e-vtysh",
        text: "O FRRouting (FRR) é uma suíte aberta de roteamento usada em laboratórios e redes reais. Ele roda processos separados por função — `zebra` conversa com o kernel Linux para instalar rotas, enquanto daemons como `ospfd`, `bgpd` e `bfdd` cuidarão de protocolos dinâmicos nas fases seguintes — todos gerenciados por um console unificado chamado `vtysh`",
      },
      {
        id: "rd-laboratorio-de-redes--habilitar-daemons-frr",
        text: "No FRR, cada daemon precisa estar habilitado no arquivo `/etc/frr/daemons` antes de o processo subir, e a configuração salva fica em `/etc/frr/frr.conf`. Esquecer de ativar um daemon no arquivo `daemons` faz o `vtysh` aceitar comandos parciais ou não subir o protocolo esperado, um detalhe simples que poupa horas de investigação",
      },
      {
        id: "rd-laboratorio-de-redes--comparacao-com-outras-ferramentas",
        text: "Cada simulador tem lugar certo: o Cisco Packet Tracer é leve e ótimo para cliques iniciais sem instalar Linux, mas simula um subconjunto fechado; GNS3 e EVE-NG rodam imagens de fabricantes reais com interface gráfica, exigindo muita RAM e licenças de imagem; o Containerlab consome pouca memória, roda pilhas reais (Linux, FRR, SONiC, Arista cEOS) e integra-se direto a testes automatizados",
      },
      {
        id: "rd-laboratorio-de-redes--versionar-topologia-no-git",
        text: "Guardar o arquivo `.clab.yml` e a pasta de configurações iniciais num repositório Git permite comparar mudanças com `git diff`, voltar a uma versão funcional em segundos e compartilhar o laboratório inteiro com outra pessoa sem enviar imagens gigantes nem senhas reais",
      },
    ],
    tools: [
      "Containerlab instalado em Linux ou WSL 2",
      "Docker Engine com imagem oficial do FRRouting (`quay.io/frrouting/frr` ou similar documentada)",
      "Console `vtysh` e comandos `ip` dentro dos contêineres",
      "Git para versionar o arquivo `.clab.yml` e as configurações iniciais",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Containerlab — Guia de Início Rápido (Quickstart)",
        url: "https://containerlab.dev/quickstart/",
        free: true,
        lang: "en",
        note: "Instalação oficial, requisitos e primeiro deploy em minutos.",
      },
      {
        kind: "documentacao",
        title: "Containerlab — Especificação do arquivo de topologia (.clab.yml)",
        url: "https://containerlab.dev/manual/topo-def-file/",
        free: true,
        lang: "en",
        note: "Referência completa de `nodes`, `links`, `binds` e execução de comandos de partida.",
      },
      {
        kind: "documentacao",
        title: "FRRouting — Documentação do daemon Zebra e arquitetura FRR",
        url: "https://docs.frrouting.org/en/latest/zebra.html",
        free: true,
        lang: "en",
        note: "Explica como o FRR instala rotas no kernel Linux e como o `vtysh` coordena os daemons.",
      },
      {
        kind: "livro-livre",
        title: "Pro Git (em português) — Fundamentos de versionamento",
        url: "https://git-scm.com/book/pt-br/v2",
        free: true,
        lang: "pt-BR",
        note: "Referência oficial gratuita para versionar seus arquivos `.clab.yml` e configurações.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA ajuda para revisar a sintaxe YAML do seu `.clab.yml` ou explicar uma mensagem de erro do `containerlab deploy`, mas monte a lista de nós e enlaces a partir do seu próprio diagrama. Sempre valide depois se as interfaces declaradas no YAML batem com as configuradas no `frr.conf`.",
      prompt:
        "Escrevi uma topologia inicial do Containerlab para um laboratório de três roteadores em anel e quero que você revise antes de eu rodar `deploy`.\n\nMeu arquivo `.clab.yml`:\n```yaml\n[cole aqui seu arquivo .clab.yml sem senhas nem credenciais]\n```\n\nVerifique estes quatro pontos:\n1. Se há algum nome de interface duplicado no mesmo nó dentro de `links` ou indentação YAML inválida.\n2. Se os caminhos de `binds` para `/etc/frr/daemons` e `/etc/frr/frr.conf` fazem sentido para os nós FRR.\n3. Quais três comandos de verificação eu devo rodar logo após o `deploy` para confirmar que cada nó subiu, que os enlaces `eth1`/`eth2` aparecem como `UP` e que o `vtysh` responde.\n4. Como organizar esse laboratório em pastas para versionar no Git sem commitar arquivos temporários gerados pelo Containerlab (`clab-*`).",
    },
    challenge:
      "Crie o repositório local do laboratório do Contratempo com um arquivo `contratempo-anel.clab.yml` contendo três nós Linux/FRR (`matriz`, `olaria` e `farol`) ligados em anel por três enlaces ponto a ponto (`matriz:eth1`–`olaria:eth1`, `matriz:eth2`–`farol:eth1` e `olaria:eth2`–`farol:eth2`). Suba a topologia com Containerlab, entre em `matriz`, confira com `ip -br link` que `eth1` e `eth2` estão presentes, abra o `vtysh` e execute `show version` e `show interface brief`. Depois destrua o laboratório com `--cleanup` e verifique que um segundo `deploy` recria o ambiente idêntico; adicione `clab-*` ao `.gitignore`.",
    mastery: [
      "Escreve um arquivo `.clab.yml` com nós, enlaces e arquivos de configuração montados sem erros de sintaxe.",
      "Sobe, inspeciona e destrói uma topologia descartável no Containerlab preservando apenas os arquivos declarativos.",
      "Explica o papel do daemon `zebra` e do console `vtysh` dentro do FRRouting.",
      "Justifica quando escolher Containerlab em vez de Packet Tracer ou máquinas virtuais pesadas.",
    ],
    selfCheck: [
      {
        question:
          "Por que o Containerlab consegue rodar dez roteadores FRR em um notebook onde dez máquinas virtuais de roteadores travariam a memória?",
        answer:
          "Porque cada nó roda como um contêiner que compartilha o mesmo kernel Linux do hospedeiro, isolando apenas processos, arquivos e namespaces de rede. Não há duplicação de sistema operacional completo nem emulação pesada de hardware para cada roteador, reduzindo drasticamente o consumo de RAM e o tempo de partida.",
      },
      {
        question:
          "No FRRouting, você entrou no `vtysh` e tentou conferir rotas, mas o daemon `zebra` não está ativo. O que acontece com as rotas configuradas nos protocolos?",
        answer:
          "Elas não chegam à tabela de encaminhamento do kernel Linux. O `zebra` é o intermediário central que recebe as melhores rotas dos outros daemons e as instala no plano de dados do sistema operacional; sem ele rodando, o pacote real não segue os caminhos calculados.",
      },
      {
        question:
          "Por que é boa prática colocar a pasta gerada `clab-*` no `.gitignore` do seu laboratório?",
        answer:
          "Porque o Containerlab recria essa pasta automaticamente a cada `deploy` com arquivos de estado temporário, certificados locais de gerência e dados específicos da execução atual. Versionar apenas o `.clab.yml` e as configurações-base mantém o histórico limpo e garante que o laboratório suba igual em outra máquina.",
      },
    ],
  }),
];
