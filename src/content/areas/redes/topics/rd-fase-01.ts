import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const RD_FASE_01: Topic[] = [
  defineTopic("rd-ethernet-e-mac", {
    summary:
      "A estrutura do quadro Ethernet II, os 48 bits do endereço MAC (OUI, unicast, multicast e broadcast), por que o MAC muda em cada roteador e como ler um quadro bruto em hexadecimal.",
    why: "Toda comunicação em rede local cabeada viaja dentro de quadros Ethernet endereçados por MAC antes mesmo de qualquer roteador olhar o IP. Confundir o alcance local do endereço MAC com o alcance global do IP faz muita gente tentar rotear endereços físicos ou estranhar por que uma captura mostra o MAC do roteador em vez do MAC do servidor distante. Dominar a leitura de um quadro Ethernet resolve esse nó de vez.",
    subtopics: [
      {
        id: "rd-ethernet-e-mac--estrutura-quadro-ethernet-ii",
        text: "O quadro Ethernet II padrão (IEEE 802.3) começa com 7 bytes de preâmbulo e 1 byte SFD (Start Frame Delimiter) usados pelo hardware para sincronizar o relógio, seguidos por 6 bytes de MAC de destino, 6 bytes de MAC de origem, 2 bytes de EtherType, carga útil de 46 a 1500 bytes e 4 bytes finais de FCS (Frame Check Sequence)",
      },
      {
        id: "rd-ethernet-e-mac--ethertype-e-payload-minimo",
        text: "O campo EtherType avisa ao receptor qual protocolo está guardado dentro do quadro: `0x0800` indica IPv4, `0x0806` indica ARP e `0x86dd` indica IPv6. Quando a carga útil tem menos de 46 bytes, a placa preenche com zeros (padding) para garantir o tamanho mínimo de 64 bytes de quadro no fio (excluindo o preâmbulo)",
      },
      {
        id: "rd-ethernet-e-mac--anatomia-48-bits-mac",
        text: "Um endereço MAC (Media Access Control) possui 48 bits escritos em seis octetos hexadecimais, como `02:40:10:00:00:11`. Os primeiros 24 bits formam o OUI (Organizationally Unique Identifier), atribuído pelo IEEE ao fabricante da placa, e os 24 bits finais identificam a interface específica",
      },
      {
        id: "rd-ethernet-e-mac--bits-unicast-multicast-e-ul",
        text: "Os dois bits menos significativos do primeiro byte do MAC carregam significado especial: o bit 0 (I/G, Individual/Group) vale `0` em endereços unicast (um destino só) e `1` em endereços multicast/broadcast; o bit 1 (U/L, Universal/Local) vale `0` em MAC gravado de fábrica e `1` em endereço administrado localmente (como em máquinas virtuais, contêineres ou privacidade Wi-Fi)",
      },
      {
        id: "rd-ethernet-e-mac--broadcast-e-multicast-l2",
        text: "O endereço `ff:ff:ff:ff:ff:ff` é o broadcast de camada 2: toda placa na mesma rede local aceita e processa esse quadro. Já endereços multicast de camada 2, como o prefixo `01:00:5e` usado para IPv4 multicast, entregam o quadro apenas às interfaces interessadas naquele grupo, evitando acordar todas as máquinas sem necessidade",
      },
      {
        id: "rd-ethernet-e-mac--por-que-mac-muda-no-roteador",
        text: "Endereços MAC não são hierárquicos por localização e só fazem sentido dentro do mesmo enlace local. Quando um pacote sai do computador `sala` na `matriz` rumo ao estúdio `piano` no `farol`, o primeiro quadro leva o MAC de destino do roteador `matriz`; ao atravessar para o próximo enlace, o roteador descarta o envelope antigo e cria um quadro novo com seus próprios MACs locais",
      },
      {
        id: "rd-ethernet-e-mac--fcs-e-integridade-no-fio",
        text: "Os 4 bytes de FCS no final do quadro guardam um código CRC-32 (Cyclic Redundancy Check) calculado sobre cabeçalho e carga útil. A placa receptora recalcula o CRC ao receber o quadro e descarta silenciosamente qualquer quadro corrompido antes de passá-lo ao sistema operacional, registrando o erro no contador da interface",
      },
      {
        id: "rd-ethernet-e-mac--leitura-em-hexadecimal",
        text: "Em um despejo hexadecimal bruto de captura (que veremos com mais profundidade no Wireshark), os bytes 0 a 5 são sempre o MAC de destino, os bytes 6 a 11 são o MAC de origem e os bytes 12 e 13 são o EtherType. Olhar esses 14 bytes já diz quem falou com quem no enlace e qual protocolo viaja dentro (comutação em switches multiporta e VLANs entram no Quadro 2)",
      },
    ],
    tools: [
      "`ip -br link` no Linux (ou `getmac` / `ipconfig /all` no Windows) para ler o MAC real da interface",
      "Calculadora ou Python para conferir os bits I/G e U/L do primeiro octeto de um MAC",
      "Tabela de EtherTypes comuns (`0x0800`, `0x0806`, `0x86dd`) para leitura de cabeçalhos",
    ],
    resources: [
      {
        kind: "norma",
        title: "IEEE 802.3 — Especificação oficial do quadro Ethernet",
        url: "https://standards.ieee.org/ieee/802.3/10422/",
        free: true,
        lang: "en",
        note: "Norma de referência para formato de quadro, tamanho mínimo/máximo e endereçamento MAC.",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Ethernet e Enlace Multiacesso",
        url: "https://book.systemsapproach.org/direct/ethernet.html",
        free: true,
        lang: "en",
        note: "Explica formato do quadro Ethernet II, endereçamento MAC e história da camada 2.",
      },
      {
        kind: "documentacao",
        title: "Wireshark — Referência de campos de exibição Ethernet (`eth.*`)",
        url: "https://www.wireshark.org/docs/dfref/",
        free: true,
        lang: "en",
        note: "Catálogo oficial de nomes de campos para inspecionar cabeçalhos Ethernet e EtherType.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar pequenos blocos hexadecimais de 14 bytes (cabeçalho Ethernet II) e decodifique você mesmo o MAC de destino, o MAC de origem, os bits I/G e U/L e o EtherType antes de pedir a correção.",
      prompt:
        "Gere um desafio prático de leitura de cabeçalho Ethernet II em hexadecimal e aguarde minha resposta antes de revelar a solução.\n\nInstruções:\n- Crie 3 cabeçalhos Ethernet II inventados de 14 bytes em hexadecimal (sem preâmbulo nem FCS): um transportando IPv4 unicast com MAC administrado localmente, um broadcast carregando ARP e um multicast IPv4.\n- Misture a ordem dos três e mostre apenas os bytes em hexadecimal, numerados como Quadro A, Quadro B e Quadro C.\n- Depois que eu responder para cada quadro qual é o MAC de destino, o MAC de origem, o significado dos bits I/G e U/L do primeiro byte e o protocolo indicado pelo EtherType, corrija erro por erro mostrando o primeiro byte em binário.",
    },
    challenge:
      "Considere o despejo hexadecimal inventado de um quadro capturado na rede da `matriz` do Contratempo: `ff ff ff ff ff ff 02 40 10 00 00 11 08 06`. Sem usar ferramenta automática, extraia o MAC de destino, o MAC de origem e o EtherType. Converta o primeiro byte do MAC de origem (`0x02`) para binário de 8 bits e prove se ele é unicast ou multicast e se é gravado de fábrica (universal) ou administrado localmente. Por fim, explique em um parágrafo por que o MAC `02:40:10:00:00:11` do computador `sala` nunca aparecerá no quadro Ethernet recebido pelo estúdio `piano` no `farol`.",
    mastery: [
      "Identifica MAC de destino, MAC de origem e EtherType nos 14 primeiros bytes de um quadro Ethernet II.",
      "Determina pelos bits I/G e U/L do primeiro octeto se um MAC é unicast, multicast, universal ou local.",
      "Reconhece `ff:ff:ff:ff:ff:ff` como broadcast de camada 2 e os EtherTypes `0x0800`, `0x0806` e `0x86dd`.",
      "Explica por que o MAC tem validade restrita ao enlace local e é reescrito em cada roteador.",
    ],
    selfCheck: [
      {
        question:
          "Por que o quadro Ethernet exige no mínimo 46 bytes de carga útil (64 bytes no total sem preâmbulo)?",
        answer:
          "Esse tamanho mínimo vem da necessidade histórica de o transmissor Ethernet conseguir detectar colisões antes de terminar de enviar o quadro no cabo compartilhado (CSMA/CD), e foi mantido na norma IEEE 802.3 por compatibilidade. Qualquer quadro menor que 64 bytes recebido na interface é tratado como erro (runt) e descartado.",
      },
      {
        question:
          "Olhando apenas para o endereço MAC `01:00:5e:00:00:05`, como provar imediatamente que ele não pode ser o MAC de origem de uma interface comum?",
        answer:
          "Convertendo o primeiro byte `0x01` para binário obtemos `00000001`. O bit menos significativo (bit I/G) está em `1`, o que classifica o endereço como multicast/grupo. Um endereço de grupo pode ser destino de um quadro, mas uma interface individual nunca envia um quadro usando endereço multicast como origem.",
      },
      {
        question:
          "Se uma placa de rede recebe um quadro com FCS inválido, ela envia um pedido de retransmissão Ethernet de volta?",
        answer:
          "Não. O Ethernet não faz retransmissão nem confirmação de entrega: a placa apenas descarta o quadro corrompido e incrementa o contador de erros de CRC/FCS. Se a comunicação precisar de entrega garantida, uma camada superior (como o TCP no Quadro 3) cuidará de detectar a falta do dado e reenviar.",
      },
    ],
  }),

  defineTopic("rd-ipv4-cabecalho-e-enderecos", {
    summary:
      "Os campos do cabeçalho IPv4 de 20 bytes (IHL, DSCP, comprimento total, fragmentação, TTL, protocolo e checksum), por que as antigas classes A/B/C ficaram no passado e as faixas privadas e reservadas.",
    why: "O cabeçalho IPv4 é o passaporte que acompanha o pacote por todos os roteadores da internet. Saber ler seus 20 bytes explica como um roteador mata loops com o TTL, como identifica se dentro vem TCP, UDP ou ICMP, e por que certos blocos como `10.0.0.0/8`, `169.254.0.0/16` ou `100.64.0.0/10` têm comportamento especial e jamais devem ser misturados com endereços públicos reais.",
    subtopics: [
      {
        id: "rd-ipv4-cabecalho-e-enderecos--campos-cabecalho-20-bytes",
        text: "Sem opções extras, o cabeçalho IPv4 (RFC 791) tem 20 bytes fixos: Versão (4 bits, valor `4`), IHL (Internet Header Length em palavras de 32 bits; valor `5` = 20 bytes), DSCP/ECN (Differentiated Services Code Point e Explicit Congestion Notification, para priorização e aviso de congestionamento, vistos nos Quadros 3 e 11), Comprimento Total (até 65.535 bytes), Identificação, Flags e Offset de fragmentação, TTL, Protocolo, Header Checksum, IP de Origem e IP de Destino",
      },
      {
        id: "rd-ipv4-cabecalho-e-enderecos--ttl-protocolo-e-checksum",
        text: "Três campos guiam o trabalho diário do roteador: o TTL (Time to Live, 8 bits) é reduzido em 1 a cada salto e faz o pacote ser descartado ao atingir zero para impedir loops eternos; o campo Protocolo indica o conteúdo interno (`1` para ICMP, `6` para TCP, `17` para UDP); e o Header Checksum confere somente o cabeçalho IPv4 e precisa ser recalculado a cada salto porque o TTL mudou",
      },
      {
        id: "rd-ipv4-cabecalho-e-enderecos--classes-historicas-obsoletas",
        text: "Nos primórdios da internet, o IPv4 dividia endereços em classes fixas pelo primeiro octeto: Classe A (`0–127`, `/8`), Classe B (`128–191`, `/16`), Classe C (`192–223`, `/24` — a notação `/n` indica quantos bits identificam a rede e será detalhada no próximo tópico), Classe D (`224–239`, multicast) e Classe E (`240–255`, reservada). Esse modelo desperdiçava milhões de endereços e foi abandonado nos anos 1990 em favor de prefixos flexíveis (CIDR, assunto do próximo tópico)",
      },
      {
        id: "rd-ipv4-cabecalho-e-enderecos--faixas-privadas-rfc1918",
        text: "A RFC 1918 reservou três blocos privados que qualquer organização pode usar livremente em redes internas, mas que não são roteados na internet pública: `10.0.0.0/8` (`10.0.0.0` a `10.255.255.255`), `172.16.0.0/12` (`172.16.0.0` a `172.31.255.255`) e `192.168.0.0/16` (`192.168.0.0` a `192.168.255.255`). É dentro de `10.0.0.0/8` que vivem as três unidades do Contratempo (`10.40.0.0/16`, `10.41.0.0/16`, `10.42.0.0/16`)",
      },
      {
        id: "rd-ipv4-cabecalho-e-enderecos--loopback-e-link-local",
        text: "O bloco `127.0.0.0/8` (especialmente `127.0.0.1`) é o endereço de loopback: pacotes enviados para ele nunca saem da própria máquina, servindo para testar serviços locais. Já `169.254.0.0/16` (RFC 3927, link-local ou APIPA) é escolhido automaticamente pelo sistema operacional quando falha a obtenção automática de IP na rede local — ver um IP `169.254.x.x` numa estação é sinal clássico de problema no DHCP (atribuição automática de IP, Quadro 4) ou na VLAN (rede local virtual, Quadro 2)",
      },
      {
        id: "rd-ipv4-cabecalho-e-enderecos--cgnat-rfc6598",
        text: "O bloco `100.64.0.0/10` (`100.64.0.0` a `100.127.255.255`, RFC 6598) é reservado para espaço de endereços compartilhado entre provedores e assinantes sob CGNAT (Carrier-Grade NAT). Ele evita que o endereço interno da operadora colida com as faixas RFC 1918 usadas dentro da casa ou empresa do cliente (o funcionamento da tradução NAT/CGNAT entra no Quadro 4)",
      },
      {
        id: "rd-ipv4-cabecalho-e-enderecos--blocos-de-documentacao-rfc5737",
        text: "Para livros, cursos, diagramas e laboratórios de internet simulada, a RFC 5737 reservou três blocos públicos de documentação: `192.0.2.0/24` (TEST-NET-1), `198.51.100.0/24` (TEST-NET-2) e `203.0.113.0/24` (TEST-NET-3). Usar esses blocos garante que um exemplo de laboratório nunca aponte por acidente para um servidor real de terceiros",
      },
      {
        id: "rd-ipv4-cabecalho-e-enderecos--multicast-e-enderecos-especiais",
        text: "Outros endereços cumprem funções bem definidas: `0.0.0.0` representa endereço indefinido ou todas as interfaces locais ao escutar uma porta; `255.255.255.255` é o broadcast limitado da rede local (não atravessa roteadores); e `224.0.0.0/4` (`224.0.0.0` a `239.255.255.255`) atende multicast IPv4, usado por protocolos de roteamento e distribuição de áudio em grupo",
      },
    ],
    tools: [
      "Diagrama do cabeçalho IPv4 (RFC 791) com posições de bytes de 0 a 19",
      "Tabela das faixas reservadas pela IANA (RFC 1918, RFC 3927, RFC 5737, RFC 6598)",
      "Terminal Linux (`ip addr`, `ping`) para observar `127.0.0.1` e o TTL inicial nas respostas",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 791 — Internet Protocol (formato do cabeçalho IPv4)",
        url: "https://www.rfc-editor.org/info/rfc791",
        free: true,
        lang: "en",
        note: "Define campo a campo os 20 bytes do cabeçalho IPv4.",
      },
      {
        kind: "especificacao",
        title: "RFC 1918 — Address Allocation for Private Internets",
        url: "https://www.rfc-editor.org/info/rfc1918",
        free: true,
        lang: "en",
        note: "Define os três blocos privados `10/8`, `172.16/12` e `192.168/16`.",
      },
      {
        kind: "especificacao",
        title: "RFC 5737 — IPv4 Address Blocks Reserved for Documentation",
        url: "https://www.rfc-editor.org/info/rfc5737",
        free: true,
        lang: "en",
        note: "Define `192.0.2.0/24`, `198.51.100.0/24` e `203.0.113.0/24` para exemplos e laboratórios.",
      },
      {
        kind: "especificacao",
        title: "RFC 6598 — IANA-Reserved IPv4 Prefix for Shared Address Space (CGNAT)",
        url: "https://www.rfc-editor.org/info/rfc6598",
        free: true,
        lang: "en",
        note: "Especifica o bloco `100.64.0.0/10` usado por provedores de acesso.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para praticar a classificação rápida de endereços IPv4 e a leitura de cabeçalhos em hexadecimal. Nunca aceite sem checar afirmações sobre quais endereços pertencem a `172.16.0.0/12` ou `100.64.0.0/10` — confira sempre os limites exatos do segundo octeto.",
      prompt:
        "Crie um teste de triagem de 10 endereços IPv4 misturando endereços privados (RFC 1918), públicos comuns, CGNAT (RFC 6598), documentação (RFC 5737), link-local (RFC 3927), loopback e multicast.\n\nRegras:\n- Inclua pegadinhas clássicas de fronteira, como um endereço próximo de `172.32.x.x` e outro próximo de `100.128.x.x`.\n- Mostre só a lista numerada de 1 a 10 e aguarde minha classificação antes de dar o gabarito.\n- Depois que eu classificar cada IP e dizer se ele deveria ou não aparecer na internet pública, corrija minhas respostas citando a RFC correspondente de cada faixa.",
    },
    challenge:
      "Pegue o cabeçalho IPv4 em hexadecimal inventado abaixo, capturado no tráfego da `matriz` do Contratempo: `45 00 00 3c 1c 46 40 00 40 06 00 00 0a 28 0a 0b 0a 2a 0a 0b`. Decodifique manualmente sem software: a versão IP, o tamanho do cabeçalho em bytes (a partir do IHL), o comprimento total do pacote em bytes, o TTL em decimal, o protocolo interno (`0x06`), o IP de origem e o IP de destino em notação decimal pontuada. Em seguida, classifique os endereços `10.40.10.11`, `172.31.255.1`, `172.32.0.1`, `100.64.5.10`, `169.254.12.4` e `198.51.100.1` dizendo a função de cada um.",
    mastery: [
      "Decodifica versão, IHL, comprimento total, TTL, protocolo e IPs de origem e destino em um cabeçalho IPv4 de 20 bytes.",
      "Explica por que o roteador decrementa o TTL e recalcula o Header Checksum em cada salto.",
      "Classifica instantaneamente endereços RFC 1918, loopback, link-local, CGNAT, documentação e multicast.",
      "Explica por que o modelo antigo de classes A, B e C foi substituído pelo roteamento sem classes.",
    ],
    selfCheck: [
      {
        question:
          "Se um computador na sala de aula do Contratempo aparece com o IP `169.254.88.14`, o que provavelmente aconteceu?",
        answer:
          "O sistema operacional não conseguiu obter endereço de um servidor DHCP na rede local e atribuiu a si mesmo um endereço link-local da faixa `169.254.0.0/16` (RFC 3927). Esse endereço permite comunicação apenas naquele segmento físico imediato e nunca é roteado; o diagnóstico deve checar cabo, VLAN da porta e alcance ao servidor DHCP.",
      },
      {
        question: "O endereço `172.32.10.5` pertence à faixa privada RFC 1918?",
        answer:
          "Não. O bloco privado `172.16.0.0/12` vai de `172.16.0.0` até `172.31.255.255` (16 blocos `/16`). A partir de `172.32.0.0` já é espaço público roteável na internet; usar `172.32.x.x` em uma rede interna cria conflito com destinos públicos reais.",
      },
      {
        question:
          "Por que o cabeçalho IPv4 precisa ser recalculado em cada roteador se os IPs de origem e destino não mudam?",
        answer:
          "Porque cada roteador subtrai 1 do campo TTL (e eventualmente altera DSCP/ECN). Como o Header Checksum protege os bytes do cabeçalho IPv4, qualquer mudança de bit dentro do cabeçalho exige atualizar o checksum antes de encaminhar o pacote para o próximo salto.",
      },
    ],
  }),

  defineTopic("rd-cidr-e-mascaras", {
    summary:
      "Notação de prefixo `/n` e máscara decimal, operação AND para achar a rede, cálculo de broadcast e hosts úteis, os casos especiais `/31` e `/32`, teste de mesma sub-rede e sumarização.",
    why: "Sem ler máscaras CIDR com fluência, qualquer tabela de rotas, regra de firewall ou erro de gateway parece loteria. Um computador configurado com `/25` quando a rede é `/24` consegue falar com parte dos vizinhos e falha silenciosamente com o resto. Dominar a aritmética de prefixos de cabeça ou no papel dá autonomia total sobre o endereçamento IPv4.",
    subtopics: [
      {
        id: "rd-cidr-e-mascaras--notacao-prefixo-e-mascara",
        text: "Na notação CIDR (Classless Inter-Domain Routing, RFC 4632), `/n` informa quantos bits mais à esquerda pertencem à porção de rede e os `32 - n` bits restantes pertencem aos equipamentos (hosts). Assim, `/24` equivale a 24 bits em `1` e 8 bits em `0`, ou `255.255.255.0`; `/26` equivale a `255.255.255.192`",
      },
      {
        id: "rd-cidr-e-mascaras--operacao-and-para-endereco-de-rede",
        text: "Para descobrir a qual rede um IP pertence, aplica-se AND bit a bit entre o IP e a máscara. Em `10.40.10.75/26` (máscara `255.255.255.192`), os três primeiros octetos repetem-se e no último `75` (`01001011`) AND `192` (`11000000`) resulta em `64` (`01000000`), revelando a sub-rede `10.40.10.64/26`",
      },
      {
        id: "rd-cidr-e-mascaras--tamanho-do-bloco-e-salto-magico",
        text: "O tamanho total do bloco no octeto interessante (o octeto onde a máscara não é `255` nem `0`) é `256 - octeto_da_mascara`. Para `/26` (`192`), o salto é `256 - 192 = 64`, gerando blocos alinhados em `0, 64, 128, 192`. Esse atalho permite calcular sub-redes em segundos sem abrir calculadora",
      },
      {
        id: "rd-cidr-e-mascaras--rede-broadcast-e-hosts-uteis",
        text: "Em sub-redes comuns (`n <= 30`), todos os bits de host em `0` formam o endereço de rede e todos em `1` formam o broadcast da sub-rede, ambos reservados. O total de endereços é `2^(32 - n)` e o número de endereços atribuíveis a equipamentos é `2^(32 - n) - 2`: em `10.40.10.64/26` há 64 endereços, rede `.64`, primeiro útil `.65`, último útil `.126` e broadcast `.127`",
      },
      {
        id: "rd-cidr-e-mascaras--caso-especial-barra-31",
        text: "A RFC 3021 definiu o uso de prefixos `/31` especificamente em enlaces ponto a ponto entre dois roteadores, onde não há necessidade de endereço de rede nem broadcast separados: ambos os endereços são utilizáveis. No anel do Contratempo, o enlace `matriz`–`olaria` usa `10.40.254.0/31` (`.0` em `matriz`, `.1` em `olaria`), economizando metade do espaço comparado a um `/30`",
      },
      {
        id: "rd-cidr-e-mascaras--caso-especial-barra-32",
        text: "Um prefixo `/32` (`255.255.255.255`) fixa todos os 32 bits e representa exatamente um único equipamento (rota de host). Ele é muito usado em interfaces loopback de roteadores — como `10.40.255.1/32` na `matriz` — e em regras precisas de roteamento ou firewall que precisam mirar um único IP",
      },
      {
        id: "rd-cidr-e-mascaras--teste-de-mesma-sub-rede",
        text: "Antes de enviar um pacote, a origem aplica a PRÓPRIA máscara tanto ao próprio IP quanto ao IP de destino. Se os resultados de rede coincidirem, ela tenta entrega direta na rede local; se diferirem, envia ao gateway padrão. Uma máscara errada num só computador (como `/25` onde deveria ser `/24`) faz com que ele mande ao gateway destinos que na verdade estão ao lado",
      },
      {
        id: "rd-cidr-e-mascaras--supernetting-e-sumarizacao",
        text: "Supernetting (agregação ou sumarização de rotas) faz o caminho inverso: junta blocos contíguos e alinhados em um único prefixo mais curto. Por exemplo, `10.40.0.0/24`, `10.40.1.0/24`, `10.40.2.0/24` e `10.40.3.0/24` compartilham os primeiros 22 bits e resumem-se exatamente em `10.40.0.0/22` — mas `10.40.1.0/24` a `10.40.4.0/24` não alinham num `/22`",
      },
      {
        id: "rd-cidr-e-mascaras--conferencia-com-python",
        text: "Depois de calcular no papel, vale conferir o resultado no terminal usando o módulo nativo `ipaddress` do Python (`python3 -c \"import ipaddress as i; n=i.ip_network('10.40.10.75/26', strict=False); print(n, n.broadcast_address)\"`). O objetivo da conferência é corrigir seu método manual, e não substituir o raciocínio (o plano multi-unidades com VLSM entra no próximo tópico)",
      },
    ],
    tools: [
      "Papel e caneta para treinar o método do salto (`256 - máscara`) sem calculadora",
      "Python 3 com biblioteca padrão `ipaddress` apenas para conferir suas respostas manuais",
      "Tabela de referência rápida dos prefixos `/22` a `/32`",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 4632 — Classless Inter-domain Routing (CIDR)",
        url: "https://www.rfc-editor.org/info/rfc4632",
        free: true,
        lang: "en",
        note: "Especificação oficial de prefixos CIDR e agregação de rotas na internet.",
      },
      {
        kind: "especificacao",
        title: "RFC 3021 — Using 31-Bit Prefixes on IPv4 Point-to-Point Links",
        url: "https://www.rfc-editor.org/info/rfc3021",
        free: true,
        lang: "en",
        note: "Justifica e padroniza o uso de `/31` sem desperdiçar endereços em enlaces entre roteadores.",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — IP Básico, Sub-redes e CIDR",
        url: "https://book.systemsapproach.org/internetworking/basic-ip.html",
        free: true,
        lang: "en",
        note: "Apresenta máscaras, agregação de prefixos e encaminhamento sem classes.",
      },
    ],
    ai: {
      strategy:
        "Peça listas cronometradas de exercícios CIDR de dificuldade crescente (começando em `/24`–`/30` e depois cruzando o terceiro octeto como `/21` e `/19`), resolva tudo no papel e só então envie para conferência. Peça sempre a explicação pelo octeto interessante e pelo alinhamento binário.",
      prompt:
        "Quero treinar cálculo CIDR sem calculadora. Monte uma bateria de 6 exercícios e espere minhas respostas antes de mostrar o gabarito.\n\nFormato dos 6 exercícios:\n- 2 prefixos no último octeto (`/25` a `/30`): pedir rede, primeiro útil, último útil e broadcast.\n- 2 prefixos no terceiro octeto (`/18` a `/23`): pedir rede, broadcast e total de hosts úteis.\n- 1 pergunta de teste de mesma sub-rede com dois IPs e uma máscara configurada errada em um dos lados.\n- 1 exercício de sumarização onde dois blocos são contíguos mas desalinhados (pegadinha de fronteira binária).\n\nUse apenas endereços de `10.40.0.0/16` ou `198.51.100.0/24`. Quando eu enviar minhas respostas, marque cada item como certo ou errado e, nos erros, mostre o cálculo pelo salto no octeto interessante.",
    },
    challenge:
      "Resolva no papel sem calculadora e depois confira no terminal com `python3 -c` importando `ipaddress` (ou no interpretador interativo `python3`): (1) Para `10.40.10.138/27`, encontre máscara decimal, endereço de rede, primeiro útil, último útil, broadcast e quantidade de hosts úteis; (2) Para `10.40.21.200/22`, encontre rede e broadcast; (3) O host `10.40.10.11/24` quer enviar um pacote para `10.40.10.140`, mas por erro alguém configurou `10.40.10.140` com máscara `/25` — explique o que cada ponta acha sobre estar ou não na mesma sub-rede; (4) Diga qual o menor prefixo único que resume `10.40.8.0/24`, `10.40.9.0/24`, `10.40.10.0/24` e `10.40.11.0/24`.",
    mastery: [
      "Calcula máscara decimal, rede, broadcast e faixa útil de qualquer prefixo `/16` a `/30` sem calculadora.",
      "Explica quando usar `/31` (enlaces ponto a ponto) e `/32` (loopbacks e rotas de host).",
      "Determina se dois IPs pertencem à mesma sub-rede e diagnostica falhas causadas por máscara divergente.",
      "Verifica se um grupo de sub-redes pode ser sumarizado em um único prefixo alinhado.",
    ],
    selfCheck: [
      {
        question:
          "Por que `10.40.10.64/26` é um bloco válido, mas `10.40.10.32/26` não é um endereço de rede válido?",
        answer:
          "Um `/26` tem salto de 64 endereços (`256 - 192`), então seus blocos alinhados só podem começar em múltiplos de 64: `.0`, `.64`, `.128` e `.192`. O endereço `10.40.10.32` está no meio do bloco `10.40.10.0/26` (que vai de `.0` a `.63`), logo é um endereço de host comum e não um início de sub-rede `/26`.",
      },
      {
        question:
          "Dois roteadores estão ligados diretamente usando `10.40.254.2/31` e `10.40.254.3/31`. Um colega diz que `.2` é endereço de rede e não pode ser usado. Ele tem razão?",
        answer:
          "Não. Em prefixos `/31` usados em enlaces ponto a ponto (RFC 3021), não existem endereços reservados de rede ou broadcast: o endereço par (`.2`) e o ímpar (`.3`) são ambos atribuídos às interfaces dos dois roteadores, dobrando a eficiência em relação ao antigo padrão `/30`.",
      },
      {
        question:
          "Por que `10.40.1.0/24` e `10.40.2.0/24` não podem ser sumarizados exatamente num único `/23`?",
        answer:
          "Porque blocos `/23` avançam de 2 em 2 no terceiro octeto começando em números pares: `10.40.0.0/23` cobre `.0` e `.1`, enquanto `10.40.2.0/23` cobre `.2` e `.3`. Para englobar `.1` e `.2` num único prefixo seria preciso subir para `10.40.0.0/22`, que também incluiria `.0` e `.3` (talvez alocados em outro lugar).",
      },
    ],
  }),

  defineTopic("rd-vlsm-e-plano-de-enderecos", {
    summary:
      "Como projetar um plano de endereçamento IPv4 usando VLSM (máscaras de tamanho variável), ordenação do maior bloco ao menor, alinhamento sem sobreposição, reserva de crescimento e blocos sumarizáveis por unidade.",
    why: "Dividir uma rede inteira em blocos iguais desperdica endereços em enlaces de dois roteadores e deixa salas lotadas sem espaço. Por outro lado, sair alocando sub-redes aleatórias conforme os pedidos chegam fragmenta o espaço em cacos impossíveis de sumarizar nas tabelas de rotas. Um plano VLSM bem desenhado acomoda crescimento futuro, mantém a tabela de rotas enxuta e evita retrabalho doloroso na operação.",
    subtopics: [
      {
        id: "rd-vlsm-e-plano-de-enderecos--o-que-e-vlsm",
        text: "VLSM (Variable Length Subnet Mask, máscara de sub-rede de tamanho variável) permite subdividir um mesmo bloco principal em sub-redes de tamanhos diferentes conforme a necessidade real: um `/23` para uma plateia Wi-Fi com centenas de celulares, um `/25` para uma sala técnica e vários `/31` para enlaces entre roteadores",
      },
      {
        id: "rd-vlsm-e-plano-de-enderecos--regra-maior-para-menor",
        text: "Para evitar buracos e sobreposições, o método seguro de alocação VLSM ordena as demandas da MAIOR sub-rede para a MENOR antes de escolher os endereços. Alocar primeiro blocos grandes (como `/23` e `/24`) garante alinhamento natural nos limites binários e deixa os blocos menores (`/27`, `/28`, `/31`) encaixando limpos logo em seguida",
      },
      {
        id: "rd-vlsm-e-plano-de-enderecos--alinhamento-e-sobreposicao",
        text: "Todo bloco `/n` precisa começar em um múltiplo exato do seu tamanho total de endereços. Tentar colocar um `/25` (128 endereços) começando em `.64` logo após um `/26` cria sobreposição ou exige pular `.64`–`.127` como espaço morto. Conferir início e broadcast de cada faixa impede dois setores de receberem o mesmo IP",
      },
      {
        id: "rd-vlsm-e-plano-de-enderecos--reservar-crescimento",
        text: "Dimensionar uma sub-rede para o número exato de máquinas de hoje obriga a reendereçar o setor inteiro no mês seguinte. Uma boa prática é projetar com margem de crescimento (por exemplo, escolher `/25` para 70 dispositivos em vez de espremer em `/26` ou deixar o bloco adjacente reservado para futura expansão em `/23`)",
      },
      {
        id: "rd-vlsm-e-plano-de-enderecos--faixas-dedicadas-infraestrutura",
        text: "Separar um bloco próprio para infraestrutura — como o topo do `/16` para loopbacks `/32` (`10.40.255.0/24`) e enlaces ponto a ponto `/31` (`10.40.254.0/24`) no Contratempo — mantém endereços de roteadores longe das redes de usuários e simplifica regras de firewall e monitoramento",
      },
      {
        id: "rd-vlsm-e-plano-de-enderecos--blocos-sumarizaveis-por-unidade",
        text: "Atribuir um bloco grande e contíguo por localidade física — `10.40.0.0/16` para `matriz`, `10.41.0.0/16` para `olaria` e `10.42.0.0/16` para `farol` — permite que cada unidade anuncie apenas uma rota resumida para o resto do conservatório, mesmo contendo dezenas de sub-redes internas",
      },
      {
        id: "rd-vlsm-e-plano-de-enderecos--padronizacao-semantica-de-octetos",
        text: "Dar significado consistente aos octetos torna a leitura instantânea durante um incidente: no Contratempo, o segundo octeto identifica a unidade (`40` Matriz, `41` Olaria, `42` Farol) e o terceiro octeto espelha a função (`10` sala, `20` visita, `30` gerencia, `40` midia). Olhar `10.42.10.11` já diz sem abrir planilha que se trata da rede `sala`/`piano` do `farol`",
      },
      {
        id: "rd-vlsm-e-plano-de-enderecos--matriz-de-enderecamento",
        text: "O entregável de um plano VLSM é uma matriz de endereçamento documentando unidade, nome da rede, finalidade, prefixo CIDR, faixa de hosts úteis, gateway padrão, endereços reservados e espaço livre. Em redes maiores esse inventário migra para ferramentas dedicadas como NetBox (estudado no Quadro 12) e ganha paralelo em IPv6 no Quadro 5",
      },
    ],
    tools: [
      "Planilha estruturada ou arquivo Markdown para montar a matriz de endereçamento",
      "Python (`ipaddress.IPv4Network.overlaps()` e `.subnets()`) para validar ausência de sobreposições",
      "Papel quadriculado ou árvore binária para visualizar blocos livres e ocupados",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 4632 — CIDR e Estratégias de Alocação Hierárquica",
        url: "https://www.rfc-editor.org/info/rfc4632",
        free: true,
        lang: "en",
        note: "Explica por que alocação hierárquica por localidade mantém a sumarização possível.",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Endereçamento e Sub-redes",
        url: "https://book.systemsapproach.org/internetworking/basic-ip.html",
        free: true,
        lang: "en",
        note: "Mostra o impacto do plano de endereçamento no tamanho das tabelas de roteamento.",
      },
      {
        kind: "livro-livre",
        title: "An Introduction to Computer Networks — Sub-redes e VLSM",
        url: "https://intronetworks.cs.luc.edu/",
        free: true,
        lang: "en",
        note: "Exemplos completos de subdivisão de blocos sem desperdício nem sobreposição.",
      },
    ],
    ai: {
      strategy:
        "Desenhe sua tabela VLSM inteira antes de consultar a IA e use o assistente como auditor rigoroso procurando sobreposições, desalinhamentos binários e falta de margem de crescimento. Sempre confira os limites com um script curto em Python.",
      prompt:
        "Audite o plano de endereçamento VLSM que eu projetei para uma filial fictícia e aponte qualquer defeito estrutural.\n\nBloco recebido: [ex.: 10.41.0.0/21]\nDemandas previstas (com números inventados): [liste setores e quantidade de dispositivos hoje e em 2 anos]\n\nMinha tabela proposta (Setor | Prefixo | Primeiro útil | Último útil | Broadcast):\n[cole sua tabela]\n\nFaça apenas estas verificações:\n1. Existe alguma sobreposição entre dois blocos? Mostre os IPs conflitantes se houver.\n2. Algum prefixo começou fora de fronteira binária válida?\n3. Algum setor ficou sem margem para o crescimento de 2 anos ou com desperdício excessivo?\n4. Qual faixa sobrou livre e contígua para futuras expansões, escrita em notação CIDR exata?",
    },
    challenge:
      "Você recebeu o bloco `10.41.0.0/22` (`10.41.0.0` a `10.41.3.255`) para endereçar uma nova ala da unidade `olaria` do Contratempo com as seguintes demandas inventadas: Wi-Fi de alunos e visitantes (400 dispositivos), salas de aula e administração (110 dispositivos), rede de áudio e gravação (50 dispositivos), gerência de switches e pontos de acesso (25 dispositivos), 3 enlaces ponto a ponto entre roteadores (`/31`) e 4 endereços de loopback (`/32`). Entregue a matriz VLSM ordenada sem nenhuma sobreposição, com rede, máscara, gateway (primeiro útil), último útil, broadcast e a lista exata dos prefixos livres restantes, validando o resultado com um script curto usando `ipaddress` em Python.",
    mastery: [
      "Aloca sub-redes VLSM ordenando da maior demanda para a menor sem criar sobreposições nem desalinhamento.",
      "Separa faixas dedicadas para enlaces `/31`, loopbacks `/32` e redes de usuários com margem de crescimento.",
      "Organiza blocos contíguos por unidade física para permitir sumarização limpa nas tabelas de rotas.",
      "Valida programaticamente ou no papel que nenhuma sub-rede do plano invade a vizinha.",
    ],
    selfCheck: [
      {
        question:
          "Qual o problema de começar alocando os enlaces `/31` no início de `10.41.0.0/22` (`10.41.0.0/31`) e só depois alocar a rede de 400 dispositivos (`/23`)?",
        answer:
          "Ao ocupar `10.41.0.0/31`, todo o primeiro bloco `/23` (`10.41.0.0` a `10.41.1.255`) deixa de estar inteiro e livre. Você fica obrigado a empurrar o `/23` para `10.41.2.0/23` e deixa `10.41.0.2` até `10.41.1.255` fragmentado em vários pedaços menores. Começar dos maiores blocos para os menores elimina esse desperdício.",
      },
      {
        question:
          "Uma sala tem 62 computadores hoje e previsão de chegar a 70 no ano que vem. Um `/26` atende com segurança?",
        answer:
          "Não. Um `/26` oferece 62 endereços úteis (`64 - 2`), e um deles já será consumido pelo gateway padrão, deixando 61 para computadores — nem a demanda atual cabe, quanto mais o crescimento para 70. O tamanho adequado é um `/25` (126 endereços úteis).",
      },
      {
        question:
          "Por que vale a pena manter `10.40.0.0/16` inteiro na `matriz` e `10.42.0.0/16` inteiro no `farol` mesmo que cada unidade use inicialmente menos de duas mil máquinas?",
        answer:
          "Em endereçamento privado RFC 1918 (`10.0.0.0/8`), há 256 blocos `/16` disponíveis. Dar um `/16` por unidade garante que o roteador da `matriz` anuncie apenas `10.40.0.0/16` para o resto da rede e permite padronizar o terceiro octeto por tipo de VLAN, simplificando operação, listas de controle de acesso (ACLs, Quadro 9) e diagnóstico humano.",
      },
    ],
  }),

  defineTopic("rd-arp-e-vizinhanca", {
    summary:
      "Como o protocolo ARP traduz um endereço IPv4 conhecido no endereço MAC do vizinho na rede local, os estados da tabela de vizinhos no Linux, ARP para destinos remotos, Gratuitous ARP e Proxy ARP.",
    why: "Ter o endereço IP de destino não basta para montar um quadro Ethernet: a placa de rede precisa dos 48 bits do MAC de destino antes de colocar qualquer bit no cabo. Quando o ARP falha — por VLAN errada, gateway fora do ar ou entrada expirada — o pacote nem sai da interface local. Entender o ciclo Request/Reply e ler `ip neigh` economiza muito tempo ao investigar hosts que não conversam na mesma sub-rede.",
    subtopics: [
      {
        id: "rd-arp-e-vizinhanca--problema-que-arp-resolve",
        text: "A camada de rede conhece o IPv4 de destino, mas o quadro Ethernet exige um MAC de 48 bits. O ARP (Address Resolution Protocol, RFC 826) faz a ponte entre L3 e L2 dentro do mesmo domínio de broadcast IPv4, perguntando quem possui determinado IP e guardando a resposta em cache na memória",
      },
      {
        id: "rd-arp-e-vizinhanca--request-broadcast-e-reply-unicast",
        text: "Quando `sala` (`10.40.10.11`) precisa descobrir o MAC de `10.40.10.1`, ela envia um quadro ARP Request (EtherType `0x0806`) em broadcast (`ff:ff:ff:ff:ff:ff`) perguntando quem tem `10.40.10.1`. Todos na rede local recebem o pedido, mas apenas o dono do IP responde diretamente com um ARP Reply unicast informando seu MAC",
      },
      {
        id: "rd-arp-e-vizinhanca--arp-local-versus-destino-remoto",
        text: "O ARP nunca atravessa roteadores porque broadcast L2 morre na borda da rede local. Quando `sala` (`10.40.10.11/24`) envia um pacote para `piano` (`10.42.10.11`), o teste de máscara mostra que o destino é remoto; por isso `sala` faz ARP pelo IP do seu GATEWAY padrão (`10.40.10.1`), e jamais pelo IP `10.42.10.11`",
      },
      {
        id: "rd-arp-e-vizinhanca--estados-tabela-linux",
        text: "No Linux, `ip neigh show` (comando de Linux; no Windows PowerShell/CMD usa-se `arp -a` ou `Get-NetNeighbor`) exibe o cache ARP com estados da máquina de vizinhos do kernel: `REACHABLE` (confirmado recentemente), `STALE` (ainda válido mas sem confirmação recente; dispara sonda unicast se voltar a ser usado), `DELAY`/`PROBE` (verificando) e `INCOMPLETE` ou `FAILED` (ninguém respondeu ao ARP)",
      },
      {
        id: "rd-arp-e-vizinhanca--expiracao-e-limpeza-cache",
        text: "Entradas ARP não duram para sempre para evitar que trocas de placa de rede ou equipamentos movidos deixem mapeamentos obsoletos. No Linux, a validade de `REACHABLE` é curta (dezenas de segundos, renovada por tráfego) e entradas `STALE` podem ser revalidadas ou removidas; forçar limpeza em laboratório usa `ip neigh flush dev <interface>`",
      },
      {
        id: "rd-arp-e-vizinhanca--gratuitous-arp",
        text: "Gratuitous ARP (GARP) é um pacote ARP enviado espontaneamente por um equipamento anunciando o próprio IP e MAC sem ninguém ter perguntado. Ele cumpre dois papéis essenciais: detectar conflito de IP duplicado ao subir uma interface e avisar comutadores e vizinhos imediatamente quando um roteador reserva assume o IP do gateway (base para alta disponibilidade no Quadro 6)",
      },
      {
        id: "rd-arp-e-vizinhanca--proxy-arp",
        text: "No Proxy ARP, um roteador responde a um pedido ARP em nome de outro endereço IP situado atrás dele, entregando o próprio MAC para atrair o tráfego. Embora historicamente útil para hosts sem gateway configurado, o Proxy ARP aumenta tabelas ARP e mascara erros de máscara configurada errada, sendo hoje geralmente desabilitado salvo em casos bem específicos",
      },
      {
        id: "rd-arp-e-vizinhanca--fronteira-e-confianca-cega",
        text: "Como o ARP original não possui autenticação, qualquer equipamento na mesma rede local pode responder por um IP que não é seu. A proteção contra esse abuso na camada 2 (Dynamic ARP Inspection) entra no Quadro 9, enquanto os ataques ofensivos ficam na área de Cibersegurança",
      },
    ],
    tools: [
      "`ip neigh show` e `ip neigh flush` no Linux (ou `arp -a` / `Get-NetNeighbor` no Windows)",
      "`arping` no Linux para enviar sondas ARP controladas e detectar IPs duplicados",
      "Laboratório Containerlab com dois nós para observar a tabela ARP populando após o primeiro `ping`",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 826 — An Ethernet Address Resolution Protocol (ARP)",
        url: "https://www.rfc-editor.org/rfc/rfc826",
        free: true,
        lang: "en",
        note: "Especificação original do protocolo ARP e do algoritmo de atualização do cache.",
      },
      {
        kind: "datasheet-manual",
        title: "Manual Linux ip-neighbour(8) — Tabela ARP/NDP e estados de vizinhança",
        url: "https://man7.org/linux/man-pages/man8/ip-neighbour.8.html",
        free: true,
        lang: "en",
        note: "Documenta os estados `REACHABLE`, `STALE`, `INCOMPLETE`, `FAILED` e subcomandos de manipulação.",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — ARP e Tradução de Endereços",
        url: "https://book.systemsapproach.org/internetworking/basic-ip.html",
        free: true,
        lang: "en",
        note: "Explica a integração entre IPv4, tabela ARP e entrega de quadros na LAN.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para simular cenários de falha de ARP em que o sintoma é `Destination Host Unreachable` vindo do próprio IP da origem, e pratique deduzir qual estado aparecerá em `ip neigh` antes de conferir.",
      prompt:
        "Quero testar meu domínio de ARP com uma simulação de diagnóstico passo a passo.\n\nCenário (números inventados):\n- Host `sala`: `10.40.10.11/24`, gateway `10.40.10.1`.\n- Host `servidor`: `10.40.10.50/24` na mesma rede.\n- Host `piano`: `10.42.10.11/24` em outra unidade.\n\nProponha 3 situações de defeito distintas (por exemplo: gateway desligado, IP duplicado na VLAN ou máscara errada) sem me dizer a causa, mostrando apenas a saída fictícia de `ip neigh` e `ping` no host `sala`.\nEspere eu diagnosticar cada caso indicando:\n1. Qual IP `sala` tentou resolver por ARP.\n2. Por que o estado em `ip neigh` ficou `INCOMPLETE`/`FAILED` ou mostrou um MAC inesperado.\n3. Qual passo de verificação eu faria em seguida.\nDepois avalie minhas respostas apontando qualquer confusão entre ARP local e roteamento.",
    },
    challenge:
      "No seu ambiente Linux ou no laboratório Containerlab do Contratempo (com dois nós no mesmo enlace, por exemplo `10.40.10.11/24` e `10.40.10.1/24`), limpe o cache de vizinhos (`sudo ip neigh flush dev <interface>`), rode `ip neigh show` para provar que está vazio e em seguida dispare um único `ping -c 1` para o vizinho e outro para um IP inexistente na mesma sub-rede (ex.: `10.40.10.99`). Registre a saída de `ip neigh show` após cada teste e explique em até meia página: por que o IP existente mudou para `REACHABLE`, por que o inexistente ficou `FAILED`/`INCOMPLETE`, e qual IP seria procurado por ARP se o `ping` mirasse `10.42.10.11`.",
    mastery: [
      "Descreve a troca ARP Request em broadcast e ARP Reply em unicast com seus endereços L2 e L3.",
      "Distingue quando o host faz ARP pelo destino final e quando faz ARP pelo gateway padrão.",
      "Interpreta os estados `REACHABLE`, `STALE`, `INCOMPLETE` e `FAILED` na saída de `ip neigh`.",
      "Explica as funções práticas do Gratuitous ARP e os riscos operacionais do Proxy ARP.",
    ],
    selfCheck: [
      {
        question:
          "Você dá `ping 10.40.10.99` a partir de `10.40.10.11/24` e recebe `From 10.40.10.11 icmp_seq=1 Destination Host Unreachable`. Por que a mensagem de erro veio do SEU PRÓPRIO IP?",
        answer:
          "Porque `10.40.10.99` está na mesma sub-rede `/24`, logo a origem tentou resolver o MAC diretamente por ARP. Como ninguém respondeu aos pedidos ARP Request após as tentativas do kernel, a própria máquina `10.40.10.11` desistiu de enviar o pacote IP e informou à aplicação que o destino local está inalcançável.",
      },
      {
        question:
          "Se o roteador `matriz` for substituído fisicamente por um aparelho reserva com o mesmo IP `10.40.10.1` e MAC diferente, como as estações da sala descobrem o novo MAC sem esperar o cache expirar?",
        answer:
          "O roteador reserva envia um Gratuitous ARP anunciando que o IP `10.40.10.1` agora pertence ao novo endereço MAC. Os switches atualizam sua tabela de portas e as estações atualizam imediatamente a entrada em cache, reduzindo a queda de segundos ou minutos para frações de segundo.",
      },
      {
        question:
          "Na tabela ARP do computador `sala` (`10.40.10.11/24`), você encontra o IP `10.42.10.11` (que fica em outra unidade) associado ao MAC do roteador `matriz`. O que provavelmente está acontecendo?",
        answer:
          "É um indício clássico de máscara configurada larga demais em `sala` (por exemplo `/8` em vez de `/24`, fazendo o host achar que `10.42.10.11` é local) somada a Proxy ARP habilitado na interface do roteador `matriz`, que respondeu ao ARP local com seu próprio MAC para encobrir o erro.",
      },
    ],
  }),

  defineTopic("rd-icmp-ping-e-traceroute", {
    summary:
      "Mensagens ICMP por tipo e código, leitura honesta de `ping` (RTT, jitter e perda), mensagens de erro (Destination Unreachable e Time Exceeded), como `traceroute` e `mtr` mapeiam saltos e por que `* * *` nem sempre é falha.",
    why: "ICMP é a voz de diagnóstico da camada IP: é por meio dele que roteadores avisam quando uma rede não tem rota, quando um pacote caiu em loop ou quando um firewall bloqueou passagem. Ao mesmo tempo, interpretar `ping` e `traceroute` ao pé da letra engana facilmente — roteadores costumam limitar respostas ICMP na CPU sem prejudicar o tráfego que passa por eles. Ler esses sinais corretamente evita alarmes falsos e aponta falhas reais.",
    subtopics: [
      {
        id: "rd-icmp-ping-e-traceroute--estrutura-icmp-tipo-codigo",
        text: "O ICMP (Internet Control Message Protocol, RFC 792) viaja encapsulado dentro de pacotes IPv4 (campo Protocolo = `1`). Seu cabeçalho começa com 1 byte de Tipo (categoria da mensagem), 1 byte de Código (detalhe específico) e 2 bytes de Checksum, carregando ainda o cabeçalho IP original nas mensagens de erro para o emissor saber qual pacote falhou",
      },
      {
        id: "rd-icmp-ping-e-traceroute--echo-request-reply-e-ping",
        text: "O comando `ping` envia mensagens ICMP Tipo 8 (Echo Request) e mede o retorno de Tipo 0 (Echo Reply), reportando o tempo de ida e volta (RTT em milissegundos), a variação desse atraso entre pacotes (jitter), o TTL do pacote de volta e a taxa de perda. Aviso de sistema: no Linux `ping -c 5 <ip>` envia 5 pacotes e para; no Windows PowerShell/CMD a opção equivalente é `ping -n 5 <ip>`",
      },
      {
        id: "rd-icmp-ping-e-traceroute--destination-unreachable",
        text: "Mensagens Tipo 3 (Destination Unreachable) trazem códigos decisivos para o diagnóstico: Código 0 (Network Unreachable — falta rota para a rede), Código 1 (Host Unreachable — destino não encontrado no último salto), Código 3 (Port Unreachable — nenhum processo UDP escutando naquela porta), Código 4 (Fragmentation Needed — pacote maior que o MTU com bit DF ligado) e Código 13 (Administratively Prohibited — filtro/firewall)",
      },
      {
        id: "rd-icmp-ping-e-traceroute--time-exceeded-e-mecanismo-traceroute",
        text: "Quando um roteador decrementa o TTL de um pacote e o valor chega a zero, ele descarta o pacote e devolve ICMP Tipo 11 Código 0 (Time Exceeded) para a origem. O `traceroute` explora exatamente isso: dispara sondas com `TTL=1`, depois `TTL=2`, `TTL=3` e assim por diante, revelando o IP de cada roteador no caminho até alcançar o destino",
      },
      {
        id: "rd-icmp-ping-e-traceroute--variantes-udp-icmp-tcp-traceroute",
        text: "Por padrão no Linux, `traceroute` envia pacotes UDP em portas altas (esperando Port Unreachable do destino final); no Windows, `tracert` usa ICMP Echo Request. Como firewalls frequentemente bloqueiam UDP alto ou ICMP, usar `traceroute -T -p 443 <destino>` no Linux testa o caminho com pacotes TCP na porta HTTPS real do serviço",
      },
      {
        id: "rd-icmp-ping-e-traceroute--mtr-combinando-ping-e-traceroute",
        text: "O `mtr` (My Traceroute, comum em Linux e macOS) combina `traceroute` e `ping` contínuo em uma única tela, mostrando para cada salto a porcentagem de perda e os tempos mínimo, médio, máximo e desvio padrão (`StDev`) ao longo de dezenas de sondas, muito mais confiável do que um único disparo isolado",
      },
      {
        id: "rd-icmp-ping-e-traceroute--por-que-asteriscos-nem-sempre-sao-falha",
        text: "Ver `* * *` ou alta perda em um salto intermediário enquanto os saltos seguintes e o destino final respondem com perda zero e latência baixa NÃO indica problema no encaminhamento. Roteadores encaminham pacotes em hardware dedicado (plano de dados), mas gerar respostas ICMP consome a CPU (plano de controle), que costuma limitar taxa de respostas ICMP para se proteger",
      },
      {
        id: "rd-icmp-ping-e-traceroute--limites-do-ping-e-assimetria",
        text: "Um `ping` mede o tempo somado de ida e volta, e não garante que o serviço web ou de áudio esteja funcionando na porta certa. Além disso, um salto de latência entre o salto 4 e o salto 5 pode refletir tanto atraso na ida quanto um caminho de volta mais longo a partir do salto 5 (ICMPv6 será tratado à parte no Quadro 5)",
      },
    ],
    tools: [
      "`ping` (Linux `-c`, Windows `-n`) para medir RTT, TTL e perda",
      "`traceroute` no Linux (`-n` sem resolver DNS, `-I` ICMP, `-T -p 443` TCP) ou `tracert -d` no Windows",
      "`mtr -n -r -c 30` no Linux para relatório estatístico contínuo de todos os saltos",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 792 — Internet Control Message Protocol (ICMP)",
        url: "https://www.rfc-editor.org/info/rfc792",
        free: true,
        lang: "en",
        note: "Define tipos e códigos fundamentais de ICMPv4 (Echo, Unreachable, Time Exceeded).",
      },
      {
        kind: "datasheet-manual",
        title: "Manual Linux ping(8) — Opções de contagem, intervalo, TTL e tamanho",
        url: "https://man7.org/linux/man-pages/man8/ping.8.html",
        free: true,
        lang: "en",
        note: "Referência oficial das flags de `ping` no Linux (iputils).",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — IP e Mensagens de Erro ICMP",
        url: "https://book.systemsapproach.org/internetworking/basic-ip.html",
        free: true,
        lang: "en",
        note: "Situa o papel do ICMP no controle e diagnóstico da camada de rede.",
      },
    ],
    ai: {
      strategy:
        "Cole relatórios fictícios ou anonimizados de `mtr` e force-se a escrever a hipótese primeiro — distinguindo limitação de CPU num salto intermediário de perda real propagada até o destino — antes de pedir à IA que critique sua conclusão.",
      prompt:
        "Analisei uma saída de `mtr` e quero saber se minha conclusão faz sentido ou se caí na armadilha do plano de controle.\n\nSaída do `mtr` (números e IPs RFC 5737 inventados):\n```\n[cole aqui 5 a 8 linhas de mtr com colunas Loss%, Last, Avg, Best, Wrst]\n```\n\nMinha hipótese: [escreva em 3 frases onde você acha que está o problema ou se o caminho está saudável]\n\nCritique minha hipótese respondendo:\n1. A perda ou o salto de latência persiste do salto suspeito até o destino final, ou desaparece nos saltos seguintes?\n2. Qual código ICMP estaria envolvido se o destino parasse no meio do caminho com `!N`, `!H` ou `!X`?\n3. Que teste adicional com `traceroute` (TCP/ICMP) ou `ping` confirmaria ou derrubaria minha hipótese?",
    },
    challenge:
      "Examine este relatório inventado de `mtr` saindo da `matriz` (`10.40.10.11`) até um servidor de testes (`203.0.113.50`): Salto 1 `10.40.10.1` (0% perda, 0,6 ms), Salto 2 `198.51.100.0` (40% perda, 12 ms), Salto 3 `198.51.100.14` (0% perda, 4 ms), Salto 4 `* * *` (100% perda), Salto 5 `203.0.113.50` (0% perda, 18 ms). Escreva um diagnóstico técnico explicando: (a) se existe perda real de tráfego no Salto 2 ou no Salto 4 e por quê; (b) como o `mtr` descobriu o IP de cada salto usando o campo TTL; (c) qual diferença haveria na tabela se o congestionamento estivesse de verdade no enlace entre o Salto 2 e o Salto 3. Complemente executando um `traceroute -n` (ou `tracert -d`) real até `1.1.1.1` ou `9.9.9.9` e interpretando o primeiro salto da sua rede.",
    mastery: [
      "Identifica os tipos e códigos ICMP principais (Echo, Network/Host/Port Unreachable, Time Exceeded).",
      "Explica exatamente como o `traceroute` usa incrementos de TTL e respostas Time Exceeded para mapear saltos.",
      "Diferencia perda real propagada até o destino de limitação ICMP no plano de controle (`* * *` intermediário).",
      "Escolhe entre sondas UDP, ICMP e TCP no `traceroute` quando firewalls filtram o modo padrão.",
    ],
    selfCheck: [
      {
        question:
          "Num relatório `mtr` de 100 sondas, o salto 3 marca perda de 65%, mas os saltos 4, 5 e o destino final marcam perda de 0%. Você abre chamado na operadora por perda de pacotes no salto 3?",
        answer:
          "Não. Se o salto 3 estivesse descartando 65% dos pacotes que passam por ele, os saltos 4, 5 e o destino final herdariam pelo menos essa mesma perda. Quando a perda some nos saltos seguintes, o roteador do salto 3 está encaminhando dados normalmente e apenas aplicando limite de taxa (rate-limiting) nas respostas ICMP geradas pela própria CPU.",
      },
      {
        question:
          "Por que `traceroute` mostra até três tempos por linha (por exemplo `2.1 ms  2.3 ms  2.2 ms`) e às vezes dois IPs diferentes na mesma linha?",
        answer:
          "Por padrão, o `traceroute` envia três sondas para cada valor de TTL. Quando existem múltiplos caminhos de custo igual (balanceamento ECMP, Equal-Cost Multi-Path — detalhado no Quadro 6) entre roteadores, sondas diferentes podem seguir por vizinhos diferentes no mesmo número de saltos, fazendo dois ou mais IPs aparecerem na mesma linha.",
      },
      {
        question:
          "O que significa receber ICMP Tipo 3 Código 3 (Port Unreachable) ao usar `traceroute` padrão no Linux?",
        answer:
          "Significa que o pacote chegou ao destino final com TTL maior que zero, mas não havia serviço escutando na porta UDP alta usada como sonda pelo `traceroute`. Essa resposta é justamente o sinal normal de que o destino foi alcançado e o rastreamento pode encerrar.",
      },
    ],
  }),

  defineTopic("rd-decisao-de-encaminhamento", {
    summary:
      "Anatomia da tabela de encaminhamento (FIB), regra do prefixo mais longo (LPM), rotas conectadas, via próximo salto e rota padrão `0.0.0.0/0`, roteamento assimétrico e simulação manual salto a salto.",
    why: "Tudo o que você aprendeu no Quadro 1 converge aqui: Ethernet, cabeçalho IPv4, CIDR, ARP e ICMP existem para sustentar a decisão que cada roteador repete milhões de vezes por segundo. Saber olhar uma tabela de rotas e prever exatamente por qual interface o pacote vai sair — sem chutar — é a habilidade que separa quem apenas decora comandos de quem realmente enxerga o fluxo da rede.",
    subtopics: [
      {
        id: "rd-decisao-de-encaminhamento--estrutura-da-fib",
        text: "A tabela de encaminhamento usada no plano de dados chama-se FIB (Forwarding Information Base). Cada entrada associa um prefixo de destino (rede + máscara) a uma ação: entrega direta em uma interface conectada ou envio para um próximo salto (`next-hop`, IP de um roteador vizinho alcançável localmente), acompanhados de métrica e origem da rota",
      },
      {
        id: "rd-decisao-de-encaminhamento--longest-prefix-match",
        text: "Quando mais de uma rota da tabela casa com o IP de destino, o roteador aplica sempre a regra do LPM (Longest Prefix Match, casamento pelo prefixo mais longo): vence a rota com a máscara MAIS específica (maior `/n`), independentemente da métrica ou da ordem em que as linhas aparecem. Para `10.40.10.11`, uma rota `10.40.10.0/24` sempre vence `10.40.0.0/16` e `0.0.0.0/0`",
      },
      {
        id: "rd-decisao-de-encaminhamento--conectada-next-hop-e-padrao",
        text: "Três tipos básicos povoam uma tabela simples: rotas conectadas (criadas automaticamente ao colocar um IP numa interface `UP`), rotas via `next-hop` (alcançáveis passando por outro roteador vizinho) e a rota padrão `0.0.0.0/0` (prefixo de comprimento zero, que casa com qualquer IPv4 quando nenhuma rota mais específica existir)",
      },
      {
        id: "rd-decisao-de-encaminhamento--desempate-e-descarte",
        text: "Se duas rotas tiverem o MESMO prefixo exato (mesma rede e mesmo `/n`), escolhe-se primeiro a fonte mais confiável (distância administrativa, detalhada no Quadro 6) e depois a menor métrica. Se nenhuma rota casar — nem sequer `0.0.0.0/0` — o roteador descarta o pacote e costuma devolver ICMP Network Unreachable para a origem",
      },
      {
        id: "rd-decisao-de-encaminhamento--leitura-de-ip-route",
        text: "No Linux, `ip route show` (não funciona no PowerShell; lá usa-se `Get-NetRoute` ou `route print`) exibe a FIB ativa, e `ip route get <ip>` pergunta diretamente ao kernel qual rota, interface de saída e IP de origem ele escolheria para aquele destino específico — o jeito mais rápido de tirar dúvida sem ler dezenas de linhas",
      },
      {
        id: "rd-decisao-de-encaminhamento--simulacao-salto-a-salto",
        text: "Num encaminhamento salto a salto da `matriz` (`sala`, `10.40.10.11`) ao `farol` (`piano`, `10.42.10.11`) passando pelo enlace `10.40.254.2/31`: `sala` consulta sua tabela, envia ao MAC de `10.40.10.1`; `matriz` decrementa TTL, recalcula checksum, casa `10.42.0.0/16 via 10.40.254.3`, reescreve os MACs para o enlace `matriz`–`farol`; `farol` decrementa TTL, casa `10.42.10.0/24` conectada, resolve o MAC de `piano` por ARP e entrega o quadro",
      },
      {
        id: "rd-decisao-de-encaminhamento--roteamento-assimetrico",
        text: "A tabela de cada roteador decide apenas a ida a partir do IP de destino. Se `matriz` envia pacotes para `farol` pelo enlace direto (`10.40.254.3`), mas `farol` tem rota de volta para `10.40.0.0/16` passando por `olaria`, o tráfego circula em sentido assimétrico. A rede até pode funcionar em roteamento puro, mas firewalls com estado no meio derrubam conexões quando só veem metade do diálogo",
      },
      {
        id: "rd-decisao-de-encaminhamento--loop-de-roteamento-e-ttl",
        text: "Se `matriz` apontar `10.42.0.0/16` para `olaria` e `olaria` apontar o mesmo prefixo de volta para `matriz`, cria-se um loop de camada 3. O pacote pingue-pongueia entre os dois roteadores até o TTL chegar a zero, quando é descartado com ICMP Time Exceeded — exatamente o padrão repetido de dois IPs alternados que aparece no `traceroute` (protocolos dinâmicos que evitam isso entram no Quadro 6)",
      },
    ],
    tools: [
      "`ip route show` e `ip route get <ip>` no Linux (ou `Get-NetRoute` no Windows PowerShell)",
      "Laboratório Containerlab com `matriz`, `olaria` e `farol` configurados com rotas estáticas simples",
      "Quadro manual de rastreio salto a salto (MAC origem, MAC destino, IP origem, IP destino, TTL)",
    ],
    resources: [
      {
        kind: "datasheet-manual",
        title: "Manual Linux ip-route(8) — Tabela de encaminhamento e `ip route get`",
        url: "https://man7.org/linux/man-pages/man8/ip-route.8.html",
        free: true,
        lang: "en",
        note: "Documenta leitura, consulta direta e tipos de rota no kernel Linux.",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Encaminhamento IP e Longest Prefix Match",
        url: "https://book.systemsapproach.org/internetworking/basic-ip.html",
        free: true,
        lang: "en",
        note: "Explica a construção da tabela de encaminhamento e a lógica de casamento por prefixo mais longo.",
      },
      {
        kind: "especificacao",
        title: "RFC 1812 — Requirements for IP Version 4 Routers",
        url: "https://www.rfc-editor.org/info/rfc1812",
        free: true,
        lang: "en",
        note: "Referência clássica sobre regras de encaminhamento, TTL, LPM e tratamento de erros em roteadores IPv4.",
      },
    ],
    ai: {
      strategy:
        "Monte uma tabela FIB com 6 a 8 prefixos sobrepostos (incluindo `/32`, `/24`, `/16` e `0.0.0.0/0`), faça o casamento manual para cinco destinos diferentes e use a IA só para conferir se você aplicou corretamente LPM em cada caso e se o caminho de volta também fecha.",
      prompt:
        "Vou praticar Longest Prefix Match (LPM) e rastreamento salto a salto. Abaixo está a tabela de rotas de um roteador fictício e minhas escolhas para 5 pacotes.\n\nTabela FIB do roteador `matriz`:\n- `0.0.0.0/0` via `198.51.100.0` dev `eth0`\n- `10.40.0.0/16` via `10.40.254.1` dev `eth1`\n- `10.40.10.0/24` conectada dev `eth2`\n- `10.42.0.0/16` via `10.40.254.3` dev `eth3`\n- `10.42.10.11/32` via `10.40.254.1` dev `eth1`\n\nMinhas decisões para cada destino (prefixo escolhido + interface de saída):\n1. `10.40.10.55`: [sua resposta]\n2. `10.40.20.5`: [sua resposta]\n3. `10.42.10.11`: [sua resposta]\n4. `10.42.10.12`: [sua resposta]\n5. `203.0.113.10`: [sua resposta]\n\nConfira cada item dizendo todos os prefixos que casam com aquele IP e provando em bits por que apenas um vence. Por fim, aponte um risco de roteamento assimétrico que pode existir no item 3.",
    },
    challenge:
      "Trace a viagem completa de um pacote saindo de `sala` (`10.40.10.11`, MAC `02:40:10:00:00:11`, TTL inicial 64) até `piano` (`10.42.10.11`, MAC `02:42:10:00:00:11`), atravessando o roteador `matriz` (interfaces `eth0` `10.40.10.1` MAC `02:40:00:00:00:01` e `eth1` `10.40.254.2/31` MAC `02:40:00:00:00:02`) e o roteador `farol` (interfaces `eth1` `10.40.254.3/31` MAC `02:42:00:00:00:02` e `eth0` `10.42.10.1` MAC `02:42:00:00:00:01`). Monte uma tabela com os três enlaces (Enlace 1 `sala`–`matriz`, Enlace 2 `matriz`–`farol`, Enlace 3 `farol`–`piano`) mostrando em cada trecho: MAC origem, MAC destino, IP origem, IP destino, TTL e qual rota da FIB foi casada. Depois adicione a rota mais específica `10.42.10.0/24 via 10.40.254.1` (via `olaria`) na `matriz` e explique como o LPM altera o caminho mesmo existindo `10.42.0.0/16 via 10.40.254.3` com métrica menor.",
    mastery: [
      "Aplica Longest Prefix Match (LPM) sem hesitar diante de prefixos sobrepostos e métricas diferentes.",
      "Preenche corretamente MAC origem, MAC destino, IP origem, IP destino e TTL em cada salto de um trajeto multi-roteador.",
      "Usa `ip route` e `ip route get` no Linux para confirmar qual rota e interface o kernel seleciona.",
      "Identifica falhas de rota de retorno, roteamento assimétrico e loops de camada 3 analisando as tabelas dos dois lados.",
    ],
    selfCheck: [
      {
        question:
          "Uma tabela tem `10.42.0.0/16` via `eth1` com métrica 10 e `10.42.10.0/24` via `eth2` com métrica 500. Por onde sai um pacote destinado a `10.42.10.11`?",
        answer:
          "Sai por `eth2`. A regra de Longest Prefix Match (LPM) sempre tem prioridade sobre a métrica: `/24` casa 24 bits do destino enquanto `/16` casa apenas 16 bits. A métrica só entra como critério de desempate quando duas rotas apontam exatamente para o mesmo prefixo e mesma máscara.",
      },
      {
        question:
          "O computador `sala` alcança o roteador `farol`, mas o `ping` até `piano` (`10.42.10.11`) não volta. A tabela de `matriz` tem rota para `10.42.10.0/24`. O que você checa imediatamente do outro lado?",
        answer:
          "A rota de retorno em `farol` e o gateway padrão em `piano`. O pacote pode estar chegando perfeitamente a `piano`, mas se `piano` não tiver gateway apontando para `10.42.10.1`, ou se `farol` não tiver rota de volta para `10.40.10.0/24`, o Echo Reply nunca consegue retornar e o `ping` aparece como perda total.",
      },
      {
        question:
          "Por que um roteador precisa conhecer apenas o próximo salto (`next-hop`) e não o mapa inteiro dos 15 roteadores até o destino final?",
        answer:
          "Porque o encaminhamento IP é salto a salto (hop-by-hop): cada roteador garante apenas entregar o pacote ao vizinho mais próximo do destino segundo sua própria FIB. Esse desenho descentralizado permite que a internet escale para bilhões de dispositivos sem que cada roteador precise guardar trajetos completos de ponta a ponta.",
      },
    ],
  }),
];
