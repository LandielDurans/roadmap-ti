import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "rd-ipv4-cabecalho-e-enderecos",
  opening:
    "Durante um ensaio no Contratempo, uma estação nova da `matriz` aparece com o IP `169.254.42.9` e não alcança o servidor de partituras. No mesmo dia, um técnico sugere usar `172.32.10.0/24` para a sala de gravação achando que toda a faixa `172` é privada. Como ler os 20 bytes do cabeçalho IPv4 e distinguir imediatamente endereços privados, públicos, link-local, CGNAT e de documentação?",
  goal: "No fim você decodifica os 20 bytes do cabeçalho IPv4 em hexadecimal, explica por que o roteador altera TTL e checksum a cada salto e escreve um classificador completo de faixas IPv4 em Python.",
  chapters: [
    {
      id: "campos-do-cabecalho-ipv4",
      title: "Os 20 bytes do cabeçalho IPv4 (RFC 791)",
      covers: ["rd-ipv4-cabecalho-e-enderecos--campos-cabecalho-20-bytes"],
      blocks: [
        {
          k: "texto",
          text: "Enquanto o quadro Ethernet só sobrevive no enlace local, o cabeçalho IPv4 (Internet Protocol version 4, definido na RFC 791) acompanha o pacote desde a estação de origem até o destino final. Sem opções extras, esse cabeçalho ocupa exatamente 20 bytes fixos, organizados em cinco linhas de 32 bits (4 bytes cada). Saber localizar cada campo nesse bloco explica como roteadores encaminham, fragmentam e descartam pacotes.",
        },
        {
          k: "tabela",
          caption: "Mapa de bytes do cabeçalho IPv4 padrão de 20 bytes (RFC 791)",
          head: ["Deslocamento", "Campo", "Tamanho", "Função principal"],
          rows: [
            ["Byte 0 (alta)", "Versão", "4 bits", "Sempre `4` no IPv4"],
            [
              "Byte 0 (baixa)",
              "IHL",
              "4 bits",
              "Tamanho do cabeçalho em palavras de 32 bits (`5` = 20 B)",
            ],
            [
              "Byte 1",
              "DSCP / ECN",
              "6 + 2 bits",
              "Priorização de tráfego (QoS) e aviso de congestionamento",
            ],
            [
              "Bytes 2..3",
              "Comprimento Total",
              "16 bits",
              "Tamanho total do pacote IP (cabeçalho + dados, até 65.535 B)",
            ],
            [
              "Bytes 4..7",
              "ID, Flags e Offset",
              "32 bits",
              "Controle de fragmentação quando o pacote excede o MTU",
            ],
            ["Byte 8", "TTL", "8 bits", "Limite de saltos restantes antes do descarte"],
            ["Byte 9", "Protocolo", "8 bits", "Protocolo interno (`1` ICMP, `6` TCP, `17` UDP)"],
            [
              "Bytes 10..11",
              "Header Checksum",
              "16 bits",
              "Soma de verificação apenas do cabeçalho IPv4",
            ],
            [
              "Bytes 12..15",
              "IP de Origem",
              "32 bits",
              "Quatro octetos do endereço IPv4 de origem",
            ],
            [
              "Bytes 16..19",
              "IP de Destino",
              "32 bits",
              "Quatro octetos do endereço IPv4 de destino",
            ],
          ],
        },
        {
          k: "texto",
          text: "Nos bytes 4 a 7 ficam os campos de Identificação, Flags e Deslocamento de Fragmentação, usados quando um pacote IPv4 é maior que o limite físico de um enlace e precisa ser fatiado em pedaços menores (tema aprofundado no Quadro 3). Os bytes 12 a 15 armazenam o IP de origem em quatro octetos puros e os bytes 16 a 19 armazenam o IP de destino. O primeiro byte (`0x45` nos pacotes comuns) junta dois campos de 4 bits: o nibble alto (`4`) indica a versão IPv4 e o nibble baixo (`5`) é o IHL (Internet Header Length, comprimento do cabeçalho). Como o IHL conta em palavras de 32 bits (4 bytes), multiplicar `5 * 4` resulta em 20 bytes. Se o cabeçalho trouxer opções extras, o IHL pode chegar até `15` (60 bytes), e qualquer valor menor que `5` é inválido. Já o byte 1 carrega DSCP (Differentiated Services Code Point, para priorização de áudio e vídeo no Quadro 11) e ECN (Explicit Congestion Notification, aviso de congestionamento estudado no Quadro 3).",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ip-tamanho-ihl",
            kind: "numero",
            level: "aquecimento",
            title: "Calculando o tamanho do cabeçalho a partir do IHL",
            prompt:
              "Um pacote IPv4 capturado na `matriz` tem o primeiro byte igual a `0x46` (Versão = 4, IHL = 6). Quantos bytes ocupa esse cabeçalho IPv4?",
            answer: 24,
            tolerance: 0,
            unit: "bytes",
            hints: [
              "Cada unidade do campo IHL representa uma palavra de 32 bits, ou seja, 4 bytes.",
              "Multiplique o valor do IHL (`6`) por `4`.",
            ],
            explain:
              "Como o IHL mede o cabeçalho em blocos de 4 bytes, `IHL = 6` significa `6 * 4 = 24` bytes (20 bytes fixos mais 4 bytes de opções IPv4).",
          },
        },
      ],
    },
    {
      id: "ttl-protocolo-e-checksum",
      title: "TTL, Protocolo e o Header Checksum em cada roteador",
      covers: ["rd-ipv4-cabecalho-e-enderecos--ttl-protocolo-e-checksum"],
      blocks: [
        {
          k: "texto",
          text: "Três campos do meio do cabeçalho IPv4 regem o trabalho diário dos roteadores do Contratempo. O primeiro é o TTL (Time to Live, tempo de vida), um inteiro de 8 bits no byte 8. Apesar do nome histórico, ele não conta segundos e sim saltos: cada roteador que encaminha o pacote subtrai 1 do TTL. Se o resultado chegar a zero, o roteador descarta o pacote imediatamente e costuma devolver uma mensagem de aviso ICMP (Time Exceeded) para a origem, impedindo que um erro de rota deixe pacotes circulando para sempre em loop.",
        },
        {
          k: "texto",
          text: "O segundo campo é o Protocolo, no byte 9. Assim como o EtherType avisa à placa Ethernet qual protocolo de camada 3 vem dentro do quadro, o campo Protocolo do IPv4 avisa ao destino qual módulo da camada superior deve receber a carga útil: `1` indica ICMP, `6` indica TCP e `17` indica UDP. O terceiro campo é o Header Checksum (bytes 10 e 11), que verifica a integridade apenas do cabeçalho IPv4, sem cobrir os dados da aplicação.",
        },
        {
          k: "pense",
          question:
            "Se os endereços IP de origem e destino continuam iguais ao atravessar o roteador `matriz`, por que o roteador ainda precisa recalcular o Header Checksum?",
          answer:
            "Porque o roteador decrementa o campo TTL em 1 (e pode ajustar DSCP/ECN). Como o TTL faz parte dos 20 bytes protegidos pelo Header Checksum, qualquer alteração nele invalida a soma anterior, obrigando o roteador a atualizar o checksum antes de encaminhar o pacote.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ip-quiz-checksum-ttl",
            kind: "quiz",
            level: "aquecimento",
            title: "O que o roteador altera no cabeçalho IPv4 a cada salto?",
            prompt:
              "Um pacote IPv4 sai de `sala` (`10.40.10.11`) com `TTL = 64` rumo a `piano` (`10.42.10.11`). Ao atravessar o roteador `matriz` (sem NAT), quais campos do cabeçalho IPv4 precisam ser atualizados?",
            options: [
              {
                text: "O TTL é reduzido em 1 e o Header Checksum é recalculado para refletir a mudança.",
                correct: true,
                feedback:
                  "Correto: cada salto decrementa o TTL para evitar loops infinitos e atualiza o Header Checksum porque o cabeçalho mudou.",
              },
              {
                text: "O IP de origem é trocado pelo IP da interface de saída do roteador `matriz`.",
                correct: false,
                feedback:
                  "Em roteamento puro sem NAT, os IPs de origem e destino permanecem intactos de ponta a ponta; quem muda são os endereços MAC do quadro L2.",
              },
              {
                text: "O campo Protocolo passa de `6` para `1` enquanto o pacote atravessa roteadores.",
                correct: false,
                feedback:
                  "O campo Protocolo identifica o conteúdo encapsulado (TCP = 6, UDP = 17, ICMP = 1) e não muda durante o encaminhamento.",
              },
              {
                text: "Nenhum campo muda: o cabeçalho IPv4 é totalmente imutável até o destino final.",
                correct: false,
                feedback:
                  "Sem decrementar o TTL a cada salto, um loop de roteamento saturaria o enlace indefinidamente.",
              },
            ],
            hints: [
              "Lembre do campo que protege a rede contra loops eternos e do campo que confere os bytes do cabeçalho.",
            ],
            explain:
              "Essa exigência de recalcular o checksum em todo salto foi uma das razões pelas quais o IPv6 (Quadro 5) removeu o checksum do cabeçalho IP, deixando a verificação de integridade para a camada de enlace e para a camada de transporte.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ip-lacunas-protocolos",
            kind: "lacunas",
            level: "aquecimento",
            title: "Números de protocolo e campos-chave do IPv4",
            prompt: "Preencha os números decimais exatos do cabeçalho IPv4 segundo a RFC 791.",
            lang: "texto",
            template:
              "1. Sem opcoes extras, o cabecalho IPv4 ocupa {{1}} bytes (IHL igual a 5).\n2. No byte 9 (Protocolo), o valor {{2}} identifica ICMP.\n3. No byte 9 (Protocolo), o valor {{3}} identifica TCP.\n4. No byte 9 (Protocolo), o valor {{4}} identifica UDP.",
            blanks: [{ accept: ["20"] }, { accept: ["1"] }, { accept: ["6"] }, { accept: ["17"] }],
            hints: ["Confira a tabela do primeiro capítulo: ICMP = 1, TCP = 6, UDP = 17."],
            explain:
              "Memorizar `1`, `6` e `17` agiliza tanto a leitura de cabeçalhos brutos quanto a escrita de filtros no `tcpdump` e regras de firewall.",
          },
        },
      ],
    },
    {
      id: "classes-obsoletas-e-faixas-privadas",
      title: "Por que as classes A/B/C morreram e os três blocos privados RFC 1918",
      covers: [
        "rd-ipv4-cabecalho-e-enderecos--classes-historicas-obsoletas",
        "rd-ipv4-cabecalho-e-enderecos--faixas-privadas-rfc1918",
      ],
      blocks: [
        {
          k: "texto",
          text: "No desenho original da internet, os endereços IPv4 eram divididos em classes fixas determinadas pelo primeiro octeto: Classe A (`0` a `127`, com prefixo fixo `/8`), Classe B (`128` a `191`, `/16`), Classe C (`192` a `223`, `/24`), Classe D (`224` a `239`, multicast) e Classe E (`240` a `255`, reservada). A notação `/n` indica quantos bits iniciais identificam a rede e será dominada em detalhes no próximo tópico. Esse modelo rígido desperdiçava blocos gigantescos: uma escola que precisava de 400 endereços não cabia numa Classe C (254 úteis) e acabava recebendo uma Classe B inteira com mais de 65 mil endereços. Por isso, o endereçamento por classes foi abandonado nos anos 1990 em favor do CIDR (roteamento sem classes).",
        },
        {
          k: "texto",
          text: "Mesmo sem classes, nem todo endereço IPv4 pode ser anunciado na internet pública. A RFC 1918 reservou três faixas privadas para uso livre dentro de redes internas, como casas, empresas e o conservatório Contratempo:",
        },
        {
          k: "lista",
          items: [
            "`10.0.0.0/8` (de `10.0.0.0` até `10.255.255.255`): mais de 16 milhões de endereços. O Contratempo usa `10.40.0.0/16` na `matriz`, `10.41.0.0/16` na `olaria` e `10.42.0.0/16` no `farol`.",
            "`172.16.0.0/12` (de `172.16.0.0` até `172.31.255.255`): exatamente 16 blocos `/16`, com segundo octeto de 16 a 31.",
            "`192.168.0.0/16` (de `192.168.0.0` até `192.168.255.255`): comum em redes domésticas e pequenos escritórios.",
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "A pegadinha de fronteira em 172.32.x.x",
          text: "Um erro caro em projetos internos é achar que todo endereço começando por `172.` é privado. A faixa RFC 1918 termina exatamente em `172.31.255.255`. A partir de `172.32.0.0`, os endereços são públicos e pertencem a organizações reais na internet; usá-los na rede interna impede que seus usuários alcancem esses destinos públicos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ip-classificar-faixa",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Classifique endereços IPv4 pelas RFCs oficiais",
            prompt:
              'Complete `classificar_ipv4(ip)` para classificar um endereço IPv4 (texto no formato `a.b.c.d`) sem usar a biblioteca `ipaddress`:\n- Valide que há 4 octetos inteiros entre `0` e `255`; caso contrário lance `ValueError`.\n- Devolva exatamente um destes rótulos:\n  - `"indefinido"` para `0.0.0.0`\n  - `"broadcast"` para `255.255.255.255`\n  - `"loopback"` para `127.0.0.0/8`\n  - `"link-local"` para `169.254.0.0/16`\n  - `"cgnat"` para `100.64.0.0/10` (segundo octeto de `64` a `127`)\n  - `"documentacao"` para `192.0.2.0/24`, `198.51.100.0/24` e `203.0.113.0/24`\n  - `"privado"` para RFC 1918 (`10.0.0.0/8`, `172.16.0.0/12` e `192.168.0.0/16`)\n  - `"multicast"` para `224.0.0.0/4` (primeiro octeto de `224` a `239`)\n  - `"publico"` para qualquer outro IPv4 válido.',
            setup: `def levantou_value_error(fn):
    try:
        fn()
        return False
    except ValueError:
        return True
`,
            starter: `def classificar_ipv4(ip):
    a, b, c, d = [int(x) for x in ip.split(".")]
    if a == 10 or a == 172 or (a == 192 and b == 168):
        return "privado"
    return "publico"


print(classificar_ipv4("10.40.10.11"))
`,
            solution: `def classificar_ipv4(ip):
    partes = ip.strip().split(".")
    if len(partes) != 4:
        raise ValueError("IPv4 deve ter 4 octetos")
    try:
        a, b, c, d = [int(p) for p in partes]
    except ValueError as exc:
        raise ValueError("octeto nao numerico") from exc
    if any(x < 0 or x > 255 for x in (a, b, c, d)):
        raise ValueError("octeto fora de 0..255")

    if (a, b, c, d) == (0, 0, 0, 0):
        return "indefinido"
    if (a, b, c, d) == (255, 255, 255, 255):
        return "broadcast"
    if a == 127:
        return "loopback"
    if a == 169 and b == 254:
        return "link-local"
    if a == 100 and 64 <= b <= 127:
        return "cgnat"
    if (a, b, c) in ((192, 0, 2), (198, 51, 100), (203, 0, 113)):
        return "documentacao"
    if a == 10 or (a == 172 and 16 <= b <= 31) or (a == 192 and b == 168):
        return "privado"
    if 224 <= a <= 239:
        return "multicast"
    return "publico"


print(classificar_ipv4("10.40.10.11"))
`,
            tests: [
              {
                name: "reconhece RFC 1918 (10/8, 172.16/12 e 192.168/16)",
                expr: '[classificar_ipv4("10.40.10.11"), classificar_ipv4("172.31.255.1"), classificar_ipv4("192.168.1.1")]',
                expect: "['privado', 'privado', 'privado']",
              },
              {
                name: "trata fronteira 172.32.0.1 e 172.15.255.255 como público",
                hint: "Na faixa `172.16.0.0/12`, o segundo octeto vai apenas de 16 até 31.",
                expr: '[classificar_ipv4("172.32.0.1"), classificar_ipv4("172.15.255.255")]',
                expect: "['publico', 'publico']",
              },
              {
                name: "trata CGNAT (100.64/10) e sua fronteira 100.128.0.1",
                hint: "Em `100.64.0.0/10`, o segundo octeto vai de 64 até 127; `100.128.0.1` já é público.",
                expr: '[classificar_ipv4("100.64.5.10"), classificar_ipv4("100.127.255.254"), classificar_ipv4("100.128.0.1")]',
                expect: "['cgnat', 'cgnat', 'publico']",
              },
              {
                name: "identifica loopback, link-local, documentação e multicast",
                expr: '[classificar_ipv4("127.0.0.1"), classificar_ipv4("169.254.12.4"), classificar_ipv4("198.51.100.1"), classificar_ipv4("224.0.0.5")]',
                expect: "['loopback', 'link-local', 'documentacao', 'multicast']",
              },
              {
                name: "identifica 0.0.0.0 e 255.255.255.255",
                expr: '[classificar_ipv4("0.0.0.0"), classificar_ipv4("255.255.255.255")]',
                expect: "['indefinido', 'broadcast']",
              },
              {
                name: "recusa octeto acima de 255 com ValueError",
                expr: 'levantou_value_error(lambda: classificar_ipv4("10.40.300.1"))',
                expect: "True",
              },
            ],
            hints: [
              "Divida pelo ponto e confira se cada um dos 4 números está entre `0` e `255`.",
              "Atenção às fronteiras: `172.16..31` (privado), `100.64..127` (cgnat), `224..239` (multicast).",
            ],
            explain:
              "Conferir os limites exatos dos octetos impede que um roteador ou script de validação trate endereços públicos reais (`172.32.x.x` ou `100.128.x.x`) como internos.",
          },
        },
      ],
    },
    {
      id: "loopback-link-local-e-cgnat",
      title: "Loopback, link-local (APIPA) e espaço CGNAT",
      covers: [
        "rd-ipv4-cabecalho-e-enderecos--loopback-e-link-local",
        "rd-ipv4-cabecalho-e-enderecos--cgnat-rfc6598",
      ],
      blocks: [
        {
          k: "texto",
          text: "Além das faixas privadas RFC 1918, existem três blocos especiais que aparecem o tempo todo no diagnóstico de redes. O primeiro é o bloco de loopback `127.0.0.0/8` (quase sempre visto como `127.0.0.1`). Pacotes enviados para ele nunca chegam à placa física nem ao cabo: o sistema operacional os devolve internamente para a própria máquina, o que permite testar serviços locais sem depender de rede ativa.",
        },
        {
          k: "texto",
          text: "O segundo é o bloco link-local `169.254.0.0/16` (RFC 3927, também conhecido no Windows como APIPA, Automatic Private IP Addressing). Quando um computador está configurado para receber IP automaticamente, mas não encontra resposta de um servidor DHCP (atribuição automática de endereços, estudado no Quadro 4), o próprio sistema escolhe um endereço `169.254.x.x` para falar apenas com vizinhos no mesmo segmento físico. Ver um IP `169.254.x.x` numa estação da sala do Contratempo é um sinal direto de falha de cabo, VLAN (Quadro 2) ou servidor DHCP fora do ar.",
        },
        {
          k: "texto",
          text: "O terceiro bloco é o espaço compartilhado `100.64.0.0/10` (`100.64.0.0` até `100.127.255.255`), reservado pela RFC 6598 para CGNAT (Carrier-Grade NAT, tradução de endereços em larga escala feita por operadoras). Com a escassez de IPv4 públicos, muitos provedores entregam um IP `100.64.x.x` na porta WAN do roteador do cliente em vez de usar `10/8` ou `192.168/16`, evitando colidir com as faixas privadas RFC 1918 que já rodam dentro da rede do cliente. O funcionamento detalhado do NAT e do CGNAT entra no Quadro 4.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ip-quiz-apipa",
            kind: "quiz",
            level: "pratica",
            title: "Diagnosticando um IP 169.254.x.x na sala de aula",
            prompt:
              "Um computador recém-ligado na rede do Contratempo mostra o endereço `169.254.88.14/16` e não abre o servidor interno `10.40.40.20`. Qual é a causa mais provável desse endereço?",
            options: [
              {
                text: "Sem resposta DHCP, o sistema gerou um endereço link-local (RFC 3927).",
                correct: true,
                feedback:
                  "Exato: `169.254.0.0/16` é atribuído automaticamente pelo sistema quando nenhuma resposta DHCP chega, indicando problema no enlace, na VLAN ou no serviço DHCP.",
              },
              {
                text: "A operadora colocou a estação atrás de um CGNAT conforme a RFC 6598.",
                correct: false,
                feedback: "A faixa de CGNAT da RFC 6598 é `100.64.0.0/10`, não `169.254.0.0/16`.",
              },
              {
                text: "A placa de rede entrou em modo loopback porque o cabo de fibra está invertido.",
                correct: false,
                feedback: "O bloco de loopback é `127.0.0.0/8`, nunca `169.254.0.0/16`.",
              },
              {
                text: "O computador recebeu um endereço público de documentação da RFC 5737.",
                correct: false,
                feedback:
                  "Os blocos de documentação da RFC 5737 são `192.0.2.0/24`, `198.51.100.0/24` e `203.0.113.0/24`.",
              },
            ],
            hints: ["Associe `169.254.0.0/16` ao comportamento automático quando falta DHCP."],
            explain:
              "Reconhecer `169.254.x.x` na primeira olhada poupa tempo de investigação: o problema está antes mesmo do roteamento, na obtenção de endereço na rede local.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ip-associar-faixas",
            kind: "associar",
            level: "aquecimento",
            title: "Relacione cada faixa especial ao seu papel",
            prompt:
              "Ligue cada bloco reservado da IANA ao comportamento que ele representa na operação de redes.",
            pairs: [
              {
                left: "127.0.0.0/8",
                right: "Tráfego local interno que nunca sai da própria máquina",
              },
              {
                left: "169.254.0.0/16",
                right: "Atribuição automática quando o servidor DHCP não responde",
              },
              {
                left: "100.64.0.0/10",
                right: "Espaço compartilhado usado por operadoras em CGNAT",
              },
              {
                left: "198.51.100.0/24",
                right: "Bloco reservado para exemplos em livros e laboratórios",
              },
            ],
            hints: [
              "Lembre das RFCs: 3927 (`169.254/16`), 6598 (`100.64/10`) e 5737 (`198.51.100/24`).",
            ],
            explain:
              "Distinguir essas quatro faixas sem consultar tabela torna imediata a leitura de qualquer saída de `ip addr`, captura de pacotes ou diagrama de borda.",
          },
        },
      ],
    },
    {
      id: "documentacao-multicast-e-especiais",
      title: "Blocos de documentação, multicast e endereços especiais",
      covers: [
        "rd-ipv4-cabecalho-e-enderecos--blocos-de-documentacao-rfc5737",
        "rd-ipv4-cabecalho-e-enderecos--multicast-e-enderecos-especiais",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quando você monta um laboratório simulando a borda da internet ou escreve documentação técnica, jamais invente um endereço IPv4 público aleatório: ele pode pertencer a um banco, universidade ou servidor real. Para isso, a RFC 5737 reservou três blocos públicos exclusivamente para documentação e testes: `192.0.2.0/24` (TEST-NET-1), `198.51.100.0/24` (TEST-NET-2) e `203.0.113.0/24` (TEST-NET-3). No Contratempo, todos os exemplos de borda externa usam esses três blocos.",
        },
        {
          k: "texto",
          text: "Por fim, três categorias especiais completam o mapa do espaço IPv4. O endereço `0.0.0.0` representa endereço indefinido (usado por um cliente antes de obter IP ou por um servidor que escuta em todas as interfaces locais). O endereço `255.255.255.255` é o broadcast limitado da rede local, que nunca atravessa roteadores. E a faixa `224.0.0.0/4` (`224.0.0.0` até `239.255.255.255`) é reservada ao multicast IPv4, usado por protocolos de roteamento (como OSPF em `224.0.0.5`) e transmissões de áudio em grupo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ip-prever-cabecalho",
            kind: "prever",
            lang: "python",
            level: "pratica",
            title: "Preveja o que o trecho extrai de um cabeçalho IPv4",
            prompt:
              "Analise o trecho abaixo em Python que lê os primeiros 20 bytes de um pacote IPv4 capturado na `matriz` e preveja exatamente o que será impresso.",
            code: `cab = bytes.fromhex("45 00 00 3c 1c 46 40 00 40 06 00 00 0a 28 0a 0b 0a 2a 0a 0b")
versao = cab[0] >> 4
ihl_bytes = (cab[0] & 0x0F) * 4
ttl = cab[8]
proto = cab[9]
origem = ".".join(str(b) for b in cab[12:16])
destino = ".".join(str(b) for b in cab[16:20])
print(f"v{versao} ihl={ihl_bytes} ttl={ttl} proto={proto}")
print(f"{origem} -> {destino}")
`,
            accept: ["v4 ihl=20 ttl=64 proto=6\n10.40.10.11 -> 10.42.10.11"],
            hints: [
              "`0x45` tem nibble alto `4` e nibble baixo `5` (`5 * 4 = 20`). `0x40` em decimal é `64`.",
              "`0x0a` = 10, `0x28` = 40, `0x2a` = 42, `0x0b` = 11.",
            ],
            explain:
              "Com poucas operações de fatiamento e deslocamento de bits, qualquer despejo hexadecimal de 20 bytes revela versão, tamanho, TTL, protocolo e os dois endereços IPv4.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "rd-ip-classificar-e-ler-cabecalho",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Decodificador de cabeçalho IPv4 e classificador de endereços",
    prompt:
      'Escreva `classificar_ipv4_e_ler_cabecalho(cabecalho_hex)` em Python (sem usar `ipaddress`) para ler um cabeçalho IPv4 em hexadecimal (aceitando espaços, quebras de linha, dois-pontos e maiúsculas/minúsculas):\n- Valide que o texto forma bytes hexadecimais válidos e possui pelo menos 20 bytes; verifique que `versao == 4`, `ihl >= 5` e que o buffer contém pelo menos `ihl * 4` bytes. Em qualquer violação, lance `ValueError`.\n- Extraia:\n  - `versao` (int), `ihl_bytes` (int), `comprimento_total` (int, bytes 2..3), `ttl` (int, byte 8)\n  - `protocolo`: `"ICMP"` (1), `"TCP"` (6), `"UDP"` (17) ou `f"outro({num})"`\n  - `ip_origem` e `ip_destino` em decimal pontuado\n  - `classe_origem` e `classe_destino` usando exatamente as categorias: `"indefinido"`, `"broadcast"`, `"loopback"`, `"link-local"`, `"cgnat"`, `"documentacao"`, `"privado"`, `"multicast"` ou `"publico"`.\n- Devolva um dicionário com essas 9 chaves.',
    setup: `def levantou_value_error(fn):
    try:
        fn()
        return False
    except ValueError:
        return True
`,
    starter: `def classificar_ipv4_e_ler_cabecalho(cabecalho_hex):
    limpo = "".join(cabecalho_hex.replace(":", "").split())
    raw = bytes.fromhex(limpo)
    return {"versao": raw[0] >> 4}


print(classificar_ipv4_e_ler_cabecalho("45 00 00 3c 1c 46 40 00 40 06 00 00 0a 28 0a 0b 0a 2a 0a 0b"))
`,
    solution: `PROTOCOLOS = {1: "ICMP", 6: "TCP", 17: "UDP"}


def _classificar_octetos(a, b, c, d):
    if (a, b, c, d) == (0, 0, 0, 0):
        return "indefinido"
    if (a, b, c, d) == (255, 255, 255, 255):
        return "broadcast"
    if a == 127:
        return "loopback"
    if a == 169 and b == 254:
        return "link-local"
    if a == 100 and 64 <= b <= 127:
        return "cgnat"
    if (a, b, c) in ((192, 0, 2), (198, 51, 100), (203, 0, 113)):
        return "documentacao"
    if a == 10 or (a == 172 and 16 <= b <= 31) or (a == 192 and b == 168):
        return "privado"
    if 224 <= a <= 239:
        return "multicast"
    return "publico"


def classificar_ipv4_e_ler_cabecalho(cabecalho_hex):
    limpo = "".join(cabecalho_hex.replace(":", "").split())
    if len(limpo) % 2 != 0:
        raise ValueError("hexadecimal impar")
    try:
        raw = bytes.fromhex(limpo)
    except ValueError as exc:
        raise ValueError("hexadecimal invalido") from exc
    if len(raw) < 20:
        raise ValueError("cabecalho menor que 20 bytes")

    versao = raw[0] >> 4
    ihl = raw[0] & 0x0F
    if versao != 4 or ihl < 5 or len(raw) < ihl * 4:
        raise ValueError("versao ou IHL invalido")

    comprimento_total = (raw[2] << 8) | raw[3]
    ttl = raw[8]
    proto_num = raw[9]
    protocolo = PROTOCOLOS.get(proto_num, f"outro({proto_num})")
    src = tuple(raw[12:16])
    dst = tuple(raw[16:20])

    return {
        "versao": versao,
        "ihl_bytes": ihl * 4,
        "comprimento_total": comprimento_total,
        "ttl": ttl,
        "protocolo": protocolo,
        "ip_origem": ".".join(str(x) for x in src),
        "ip_destino": ".".join(str(x) for x in dst),
        "classe_origem": _classificar_octetos(*src),
        "classe_destino": _classificar_octetos(*dst),
    }


print(classificar_ipv4_e_ler_cabecalho("45 00 00 3c 1c 46 40 00 40 06 00 00 0a 28 0a 0b 0a 2a 0a 0b"))
`,
    tests: [
      {
        name: "decodifica pacote TCP entre sala (10.40.10.11) e piano (10.42.10.11)",
        hint: "Bytes 2..3 formam o comprimento total (`0x003c` = 60), byte 8 é TTL (`0x40` = 64) e byte 9 é protocolo (`0x06` = TCP).",
        expr: 'classificar_ipv4_e_ler_cabecalho("45 00 00 3c 1c 46 40 00 40 06 00 00 0a 28 0a 0b 0a 2a 0a 0b")',
        expect:
          "{'versao': 4, 'ihl_bytes': 20, 'comprimento_total': 60, 'ttl': 64, 'protocolo': 'TCP', 'ip_origem': '10.40.10.11', 'ip_destino': '10.42.10.11', 'classe_origem': 'privado', 'classe_destino': 'privado'}",
      },
      {
        name: "distingue CGNAT (100.64.5.10) e documentação (198.51.100.1) em pacote ICMP",
        expr: 'classificar_ipv4_e_ler_cabecalho("45 00 00 54 00 01 00 00 3d 01 00 00 64 40 05 0a c6 33 64 01")',
        expect:
          "{'versao': 4, 'ihl_bytes': 20, 'comprimento_total': 84, 'ttl': 61, 'protocolo': 'ICMP', 'ip_origem': '100.64.5.10', 'ip_destino': '198.51.100.1', 'classe_origem': 'cgnat', 'classe_destino': 'documentacao'}",
      },
      {
        name: "trata fronteira pública 172.32.0.1 e multicast 224.0.0.5 com protocolo UDP e opções (IHL=6)",
        hint: "Com `0x46`, o cabeçalho tem 24 bytes e `172.32.0.1` está fora da RFC 1918 (`publico`).",
        expr: 'classificar_ipv4_e_ler_cabecalho("46 00 00 28 00 02 00 00 01 11 00 00 ac 20 00 01 e0 00 00 05 00 00 00 00")',
        expect:
          "{'versao': 4, 'ihl_bytes': 24, 'comprimento_total': 40, 'ttl': 1, 'protocolo': 'UDP', 'ip_origem': '172.32.0.1', 'ip_destino': '224.0.0.5', 'classe_origem': 'publico', 'classe_destino': 'multicast'}",
      },
      {
        name: "formata protocolo fora da lista como outro(N)",
        expr: 'classificar_ipv4_e_ler_cabecalho("45 00 00 20 00 00 00 00 40 59 00 00 7f 00 00 01 a9 fe 01 02")',
        expect:
          "{'versao': 4, 'ihl_bytes': 20, 'comprimento_total': 32, 'ttl': 64, 'protocolo': 'outro(89)', 'ip_origem': '127.0.0.1', 'ip_destino': '169.254.1.2', 'classe_origem': 'loopback', 'classe_destino': 'link-local'}",
      },
      {
        name: "recusa versão diferente de 4 ou IHL menor que 5",
        expr: '[levantou_value_error(lambda: classificar_ipv4_e_ler_cabecalho("65" + "00" * 19)), levantou_value_error(lambda: classificar_ipv4_e_ler_cabecalho("44" + "00" * 19))]',
        expect: "[True, True]",
      },
      {
        name: "recusa cabeçalho truncado com menos de 20 bytes",
        expr: 'levantou_value_error(lambda: classificar_ipv4_e_ler_cabecalho("45 00 00 3c 1c 46"))',
        expect: "True",
      },
    ],
    hints: [
      "Use `raw[0] >> 4` para a versão e `(raw[0] & 0x0F) * 4` para `ihl_bytes`.",
      "Combine bytes 2 e 3 com `(raw[2] << 8) | raw[3]` para o comprimento total.",
      "Reaproveite a lógica de classificação por octetos testando `172.16..31` e `100.64..127` com cuidado.",
    ],
    explain:
      "Combinar a leitura binária do cabeçalho com a classificação das RFCs permite auditar pacotes capturados e detectar imediatamente endereços privados vazando ou blocos públicos mal configurados.",
  },
  recap: [
    "O cabeçalho IPv4 padrão tem 20 bytes (`IHL = 5`), sendo cada unidade de IHL igual a 4 bytes.",
    "Em cada roteador, o TTL diminui em 1 para evitar loops eternos e o Header Checksum precisa ser recalculado.",
    "O campo Protocolo indica o conteúdo encapsulado: `1` para ICMP, `6` para TCP e `17` para UDP.",
    "Os blocos privados RFC 1918 são `10.0.0.0/8`, `172.16.0.0/12` (até `172.31.255.255`) e `192.168.0.0/16`.",
    "Loopback (`127/8`), link-local (`169.254/16`), CGNAT (`100.64/10`), documentação (RFC 5737) e multicast (`224/4`) têm papéis próprios que nunca se misturam a IPs públicos comuns.",
  ],
};
