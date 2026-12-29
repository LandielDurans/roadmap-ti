import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "rd-ethernet-e-mac",
  opening:
    "Na sala de aula da `matriz` do Contratempo, o computador `sala` envia um pedido para o estúdio `piano` no `farol`. Ao abrir a captura de rede feita na própria sala, o técnico vê o IP de destino de `piano`, mas o endereço MAC de destino não pertence a `piano` e sim ao roteador da `matriz`. Por que o envelope Ethernet aponta para o vizinho imediato e como decifrar os primeiros bytes de um quadro no cabo?",
  goal: "No fim você decodifica os 14 bytes iniciais de um quadro Ethernet II, interpreta os bits I/G e U/L de qualquer endereço MAC e escreve um inspetor em Python que classifica quadros brutos em hexadecimal.",
  chapters: [
    {
      id: "estrutura-do-quadro-ethernet-ii",
      title: "Anatomia do quadro Ethernet II e o papel do EtherType",
      covers: [
        "rd-ethernet-e-mac--estrutura-quadro-ethernet-ii",
        "rd-ethernet-e-mac--ethertype-e-payload-minimo",
      ],
      blocks: [
        {
          k: "texto",
          text: "Antes de um pacote IPv4 sair pelo cabo de cobre ou pela fibra óptica na rede local do Contratempo, a placa de rede envolve os dados em um quadro Ethernet II, definido pela norma IEEE 802.3. No fio, cada quadro começa com 7 bytes de preâmbulo (sequência alternada de bits `1` e `0`) seguidos por 1 byte de SFD (Start Frame Delimiter, delimitador de início de quadro). Esses 8 bytes servem apenas para a placa receptora sincronizar seu relógio físico e localizar o primeiro bit útil; por isso, capturas de software raramente exibem o preâmbulo.",
        },
        {
          k: "texto",
          text: "Logo após o SFD vem o cabeçalho Ethernet de 14 bytes que você lê no dia a dia: 6 bytes para o endereço MAC de destino, 6 bytes para o endereço MAC de origem e 2 bytes para o campo EtherType. O MAC de destino aparece primeiro por uma razão de desempenho em hardware: assim que os 6 primeiros bytes chegam, a placa de rede ou o comutador já sabe se o quadro interessa a aquela porta, sem precisar esperar o restante do pacote.",
        },
        {
          k: "diagrama",
          caption: "Campos de um quadro Ethernet II no enlace local (sem mostrar preâmbulo e SFD)",
          diagram: {
            type: "memoria",
            cells: [
              { label: "Bytes 0..5", value: "MAC Destino (6 B)", accent: true },
              { label: "Bytes 6..11", value: "MAC Origem (6 B)" },
              { label: "Bytes 12..13", value: "EtherType (2 B)", accent: true },
              { label: "Carga útil", value: "46 a 1500 B" },
              { label: "Final (4 B)", value: "FCS / CRC-32" },
            ],
          },
        },
        {
          k: "texto",
          text: "Os 2 bytes do campo EtherType funcionam como uma etiqueta de conteúdo para a placa receptora saber a qual protocolo entregar a carga útil. O valor `0x0800` indica um pacote IPv4, `0x0806` indica uma mensagem ARP (resolução de endereço na rede local) e `0x86dd` indica um pacote IPv6. Sem o EtherType, a camada de enlace não saberia se deve encaminhar os bytes internos para a pilha IPv4, para o módulo ARP ou para a pilha IPv6.",
        },
        {
          k: "texto",
          text: "A carga útil (payload) de um quadro Ethernet padrão aceita entre 46 e 1500 bytes. Somando 14 bytes de cabeçalho, 46 bytes mínimos de carga e 4 bytes de FCS no final, chega-se ao tamanho mínimo de 64 bytes para um quadro válido no fio (sem contar os 8 bytes de preâmbulo e SFD). Quando um protocolo envia menos de 46 bytes de carga, como ocorre em mensagens ARP de 28 bytes, a placa transmissora completa a diferença com bytes zerados, operação chamada de padding (preenchimento). Esse mínimo de 64 bytes nasceu para permitir a detecção de colisões no Ethernet original compartilhado e continua exigido pela norma IEEE 802.3.",
        },
        {
          k: "tabela",
          caption: "Valores de EtherType essenciais para leitura de capturas no Contratempo",
          head: ["EtherType (hex)", "Protocolo encapsulado", "Uso típico na rede local"],
          rows: [
            ["`0x0800`", "IPv4", "Tráfego principal entre `sala`, `matriz` e `farol`"],
            ["`0x0806`", "ARP", "Descoberta de qual MAC responde por um IPv4 local"],
            ["`0x86dd`", "IPv6", "Pacotes da pilha IPv6 (detalhados no Quadro 5)"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-em-campos-quadro",
            kind: "associar",
            level: "aquecimento",
            title: "Função de cada parte do quadro Ethernet II",
            prompt:
              "Relacione cada elemento do quadro Ethernet II à sua função exata na transmissão em camada 2.",
            pairs: [
              {
                left: "Preâmbulo e SFD (8 bytes)",
                right: "Sincronizam o relógio físico da placa antes do primeiro octeto",
              },
              {
                left: "EtherType (2 bytes)",
                right: "Informa se o conteúdo interno é IPv4, ARP ou IPv6",
              },
              {
                left: "Padding (preenchimento)",
                right: "Completa cargas menores que 46 bytes com zeros até o mínimo",
              },
              {
                left: "FCS (4 bytes finais)",
                right: "Guarda o código CRC-32 para descartar quadros corrompidos",
              },
            ],
            hints: [
              "Pense na ordem em que os bytes chegam: sincronização física, identificação do protocolo interno, preenchimento e verificação final.",
            ],
            explain:
              "Separar o que é sincronização física (preâmbulo), demultiplexação (EtherType), tamanho mínimo (padding) e integridade (FCS) evita confundir os 14 bytes do cabeçalho com o tamanho total no fio.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-em-tamanho-minimo-quadro",
            kind: "numero",
            level: "aquecimento",
            title: "Tamanho mínimo de um quadro Ethernet válido",
            prompt:
              "Excluindo os 8 bytes de preâmbulo e SFD, qual é o tamanho mínimo em bytes de um quadro Ethernet II válido no fio (cabeçalho de 14 bytes + carga útil mínima de 46 bytes + FCS de 4 bytes)?",
            answer: 64,
            tolerance: 0,
            unit: "bytes",
            hints: [
              "Some 14 bytes de cabeçalho Ethernet, 46 bytes de carga mínima e 4 bytes de FCS.",
            ],
            explain:
              "Todo quadro Ethernet válido tem entre 64 e 1518 bytes (sem tags VLAN e sem preâmbulo). Quadros menores que 64 bytes são descartados pelas interfaces como runts.",
          },
        },
      ],
    },
    {
      id: "anatomia-dos-48-bits-do-mac",
      title: "Os 48 bits do MAC: OUI e os bits I/G e U/L",
      covers: [
        "rd-ethernet-e-mac--anatomia-48-bits-mac",
        "rd-ethernet-e-mac--bits-unicast-multicast-e-ul",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um endereço MAC (Media Access Control, controle de acesso ao meio) tem 48 bits, representados por seis octetos em hexadecimal separados por dois-pontos ou hifens, como `02:40:10:00:00:11` (estação `sala` na `matriz` do Contratempo). A primeira metade, com 24 bits (os três primeiros bytes), forma o OUI (Organizationally Unique Identifier, identificador único organizacional), registrado pelo IEEE para identificar o fabricante do adaptador de rede. Os 24 bits finais identificam a interface específica dentro do bloco daquele fabricante.",
        },
        {
          k: "texto",
          text: "Nem todo endereço MAC vem gravado de fábrica. Os dois bits menos significativos (mais à direita) do primeiro byte carregam sinalizadores fundamentais. O bit 0 (peso 1, chamado bit I/G, de Individual/Group) vale `0` quando o endereço identifica uma única interface (unicast) e vale `1` quando representa um grupo de interfaces (multicast ou broadcast). O bit 1 (peso 2, chamado bit U/L, de Universal/Local) vale `0` em endereços atribuídos globalmente por um fabricante via IEEE e vale `1` em endereços administrados localmente (LAA, Locally Administered Address), comuns em máquinas virtuais, contêineres do Containerlab e randomização de MAC em Wi-Fi.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Inspecionando os bits I/G e U/L do primeiro octeto do MAC de sala",
          code: `mac = "02:40:10:00:00:11"
primeiro_byte = int(mac.split(":")[0], 16)
print(f"Binario: {primeiro_byte:08b}")
print("Bit I/G (grupo):", primeiro_byte & 1)
print("Bit U/L (local):", (primeiro_byte >> 1) & 1)
`,
          output: `Binario: 00000010
Bit I/G (grupo): 0
Bit U/L (local): 1`,
          notes: [
            { from: 2, text: "Converte o primeiro octeto hexadecimal (`0x02`) para inteiro." },
            { from: 4, text: "Máscara `& 1` isola o bit 0 (I/G): `0` significa unicast." },
            {
              from: 5,
              text: "Deslocar 1 bit à direita isola o bit 1 (U/L): `1` significa administrado localmente.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Atalho visual para reconhecer MAC local na hora",
          text: "Olhe apenas para o segundo dígito hexadecimal do primeiro byte. Se ele for `2`, `6`, `a` ou `e`, o bit I/G é `0` (unicast) e o bit U/L é `1` (administrado localmente). É por isso que os endereços de laboratório do Contratempo começam com `02:`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-em-classificar-primeiro-octeto",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Classifique qualquer MAC pelos bits I/G e U/L",
            prompt:
              'Complete `classificar_mac(mac)` para analisar um endereço MAC no formato `aa:bb:cc:dd:ee:ff` (aceitando letras maiúsculas ou minúsculas e separador `:` ou `-`):\n- Devolva um dicionário com as chaves `"escopo"` e `"administracao"`.\n- `"escopo"`: `"broadcast"` se todos os 6 bytes forem `ff`; senão `"multicast"` se o bit 0 (I/G) do primeiro byte for `1`; caso contrário `"unicast"`.\n- `"administracao"`: `"local"` se o bit 1 (U/L) do primeiro byte for `1`; caso contrário `"universal"`.\n- Se o texto não tiver exatamente 6 bytes hexadecimais válidos, lance `ValueError`.',
            setup: `def levantou_value_error(fn):
    try:
        fn()
        return False
    except ValueError:
        return True
`,
            starter: `def classificar_mac(mac):
    partes = mac.replace("-", ":").split(":")
    primeiro = int(partes[0], 16)
    return {"escopo": "unicast", "administracao": "universal"}


print(classificar_mac("02:40:10:00:00:11"))
`,
            solution: `def classificar_mac(mac):
    partes = mac.strip().replace("-", ":").split(":")
    if len(partes) != 6 or any(len(p) != 2 for p in partes):
        raise ValueError("MAC invalido")
    try:
        octetos = [int(p, 16) for p in partes]
    except ValueError as exc:
        raise ValueError("octeto invalido") from exc
    if all(b == 0xFF for b in octetos):
        escopo = "broadcast"
    elif octetos[0] & 1:
        escopo = "multicast"
    else:
        escopo = "unicast"
    administracao = "local" if (octetos[0] & 2) else "universal"
    return {"escopo": escopo, "administracao": administracao}


print(classificar_mac("02:40:10:00:00:11"))
`,
            tests: [
              {
                name: "reconhece MAC unicast administrado localmente de sala",
                hint: "Em `0x02` (`00000010`), o bit 0 é 0 (unicast) e o bit 1 é 1 (local).",
                expr: 'classificar_mac("02:40:10:00:00:11")',
                expect: "{'escopo': 'unicast', 'administracao': 'local'}",
              },
              {
                name: "reconhece MAC unicast universal gravado de fábrica",
                expr: 'classificar_mac("00-1A-2B-3C-4D-5E")',
                expect: "{'escopo': 'unicast', 'administracao': 'universal'}",
              },
              {
                name: "identifica multicast IPv4 L2 (01:00:5e:00:00:05)",
                hint: "Em `0x01`, o bit 0 vale 1 (multicast) e o bit 1 vale 0 (universal).",
                expr: 'classificar_mac("01:00:5e:00:00:05")',
                expect: "{'escopo': 'multicast', 'administracao': 'universal'}",
              },
              {
                name: "classifica ff:ff:ff:ff:ff:ff como broadcast",
                hint: "Verifique o caso de todos os 6 bytes iguais a `0xff` antes de cair em multicast.",
                expr: 'classificar_mac("FF:FF:FF:FF:FF:FF")',
                expect: "{'escopo': 'broadcast', 'administracao': 'local'}",
              },
              {
                name: "recusa MAC malformado com ValueError",
                expr: 'levantou_value_error(lambda: classificar_mac("02:40:10:zz:00:11"))',
                expect: "True",
              },
            ],
            hints: [
              "Normalize `-` para `:` e confira se há 6 partes de 2 dígitos hexadecimais.",
              "Use `octetos[0] & 1` para o bit I/G e `octetos[0] & 2` para o bit U/L.",
            ],
            explain:
              "Conferir os dois bits menos significativos do primeiro byte permite distinguir instantaneamente placas físicas de fábrica, interfaces virtuais locais e destinos de grupo.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-em-quiz-mac-origem-multicast",
            kind: "quiz",
            level: "pratica",
            title: "Um MAC multicast pode ser o endereço de origem?",
            prompt:
              "Ao revisar um registro de captura na `matriz`, você encontra o endereço `01:00:5e:00:00:05`. Por que esse endereço não pode aparecer legitimamente como MAC de origem de uma estação comum?",
            options: [
              {
                text: "Porque o bit I/G do primeiro byte vale 1, marcando endereço de grupo.",
                correct: true,
                feedback:
                  "Exato: `0x01` em binário é `00000001`. Endereços de grupo servem apenas como destino; uma placa individual sempre transmite com bit I/G igual a 0.",
              },
              {
                text: "Porque o OUI `01:00:5e` pertence exclusivamente a roteadores de borda da internet.",
                correct: false,
                feedback:
                  "`01:00:5e` é o prefixo reservado para multicast IPv4 em camada 2, não um fabricante de roteadores de borda.",
              },
              {
                text: "Porque endereços iniciados em `01` têm apenas 32 bits em vez de 48 bits.",
                correct: false,
                feedback:
                  "Todo endereço MAC Ethernet possui 48 bits; o que impede o uso como origem é o bit de grupo (I/G) estar ligado.",
              },
              {
                text: "Porque o bit U/L (bit 1) está ativado e placas físicas recusam endereços locais.",
                correct: false,
                feedback:
                  "Em `0x01`, o bit U/L é `0`, não `1`, e placas físicas aceitam normalmente MACs unicast locais (como `02:...`).",
              },
            ],
            hints: ["Converta `0x01` para 8 bits e olhe o bit mais à direita."],
            explain:
              "Um quadro sempre nasce em uma única interface transmissora; por isso o MAC de origem precisa ser unicast (bit I/G = 0). Endereços com bit I/G = 1 existem apenas como destino de múltiplos receptores.",
          },
        },
      ],
    },
    {
      id: "broadcast-e-multicast-em-camada-2",
      title: "Broadcast e multicast na rede local",
      covers: ["rd-ethernet-e-mac--broadcast-e-multicast-l2"],
      blocks: [
        {
          k: "texto",
          text: "Quando uma máquina precisa falar com todas as interfaces da mesma rede local ao mesmo tempo, ela usa o endereço de broadcast de camada 2: `ff:ff:ff:ff:ff:ff` (todos os 48 bits em `1`). Toda placa Ethernet no mesmo segmento aceita esse quadro e o entrega ao sistema operacional. Esse mecanismo é indispensável para descoberta inicial na rede, como quando `sala` dispara um pedido ARP perguntando quem é o gateway `10.40.10.1`, mas em excesso consome CPU de todas as máquinas vizinhas.",
        },
        {
          k: "texto",
          text: "Entre falar com um único vizinho (unicast) e gritar para todos (broadcast), existe o multicast de camada 2. Nele, o bit I/G vale `1`, mas o endereço não é todo `ff`. Um exemplo muito usado é o prefixo `01:00:5e`, reservado para mapear tráfego multicast IPv4 (como protocolos de roteamento ou distribuição de áudio em grupo no estúdio do Contratempo). Apenas as interfaces configuradas para escutar aquele grupo específico aceitam o quadro no hardware, poupando as demais máquinas do segmento.",
        },
        {
          k: "comparacao",
          left: {
            title: "Broadcast L2 (ff:ff:ff:ff:ff:ff)",
            verdict: "neutro",
            text: "Entregue a todas as interfaces do domínio local. Essencial para ARP e DHCP inicial, mas acorda todas as placas do segmento.",
          },
          right: {
            title: "Multicast L2 (ex.: 01:00:5e:xx:xx:xx)",
            verdict: "neutro",
            text: "Entregue apenas às interfaces inscritas no grupo. Reduz processamento desnecessário em hosts que não participam do fluxo.",
          },
        },
        {
          k: "pense",
          question:
            "Se uma estação na VLAN `sala` envia um quadro para `ff:ff:ff:ff:ff:ff`, esse quadro atravessa o roteador `matriz` e chega ao estúdio `piano` no `farol`?",
          answer:
            "Não. Roteadores delimitam domínios de broadcast: um quadro enviado para `ff:ff:ff:ff:ff:ff` fica contido na rede local onde nasceu e nunca é encaminhado para outra sub-rede pelo roteador.",
        },
      ],
    },
    {
      id: "mac-local-no-roteador-e-fcs",
      title: "Por que o MAC muda no roteador e como o FCS protege o quadro",
      covers: [
        "rd-ethernet-e-mac--por-que-mac-muda-no-roteador",
        "rd-ethernet-e-mac--fcs-e-integridade-no-fio",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma dúvida clássica de quem começa em redes é imaginar que o endereço MAC viaja de ponta a ponta como o IP. Endereços MAC são atribuídos por fabricante ou localmente, sem nenhuma hierarquia geográfica: olhar `02:42:10:00:00:11` não diz em qual unidade do Contratempo o computador está ligado. Por isso, o MAC tem validade estritamente local, dentro de um único enlace ou segmento Ethernet.",
        },
        {
          k: "texto",
          text: "Acompanhe o trajeto de um pacote de `sala` (`10.40.10.11`, na `matriz`) até `piano` (`10.42.10.11`, no `farol`). No primeiro enlace, `sala` coloca o IP de `piano` no cabeçalho IPv4, mas coloca o MAC do roteador `matriz` como MAC de destino no quadro Ethernet. Ao receber o quadro, o roteador `matriz` remove o envelope Ethernet antigo, consulta a tabela de rotas pelo IP `10.42.10.11` e monta um quadro Ethernet completamente novo para o enlace `matriz`-`farol`, agora com seu próprio MAC de saída como origem e o MAC da interface de `farol` como destino. Esse ciclo se repete em cada roteador do caminho.",
        },
        {
          k: "diagrama",
          caption:
            "O envelope L2 (MAC) é trocado em cada roteador, enquanto o pacote L3 (IP) preserva origem e destino",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "sala", label: "sala", hint: "IP 10.40.10.11", accent: true },
              { id: "r1", label: "matriz", hint: "Troca MACs L2" },
              { id: "r2", label: "farol", hint: "Troca MACs L2" },
              { id: "piano", label: "piano", hint: "IP 10.42.10.11", accent: true },
            ],
            edges: [
              { from: "sala", to: "r1", label: "MAC sala -> matriz" },
              { from: "r1", to: "r2", label: "MAC matriz -> farol" },
              { from: "r2", to: "piano", label: "MAC farol -> piano" },
            ],
          },
        },
        {
          k: "texto",
          text: "Em cada um desses enlaces, o quadro Ethernet termina com 4 bytes de FCS (Frame Check Sequence), contendo um código CRC-32 (Cyclic Redundancy Check, verificação cíclica de redundância) calculado sobre todos os bytes desde o MAC de destino até o final da carga útil. Ao receber o quadro, a placa de rede recalcula o CRC-32. Se um único bit tiver sido invertido por interferência elétrica ou conector frouxo, o resultado não bate e a placa descarta o quadro silenciosamente em hardware, apenas incrementando o contador de erros de CRC da interface.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Ethernet detecta erro, mas não pede retransmissão",
          text: "Quando o FCS falha, a placa de rede apenas descarta o quadro e não avisa o transmissor. A recuperação de dados perdidos, quando necessária, é responsabilidade de protocolos de camadas superiores como o TCP.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-em-mac-muda-no-roteador",
            kind: "quiz",
            level: "pratica",
            title: "Qual MAC aparece quando o pacote chega a piano?",
            prompt:
              "O computador `sala` (`02:40:10:00:00:11`) envia um pacote IPv4 para `piano` (`02:42:10:00:00:11`), atravessando os roteadores `matriz` e `farol`. Ao capturar o quadro na placa de rede de `piano`, qual endereço aparece no campo MAC de origem?",
            options: [
              {
                text: "O MAC da interface local do roteador `farol` voltada para a rede de `piano`.",
                correct: true,
                feedback:
                  "Correto: o roteador `farol` cria o último quadro Ethernet para entregar o pacote na rede local de `piano`, colocando seu próprio MAC como origem.",
              },
              {
                text: "O MAC `02:40:10:00:00:11` de `sala`, preservado de ponta a ponta.",
                correct: false,
                feedback:
                  "Quem fica preservado de ponta a ponta (sem NAT) é o IP de origem `10.40.10.11`; o MAC de origem muda a cada enlace roteado.",
              },
              {
                text: "O endereço `ff:ff:ff:ff:ff:ff`, porque o pacote veio de outra unidade.",
                correct: false,
                feedback:
                  "O broadcast nunca é usado como MAC de origem, e a entrega final para `piano` é unicast.",
              },
              {
                text: "O MAC da interface do roteador `matriz` ligada à sala de aula.",
                correct: false,
                feedback:
                  "O quadro criado por `matriz` morre no enlace entre `matriz` e `farol`; no enlace final vale apenas o MAC da interface de `farol`.",
              },
            ],
            hints: [
              "Pergunte quem colocou fisicamente o último quadro Ethernet no cabo ligado a `piano`.",
            ],
            explain:
              "A separação entre alcance local (MAC) e alcance fim a fim (IP) é a base da internet: cada salto renova o envelope L2 mantendo o pacote L3 intacto.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-em-lacunas-ethertype-fcs",
            kind: "lacunas",
            level: "pratica",
            title: "Complete o diagnóstico de camada 2",
            prompt:
              "Preencha os valores técnicos exatos (em hexadecimal com `0x` quando pedido, ou a sigla do campo).",
            lang: "texto",
            template:
              "1. Em um quadro Ethernet II carregando um pacote IPv4, o campo EtherType vale {{1}}.\n2. Em um quadro carregando uma mensagem ARP, o campo EtherType vale {{2}}.\n3. O endereco de broadcast de camada 2 e {{3}}.\n4. Se um bit se corrompe no cabo, a placa detecta a falha conferindo o campo final de 4 bytes chamado {{4}}.",
            blanks: [
              { accept: ["0x0800", "0800"], ignoreCase: true },
              { accept: ["0x0806", "0806"], ignoreCase: true },
              { accept: ["ff:ff:ff:ff:ff:ff", "ff-ff-ff-ff-ff-ff"], ignoreCase: true },
              { accept: ["FCS", "Frame Check Sequence"], ignoreCase: true },
            ],
            hints: [
              "Confira a tabela de EtherTypes no primeiro capítulo (`0x0800` e `0x0806`).",
              "O broadcast L2 tem seis pares de `ff` separados por dois-pontos.",
            ],
            explain:
              "Reconhecer `0x0800`, `0x0806`, `ff:ff:ff:ff:ff:ff` e o papel do FCS permite interpretar capturas brutas em segundos.",
          },
        },
      ],
    },
    {
      id: "leitura-em-hexadecimal",
      title: "Lendo um quadro Ethernet bruto em hexadecimal",
      covers: ["rd-ethernet-e-mac--leitura-em-hexadecimal"],
      blocks: [
        {
          k: "texto",
          text: "Quando você inspeciona uma captura bruta no Wireshark ou no `tcpdump` (ferramentas aprofundadas no Quadro 3), o quadro aparece como uma sequência de bytes em hexadecimal. Como a posição dos campos é fixa no Ethernet II, você não precisa adivinhar onde começa cada dado: os bytes 0 a 5 são sempre o MAC de destino, os bytes 6 a 11 são sempre o MAC de origem e os bytes 12 e 13 são sempre o EtherType. Tudo que vem a partir do byte 14 é a carga útil entregue ao protocolo indicado.",
        },
        {
          k: "terminal",
          title: "Exemplo de cabeçalho Ethernet II capturado na rede da matriz",
          lines: [
            {
              out: "Bytes 00..05 (MAC Destino): ff ff ff ff ff ff  -> ff:ff:ff:ff:ff:ff (broadcast)",
            },
            {
              out: "Bytes 06..11 (MAC Origem) : 02 40 10 00 00 11  -> 02:40:10:00:00:11 (sala, local)",
            },
            { out: "Bytes 12..13 (EtherType)  : 08 06              -> 0x0806 (ARP)" },
          ],
        },
        {
          k: "texto",
          text: "Só de bater o olho nesses 14 bytes, já dá para reconstruir o evento inteiro na rede da `matriz`: a estação `sala` (identificada pelo MAC unicast local `02:40:10:00:00:11`) enviou um quadro em broadcast (`ff:ff:ff:ff:ff:ff`) carregando uma mensagem ARP (`0x0806`). Como os switches multiporta e VLANs serão estudados no Quadro 2, aqui trabalhamos com quadros Ethernet II puros sem tag 802.1Q.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-em-ordem-campos-ethernet",
            kind: "ordenar",
            level: "aquecimento",
            title: "Ordem dos bytes no quadro Ethernet II",
            prompt:
              "Ordene os campos exatamente na sequência em que aparecem no fio, do início ao fim de um quadro Ethernet II.",
            items: [
              "Preâmbulo (7 bytes) e SFD (1 byte)",
              "Endereço MAC de destino (6 bytes)",
              "Endereço MAC de origem (6 bytes)",
              "Campo EtherType (2 bytes)",
              "Carga útil / payload (46 a 1500 bytes)",
              "FCS com CRC-32 (4 bytes)",
            ],
            hints: [
              "Lembre que o MAC de destino vem ANTES do MAC de origem para acelerar a decisão da placa.",
            ],
            explain:
              "A ordem fixa do quadro Ethernet II permite fatiar qualquer captura bruta por deslocamento de bytes (`[0:6]`, `[6:12]`, `[12:14]`, `[14:]`).",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "rd-em-inspecionar-quadro",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Decodificador de quadros Ethernet II em hexadecimal",
    prompt:
      'Escreva `inspecionar_quadro_ethernet(quadro_hex)` em Python para decodificar um quadro Ethernet II (sem preâmbulo nem FCS) fornecido como texto hexadecimal (aceitando espaços, quebras de linha, dois-pontos e maiúsculas ou minúsculas):\n- Remova espaços e `:`, valide que há número par de dígitos hexadecimais válidos e pelo menos 14 bytes; caso contrário, lance `ValueError`.\n- Extraia `mac_destino` e `mac_origem` em minúsculas separados por `:` (ex.: `"02:40:10:00:00:11"`).\n- Extraia `ethertype` no formato `"0x0800"` (4 dígitos hex minúsculos) e `protocolo`: `"IPv4"` (`0x0800`), `"ARP"` (`0x0806`), `"IPv6"` (`0x86dd`) ou `"desconhecido"`.\n- Calcule `tipo_destino`: `"broadcast"` (`ff:ff:ff:ff:ff:ff`), `"multicast"` (bit I/G = 1) ou `"unicast"`.\n- Calcule `origem_local` (`True` se bit U/L do MAC de origem for 1, senão `False`).\n- Calcule `payload_bytes` (`total_de_bytes - 14`) e `precisa_padding` (`True` se `payload_bytes < 46`, senão `False`).\n- Devolva um dicionário com exatamente essas 8 chaves.',
    setup: `def levantou_value_error(fn):
    try:
        fn()
        return False
    except ValueError:
        return True
`,
    starter: `def inspecionar_quadro_ethernet(quadro_hex):
    limpo = quadro_hex.replace(" ", "").replace(":", "").strip().lower()
    raw = bytes.fromhex(limpo)
    mac_destino = ":".join(f"{b:02x}" for b in raw[0:6])
    return {"mac_destino": mac_destino}


print(inspecionar_quadro_ethernet("ff ff ff ff ff ff 02 40 10 00 00 11 08 06"))
`,
    solution: `ETHERTYPES = {
    0x0800: "IPv4",
    0x0806: "ARP",
    0x86DD: "IPv6",
}


def inspecionar_quadro_ethernet(quadro_hex):
    limpo = "".join(quadro_hex.replace(":", "").split()).lower()
    if len(limpo) % 2 != 0:
        raise ValueError("hexadecimal com tamanho impar")
    try:
        raw = bytes.fromhex(limpo)
    except ValueError as exc:
        raise ValueError("hexadecimal invalido") from exc
    if len(raw) < 14:
        raise ValueError("quadro menor que 14 bytes")

    dst = raw[0:6]
    src = raw[6:12]
    et_val = (raw[12] << 8) | raw[13]

    mac_destino = ":".join(f"{b:02x}" for b in dst)
    mac_origem = ":".join(f"{b:02x}" for b in src)
    ethertype = f"0x{et_val:04x}"
    protocolo = ETHERTYPES.get(et_val, "desconhecido")

    if all(b == 0xFF for b in dst):
        tipo_destino = "broadcast"
    elif dst[0] & 1:
        tipo_destino = "multicast"
    else:
        tipo_destino = "unicast"

    origem_local = bool(src[0] & 2)
    payload_bytes = len(raw) - 14
    precisa_padding = payload_bytes < 46

    return {
        "mac_destino": mac_destino,
        "mac_origem": mac_origem,
        "ethertype": ethertype,
        "protocolo": protocolo,
        "tipo_destino": tipo_destino,
        "origem_local": origem_local,
        "payload_bytes": payload_bytes,
        "precisa_padding": precisa_padding,
    }


print(inspecionar_quadro_ethernet("ff ff ff ff ff ff 02 40 10 00 00 11 08 06"))
`,
    tests: [
      {
        name: "decodifica quadro ARP em broadcast vindo de sala (MAC local, precisa padding)",
        hint: "Bytes 0..5 são destino, 6..11 são origem e 12..13 formam `0x0806` (ARP).",
        expr: 'inspecionar_quadro_ethernet("FF FF FF FF FF FF 02 40 10 00 00 11 08 06" + " 00" * 28)',
        expect:
          "{'mac_destino': 'ff:ff:ff:ff:ff:ff', 'mac_origem': '02:40:10:00:00:11', 'ethertype': '0x0806', 'protocolo': 'ARP', 'tipo_destino': 'broadcast', 'origem_local': True, 'payload_bytes': 28, 'precisa_padding': True}",
      },
      {
        name: "decodifica quadro IPv4 unicast com 46 bytes de carga (sem padding) e MAC universal",
        hint: "Com exatamente 46 bytes de payload, `precisa_padding` deve ser `False`.",
        expr: 'inspecionar_quadro_ethernet("02:40:00:00:00:01:00:1a:2b:3c:4d:5e:08:00" + ":aa" * 46)',
        expect:
          "{'mac_destino': '02:40:00:00:00:01', 'mac_origem': '00:1a:2b:3c:4d:5e', 'ethertype': '0x0800', 'protocolo': 'IPv4', 'tipo_destino': 'unicast', 'origem_local': False, 'payload_bytes': 46, 'precisa_padding': False}",
      },
      {
        name: "identifica multicast L2 carregando IPv6 (0x86dd)",
        expr: 'inspecionar_quadro_ethernet("33 33 00 00 00 01 02 42 10 00 00 11 86 dd" + " 11" * 50)',
        expect:
          "{'mac_destino': '33:33:00:00:00:01', 'mac_origem': '02:42:10:00:00:11', 'ethertype': '0x86dd', 'protocolo': 'IPv6', 'tipo_destino': 'multicast', 'origem_local': True, 'payload_bytes': 50, 'precisa_padding': False}",
      },
      {
        name: "classifica EtherType desconhecido sem quebrar",
        expr: 'inspecionar_quadro_ethernet("02 40 10 00 00 11 02 40 00 00 00 01 88 cc")',
        expect:
          "{'mac_destino': '02:40:10:00:00:11', 'mac_origem': '02:40:00:00:00:01', 'ethertype': '0x88cc', 'protocolo': 'desconhecido', 'tipo_destino': 'unicast', 'origem_local': True, 'payload_bytes': 0, 'precisa_padding': True}",
      },
      {
        name: "recusa quadro com menos de 14 bytes",
        hint: "Verifique `len(raw) < 14` antes de fatiar o cabeçalho.",
        expr: 'levantou_value_error(lambda: inspecionar_quadro_ethernet("ff ff ff ff ff ff 02 40"))',
        expect: "True",
      },
      {
        name: "recusa texto hexadecimal inválido",
        expr: 'levantou_value_error(lambda: inspecionar_quadro_ethernet("gg ff ff ff ff ff 02 40 10 00 00 11 08 00"))',
        expect: "True",
      },
    ],
    hints: [
      "Limpe espaços, quebras de linha e `:` antes de chamar `bytes.fromhex(...)`.",
      "Combine os bytes 12 e 13 com `(raw[12] << 8) | raw[13]` para obter o EtherType numérico.",
      "Confira o limite de padding com `payload_bytes < 46` (46 exato não precisa de padding).",
    ],
    explain:
      "Esse decodificador reproduz a primeira etapa de qualquer analisador de pacotes: fatiar os 14 bytes iniciais, ler os bits de controle do MAC e identificar qual camada superior recebe o restante dos bytes.",
  },
  recap: [
    "O cabeçalho Ethernet II tem 14 bytes fixos: 6 de MAC destino, 6 de MAC origem e 2 de EtherType (`0x0800` IPv4, `0x0806` ARP, `0x86dd` IPv6).",
    "Quadros Ethernet exigem no mínimo 46 bytes de carga útil (64 bytes no fio sem preâmbulo) e terminam com 4 bytes de FCS (CRC-32).",
    "Nos 48 bits do MAC, o bit 0 (I/G) do primeiro byte diferencia unicast de multicast/broadcast, e o bit 1 (U/L) diferencia endereço de fábrica de endereço local.",
    "Endereços MAC valem apenas no enlace local: cada roteador descarta o quadro recebido e cria um quadro novo para o próximo salto.",
  ],
};
