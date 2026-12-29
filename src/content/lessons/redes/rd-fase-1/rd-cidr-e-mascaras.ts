import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "rd-cidr-e-mascaras",
  opening:
    "Na `matriz` do Contratempo, a rede da sala de aula é `10.40.10.0/24`. Um estagiário configura o novo computador de edição com `10.40.10.140/25` por engano. A máquina consegue falar com o roteador em `10.40.10.1` em parte dos testes e falha de forma estranha ao tentar acessar `10.40.10.11`. Como a operação AND com a máscara decide quem é vizinho local e como calcular qualquer sub-rede CIDR de cabeça?",
  goal: "No fim você converte qualquer prefixo `/n` em máscara decimal, calcula rede, broadcast e faixa útil inclusive nos casos `/31` e `/32`, e implementa `analisar_cidr` e `mesma_subrede` em Python puro sem `ipaddress`.",
  chapters: [
    {
      id: "notacao-prefixo-e-mascara",
      title: "Notação CIDR (/prefixo) e máscara decimal",
      covers: ["rd-cidr-e-mascaras--notacao-prefixo-e-mascara"],
      blocks: [
        {
          k: "texto",
          text: "No CIDR (Classless Inter-Domain Routing, roteamento entre domínios sem classes, padronizado na RFC 4632), um endereço IPv4 nunca anda sozinho quando se quer definir uma rede: ele vem acompanhado de um prefixo `/n`, onde `n` varia de `0` a `32`. O número `n` diz exatamente quantos bits mais à esquerda identificam a rede, enquanto os `32 - n` bits restantes à direita identificam os equipamentos (hosts) dentro dela.",
        },
        {
          k: "texto",
          text: "A máscara de sub-rede é a representação desses `n` bits em `1` seguidos por `32 - n` bits em `0`, agrupados em quatro octetos decimais. Em `/24`, os primeiros 24 bits valem `1` e os 8 últimos valem `0`, formando `255.255.255.0`. Em `/26`, dois bits extras do quarto octeto passam a `1` (`11000000` em binário = `128 + 64 = 192`), formando `255.255.255.192`. Em uma máscara válida, os bits `1` são sempre contíguos à esquerda e os bits `0` ficam todos à direita.",
        },
        {
          k: "tabela",
          caption: "Prefixos CIDR mais frequentes em redes locais e enlaces do Contratempo",
          head: ["Prefixo", "Bits de host", "Máscara decimal", "Total de endereços", "Hosts úteis"],
          rows: [
            ["`/24`", "8", "`255.255.255.0`", "256", "254"],
            ["`/25`", "7", "`255.255.255.128`", "128", "126"],
            ["`/26`", "6", "`255.255.255.192`", "64", "62"],
            ["`/27`", "5", "`255.255.255.224`", "32", "30"],
            ["`/28`", "4", "`255.255.255.240`", "16", "14"],
            ["`/30`", "2", "`255.255.255.252`", "4", "2"],
            ["`/31`", "1", "`255.255.255.254`", "2", "2 (ponto a ponto, RFC 3021)"],
            ["`/32`", "0", "`255.255.255.255`", "1", "1 (rota de host / loopback)"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cm-associar-prefixos",
            kind: "associar",
            level: "aquecimento",
            title: "Relacione o prefixo CIDR à sua máscara decimal",
            prompt: "Associe cada prefixo CIDR à máscara de sub-rede decimal correspondente.",
            pairs: [
              { left: "/25", right: "255.255.255.128" },
              { left: "/26", right: "255.255.255.192" },
              { left: "/27", right: "255.255.255.224" },
              { left: "/22", right: "255.255.252.0" },
            ],
            hints: [
              "Conte quantos bits `1` entram no octeto parcial: 1 bit = `128`, 2 bits = `192`, 3 bits = `224`, 6 bits = `252`.",
            ],
            explain:
              "Conhecer de cor os oito valores possíveis de um octeto de máscara (`128, 192, 224, 240, 248, 252, 254, 255`) dispensa tabelas e agiliza qualquer diagnóstico.",
          },
        },
      ],
    },
    {
      id: "operacao-and-e-salto-magico",
      title: "Operação AND bit a bit e o atalho do salto",
      covers: [
        "rd-cidr-e-mascaras--operacao-and-para-endereco-de-rede",
        "rd-cidr-e-mascaras--tamanho-do-bloco-e-salto-magico",
      ],
      blocks: [
        {
          k: "texto",
          text: "Para descobrir o endereço de rede ao qual um IP pertence, o roteador aplica uma operação lógica AND bit a bit entre o IP de 32 bits e a máscara de 32 bits. Onde a máscara tem `1`, o bit do IP é copiado; onde a máscara tem `0`, o bit vira `0`. Considere `10.40.10.75/26` (máscara `255.255.255.192`). Os três primeiros octetos têm máscara `255`, então continuam `10.40.10`. No quarto octeto, fazemos `75 AND 192`: em binário, `01001011 AND 11000000` resulta em `01000000`, que é `64`. Portanto, o endereço de rede é `10.40.10.64/26`.",
        },
        {
          k: "texto",
          text: "Para calcular no papel em poucos segundos sem escrever binário, existe o atalho do salto (também chamado tamanho do bloco no octeto interessante). Identifique o octeto onde a máscara não é `255` nem `0` e calcule `salto = 256 - octeto_da_mascara`. Em `/26` (`255.255.255.192`), o salto é `256 - 192 = 64`. Isso significa que os blocos `/26` começam sempre em múltiplos de 64: `0, 64, 128, 192`. Como `75` cai entre `64` e `127`, a rede é `10.40.10.64` e o próximo bloco começa em `128`.",
        },
        {
          k: "texto",
          text: "O mesmo atalho funciona quando o prefixo corta o terceiro octeto, como em `10.40.21.200/22` (máscara `255.255.252.0`). O octeto interessante é o terceiro (`252`), logo o salto é `256 - 252 = 4`. Os blocos `/22` no terceiro octeto começam em `0, 4, 8, 12, 16, 20, 24...`. Como `21` está entre `20` e `23`, a rede é `10.40.20.0/22` e termina em `10.40.23.255`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cm-quiz-alinhamento",
            kind: "quiz",
            level: "aquecimento",
            title: "Por que 10.40.10.32/26 não é um endereço de rede válido?",
            prompt:
              "Ao revisar uma documentação da `matriz`, você encontra a anotação `rede 10.40.10.32/26`. Por que `10.40.10.32` não pode ser o início de uma sub-rede `/26`?",
            options: [
              {
                text: "Porque blocos `/26` têm salto de 64 e só começam em `.0`, `.64`, `.128` ou `.192`.",
                correct: true,
                feedback:
                  "Exato: `10.40.10.32` está no meio do bloco `10.40.10.0/26` (que vai de `.0` até `.63`), logo é um endereço de host e não um endereço de rede `/26`.",
              },
              {
                text: "Porque o número 32 é reservado exclusivamente para endereços de loopback `/32`.",
                correct: false,
                feedback:
                  "O valor `.32` no quarto octeto não tem relação com o prefixo `/32`; ele é apenas um número fora do alinhamento de múltiplos de 64.",
              },
              {
                text: "Porque sub-redes dentro de `10.40.0.0/16` não aceitam prefixos maiores que `/24`.",
                correct: false,
                feedback:
                  "No CIDR qualquer bloco pode ser subdividido em `/25`, `/26`, `/27` ou até `/32`, desde que respeite o alinhamento binário.",
              },
              {
                text: "Porque `.32` é o endereço de broadcast do bloco `10.40.10.0/27`.",
                correct: false,
                feedback:
                  "O broadcast de `10.40.10.0/27` é `.31`, não `.32`; `.32` inicia um `/27`, mas não um `/26`.",
              },
            ],
            hints: ["Calcule o salto de `/26`: `256 - 192 = 64`. Quais são os múltiplos de 64?"],
            explain:
              "Todo bloco CIDR `/n` tem início alinhado a um múltiplo exato do seu tamanho; quando alguém escreve `.32/26`, o roteador zera os 6 bits de host via AND e enxerga `10.40.10.0/26`.",
          },
        },
      ],
    },
    {
      id: "rede-broadcast-e-hosts-uteis",
      title: "Endereço de rede, broadcast e contagem de hosts úteis",
      covers: ["rd-cidr-e-mascaras--rede-broadcast-e-hosts-uteis"],
      blocks: [
        {
          k: "texto",
          text: "Em qualquer sub-rede comum com prefixo `n <= 30`, o bloco possui `2^(32 - n)` endereços no total. Antes de atribuir IPs em uma sala do Contratempo, sempre separe mentalmente os quatro marcos do bloco: o endereço de rede (primeiro), o primeiro endereço útil (costuma ser usado pelo gateway padrão da VLAN), o último endereço útil e o broadcast dirigido (último). O primeiro endereço (todos os bits de host em `0`) é o endereço de rede, que identifica o segmento nas tabelas de roteamento. O último endereço (todos os bits de host em `1`, ou um número antes da próxima sub-rede) é o endereço de broadcast dirigido daquela sub-rede. Como esses dois extremos são reservados, sobram `2^(32 - n) - 2` endereços úteis para atribuir a interfaces de equipamentos e ao gateway.",
        },
        {
          k: "texto",
          text: "Voltando ao bloco `10.40.10.64/26`: como `32 - 26 = 6`, há `2^6 = 64` endereços no total e `64 - 2 = 62` endereços úteis. A rede é `10.40.10.64`, o primeiro útil é `10.40.10.65`, o último útil é `10.40.10.126` e o broadcast é `10.40.10.127`. Em um `/27` (`32 - 27 = 5`), há `2^5 = 32` endereços no total e `30` endereços úteis.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cm-hosts-uteis-27",
            kind: "numero",
            level: "aquecimento",
            title: "Quantos hosts úteis cabem em um /27?",
            prompt:
              "Uma sala técnica da `olaria` recebeu a sub-rede `10.41.30.0/27`. Descontando o endereço de rede e o endereço de broadcast, quantos endereços IPv4 úteis existem nesse bloco?",
            answer: 30,
            tolerance: 0,
            unit: "endereços",
            hints: [
              "Em `/27`, restam `32 - 27 = 5` bits para hosts (`2^5 = 32` endereços no total).",
              "Subtraia 2 (rede e broadcast) de 32.",
            ],
            explain:
              "Um `/27` tem 32 endereços (`.0` a `.31`), sendo `.0` a rede, `.31` o broadcast e `.1` a `.30` os 30 endereços atribuíveis (incluindo o gateway).",
          },
        },
      ],
    },
    {
      id: "casos-especiais-31-e-32",
      title: "Os casos especiais /31 (RFC 3021) e /32",
      covers: [
        "rd-cidr-e-mascaras--caso-especial-barra-31",
        "rd-cidr-e-mascaras--caso-especial-barra-32",
      ],
      blocks: [
        {
          k: "texto",
          text: "A fórmula `2^(32 - n) - 2` quebra quando `n = 31` ou `n = 32`, pois daria `0` e `-1`. A engenharia de redes trata esses dois prefixos como casos especiais muito úteis no dia a dia. Para enlaces ponto a ponto entre dois roteadores, antigamente usava-se `/30` (4 endereços para aproveitar apenas 2, desperdiçando metade). A RFC 3021 padronizou o uso de `/31` nesses enlaces: como só existem duas pontas ligadas diretamente, não há necessidade de endereço de rede nem broadcast separados, e ambos os endereços são utilizáveis.",
        },
        {
          k: "texto",
          text: "No anel óptico do Contratempo, todos os enlaces entre roteadores usam `/31`: `matriz`-`olaria` usa `10.40.254.0/31` (`.0` na `matriz` e `.1` na `olaria`), `matriz`-`farol` usa `10.40.254.2/31` (`.2` e `.3`) e `olaria`-`farol` usa `10.40.254.4/31` (`.4` e `.5`). Assim, seis interfaces de roteadores consomem apenas 6 endereços em vez de 12.",
        },
        {
          k: "texto",
          text: "Já o prefixo `/32` (`255.255.255.255`) fixa todos os 32 bits e representa exatamente um único equipamento (rota de host). Ele não possui broadcast e tem 1 endereço útil: o próprio IP. No Contratempo, os roteadores usam interfaces virtuais loopback `/32` (`10.40.255.1/32` na `matriz`, `10.41.255.1/32` na `olaria` e `10.42.255.1/32` no `farol`) para manter um endereço estável de gerência e roteamento que nunca cai quando um cabo físico desconecta.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cm-lacunas-barra-31-32",
            kind: "lacunas",
            level: "pratica",
            title: "Regras dos prefixos /31 e /32 no Contratempo",
            prompt: "Preencha os números exatos sobre os casos especiais de sub-rede.",
            lang: "texto",
            template:
              "1. Segundo a RFC 3021, um enlace ponto a ponto /31 oferece {{1}} enderecos uteis (ambos os extremos do par).\n2. Na mascara decimal de um /31, o quarto octeto vale {{2}}.\n3. Um prefixo /32 representa exatamente {{3}} unico equipamento e tem quarto octeto igual a {{4}} na mascara.",
            blanks: [
              { accept: ["2"] },
              { accept: ["254"] },
              { accept: ["1"] },
              { accept: ["255"] },
            ],
            hints: [
              "Em `/31`, falta apenas 1 bit para completar 32 (`255 - 1 = 254`).",
              "Em `/32`, todos os 32 bits estão em `1` (`255.255.255.255`).",
            ],
            explain:
              "Usar `/31` em enlaces ponto a ponto economiza 50 por cento de espaço frente a `/30`, e `/32` dá precisão absoluta para loopbacks e regras de rota ou firewall.",
          },
        },
      ],
    },
    {
      id: "teste-de-mesma-subrede",
      title: "Como o host decide se o destino está na mesma sub-rede",
      covers: ["rd-cidr-e-mascaras--teste-de-mesma-sub-rede"],
      blocks: [
        {
          k: "texto",
          text: "Antes de enviar qualquer pacote IPv4, o computador de origem precisa responder uma pergunta simples: o destino está na minha rede local ou preciso entregar o pacote ao meu gateway padrão? Para decidir, ele aplica a PRÓPRIA máscara tanto ao próprio IP quanto ao IP de destino usando AND bit a bit. Se os dois endereços de rede resultantes forem iguais, o destino é considerado local (entrega direta em L2 via ARP); se forem diferentes, o pacote é encaminhado ao gateway padrão.",
        },
        {
          k: "texto",
          text: "Veja o estrago do erro de máscara da abertura da aula: `sala` tem `10.40.10.11/24` e o computador de edição recebeu por engano `10.40.10.140/25`. Quando `sala` quer falar com `10.40.10.140`, aplica `/24` nos dois IPs, obtém `10.40.10.0` em ambos e acha que o vizinho é local. Mas quando `10.40.10.140/25` tenta responder para `10.40.10.11`, aplica `/25` (`255.255.255.128`) nos dois: o seu próprio endereço cai em `10.40.10.128/25`, enquanto `10.40.10.11` cai em `10.40.10.0/25`. O computador de edição conclui que `sala` está em outra rede e tenta mandar a resposta ao gateway, quebrando a comunicação simétrica.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cm-mesma-subrede",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Teste de mesma sub-rede usando apenas bits",
            prompt:
              "Escreva `mesma_subrede(ip1, ip2, prefixo)` em Python puro (SEM importar `ipaddress`) para verificar se `ip1` e `ip2` pertencem à mesma sub-rede sob o inteiro `prefixo` (`0 <= prefixo <= 32`):\n- Converta cada IPv4 `a.b.c.d` para um inteiro de 32 bits com deslocamento de bits.\n- Construa a máscara de 32 bits para `prefixo` (atenção ao caso `prefixo == 0`, onde a máscara é `0`).\n- Devolva `True` se `(ip1_int & mascara) == (ip2_int & mascara)`, senão `False`.\n- Se `prefixo` estiver fora de `0..32` ou algum IP for inválido, lance `ValueError`.",
            setup: `def levantou_value_error(fn):
    try:
        fn()
        return False
    except ValueError:
        return True
`,
            starter: `def mesma_subrede(ip1, ip2, prefixo):
    # Converta ip1 e ip2 para inteiros de 32 bits e compare com AND da mascara
    return ip1.split(".")[:3] == ip2.split(".")[:3]


print(mesma_subrede("10.40.10.11", "10.40.10.140", 24))
`,
            solution: `def _ip_para_int(ip):
    partes = ip.strip().split(".")
    if len(partes) != 4:
        raise ValueError("IPv4 invalido")
    valor = 0
    for p in partes:
        try:
            octeto = int(p)
        except ValueError as exc:
            raise ValueError("octeto invalido") from exc
        if octeto < 0 or octeto > 255:
            raise ValueError("octeto fora de 0..255")
        valor = (valor << 8) | octeto
    return valor


def mesma_subrede(ip1, ip2, prefixo):
    if not isinstance(prefixo, int) or isinstance(prefixo, bool) or not (0 <= prefixo <= 32):
        raise ValueError("prefixo fora de 0..32")
    n1 = _ip_para_int(ip1)
    n2 = _ip_para_int(ip2)
    mascara = 0 if prefixo == 0 else ((0xFFFFFFFF << (32 - prefixo)) & 0xFFFFFFFF)
    return (n1 & mascara) == (n2 & mascara)


print(mesma_subrede("10.40.10.11", "10.40.10.140", 24))
`,
            tests: [
              {
                name: "10.40.10.11 e 10.40.10.140 estão na mesma /24, mas em /25 diferentes",
                hint: "Em `/25`, `.11` fica em `.0/25` e `.140` fica em `.128/25`.",
                expr: '[mesma_subrede("10.40.10.11", "10.40.10.140", 24), mesma_subrede("10.40.10.11", "10.40.10.140", 25)]',
                expect: "[True, False]",
              },
              {
                name: "funciona atravessando o terceiro octeto (/22)",
                expr: '[mesma_subrede("10.40.20.5", "10.40.23.250", 22), mesma_subrede("10.40.20.5", "10.40.24.1", 22)]',
                expect: "[True, False]",
              },
              {
                name: "trata /0 (todos na mesma rede) e /32 (só IPs idênticos)",
                hint: "Com `prefixo == 0`, a máscara deve ser `0`, não `0xFFFFFFFF`.",
                expr: '[mesma_subrede("10.40.10.11", "203.0.113.5", 0), mesma_subrede("10.40.10.11", "10.40.10.12", 32), mesma_subrede("10.40.10.11", "10.40.10.11", 32)]',
                expect: "[True, False, True]",
              },
              {
                name: "recusa prefixo fora de 0..32 e IP inválido",
                expr: '[levantou_value_error(lambda: mesma_subrede("10.40.10.11", "10.40.10.12", 33)), levantou_value_error(lambda: mesma_subrede("10.40.999.1", "10.40.10.12", 24))]',
                expect: "[True, True]",
              },
            ],
            hints: [
              "Para converter `a.b.c.d` em 32 bits: `(a << 24) | (b << 16) | (c << 8) | d`.",
              "A máscara de `prefixo` bits (para `prefixo > 0`) é `(0xFFFFFFFF << (32 - prefixo)) & 0xFFFFFFFF`.",
            ],
            explain:
              "Com uma única operação `(n1 & mascara) == (n2 & mascara)` você reproduz exatamente a decisão que o kernel do sistema operacional toma antes de enviar cada pacote IPv4.",
          },
        },
      ],
    },
    {
      id: "supernetting-e-conferencia",
      title: "Sumarização (supernetting) e conferência com Python",
      covers: [
        "rd-cidr-e-mascaras--supernetting-e-sumarizacao",
        "rd-cidr-e-mascaras--conferencia-com-python",
      ],
      blocks: [
        {
          k: "texto",
          text: "Supernetting (agregação ou sumarização de rotas) faz o caminho inverso da divisão em sub-redes: junta vários blocos menores, contíguos e alinhados, em um único prefixo mais curto para reduzir o tamanho das tabelas de roteamento. Por exemplo, `10.40.0.0/24`, `10.40.1.0/24`, `10.40.2.0/24` e `10.40.3.0/24` compartilham exatamente os mesmos 22 primeiros bits e podem ser anunciados como uma única rota `10.40.0.0/22`.",
        },
        {
          k: "texto",
          text: "O cuidado fundamental na sumarização é o alinhamento binário. Os blocos `10.40.1.0/24` e `10.40.2.0/24` são contíguos (vizinhos), mas NÃO podem ser resumidos em um único `/23`: um `/23` tem salto de 2 no terceiro octeto começando em número par (`0-1`, `2-3`, `4-5`). Tentar englobar `.1` e `.2` obriga a subir para `10.40.0.0/22`, que incluiria também `.0` e `.3` (talvez pertencentes a outro roteador).",
        },
        {
          k: "texto",
          text: "No estudo diário, resolva primeiro no papel usando o atalho do salto e depois confira no terminal com o módulo padrão `ipaddress` do Python, por exemplo rodando `python3 -c \"import ipaddress as i; n=i.ip_network('10.40.10.75/26', strict=False); print(n, n.broadcast_address)\"`. A biblioteca serve para auditar seu raciocínio, nunca para substituir o domínio dos bits. No desafio abaixo, você vai construir sua própria versão em Python puro, e no próximo tópico aplicaremos esse cálculo no planejamento multi-unidades com VLSM.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cm-quiz-sumarizacao",
            kind: "quiz",
            level: "pratica",
            title: "Quando dois blocos /24 viram um /23 exato?",
            prompt:
              "Um roteador da `matriz` precisa resumir exatamente dois blocos `/24` em um único `/23`, sem englobar nenhum bloco extra. Qual par abaixo permite essa sumarização exata?",
            options: [
              {
                text: "`10.40.4.0/24` e `10.40.5.0/24`, resumidos em `10.40.4.0/23`.",
                correct: true,
                feedback:
                  "Correto: `4` é múltiplo de 2 (alinhamento do `/23`), então `10.40.4.0/23` cobre exatamente `.4.0/24` e `.5.0/24`.",
              },
              {
                text: "`10.40.1.0/24` e `10.40.2.0/24`, resumidos em `10.40.1.0/23`.",
                correct: false,
                feedback:
                  "`10.40.1.0/23` não é alinhado: um `/23` só começa em terceiro octeto par (`.0`, `.2`, `.4`...).",
              },
              {
                text: "`10.40.3.0/24` e `10.40.4.0/24`, resumidos em `10.40.3.0/23`.",
                correct: false,
                feedback:
                  "`.3` e `.4` cruzam a fronteira entre `10.40.2.0/23` e `10.40.4.0/23`; para juntá-los seria preciso um `/21`.",
              },
              {
                text: "`10.40.2.0/24` e `10.40.4.0/24`, resumidos em `10.40.2.0/23`.",
                correct: false,
                feedback:
                  "Os dois blocos não são contíguos: `10.40.2.0/23` cobre `.2` e `.3`, deixando `.4` de fora.",
              },
            ],
            hints: [
              "O salto de `/23` no terceiro octeto é `256 - 254 = 2`, logo o primeiro bloco do par precisa ser par e o segundo precisa ser o próximo número consecutivo.",
            ],
            explain:
              "Conferir alinhamento e contiguidade antes de sumarizar evita que um roteador anuncie por engano redes que não lhe pertencem.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cm-prever-mascara-and",
            kind: "prever",
            lang: "python",
            level: "pratica",
            title: "Preveja o cálculo de rede e broadcast via bits",
            prompt:
              "Observe o trecho em Python abaixo calculando rede e broadcast de `10.40.10.138/27` apenas com operações bit a bit e preveja exatamente a saída.",
            code: `ip = (10 << 24) | (40 << 16) | (10 << 8) | 138
mascara = (0xFFFFFFFF << (32 - 27)) & 0xFFFFFFFF
rede = ip & mascara
broadcast = rede | (~mascara & 0xFFFFFFFF)
fmt = lambda v: f"{(v >> 24) & 255}.{(v >> 16) & 255}.{(v >> 8) & 255}.{v & 255}"
print(fmt(rede), fmt(broadcast))
`,
            accept: ["10.40.10.128 10.40.10.159"],
            hints: [
              "Em `/27`, o salto é `256 - 224 = 32`: os blocos começam em `0, 32, 64, 96, 128, 160`.",
              "`138` cai no bloco de `128` até `159`.",
            ],
            explain:
              "Aplicar `ip & mascara` zera os bits de host para achar a rede, e `rede | (~mascara & 0xFFFFFFFF)` liga todos os bits de host para achar o broadcast.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "rd-cm-analisar-cidr",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Calculadora CIDR completa sem usar ipaddress",
    prompt:
      'Implemente `analisar_cidr(cidr)` em Python puro (SEM importar `ipaddress`) recebendo um texto como `"10.40.10.75/26"` e devolvendo um dicionário com:\n- `rede`: endereço de rede em decimal pontuado\n- `mascara`: máscara decimal pontuada\n- `broadcast`: endereço de broadcast em decimal pontuado, ou `None` quando o prefixo for `/31` ou `/32`\n- `primeiro_util` e `ultimo_util`: primeiro e último IP atribuível\n  - Para `n <= 30`: `rede + 1` até `broadcast - 1`, `hosts_uteis = total_enderecos - 2`\n  - Para `/31` (RFC 3021): ambos os endereços do par (`rede` e `rede + 1`), `hosts_uteis = 2`, `broadcast = None`\n  - Para `/32`: o próprio endereço (`rede` e `rede`), `hosts_uteis = 1`, `broadcast = None`\n- `total_enderecos`: `2 ** (32 - prefixo)`\n- `hosts_uteis`: quantidade de endereços atribuíveis\n- Se a entrada não estiver no formato `a.b.c.d/n` com octetos `0..255` e prefixo `0..32`, lance `ValueError`.',
    setup: `def levantou_value_error(fn):
    try:
        fn()
        return False
    except ValueError:
        return True
`,
    starter: `def analisar_cidr(cidr):
    ip_txt, pref_txt = cidr.split("/")
    prefixo = int(pref_txt)
    return {"rede": ip_txt, "mascara": "255.255.255.0"}


print(analisar_cidr("10.40.10.75/26"))
`,
    solution: `def _ip_para_int(ip):
    partes = ip.strip().split(".")
    if len(partes) != 4:
        raise ValueError("IPv4 invalido")
    valor = 0
    for p in partes:
        try:
            octeto = int(p)
        except ValueError as exc:
            raise ValueError("octeto invalido") from exc
        if octeto < 0 or octeto > 255:
            raise ValueError("octeto fora de 0..255")
        valor = (valor << 8) | octeto
    return valor


def _int_para_ip(v):
    return f"{(v >> 24) & 255}.{(v >> 16) & 255}.{(v >> 8) & 255}.{v & 255}"


def analisar_cidr(cidr):
    if "/" not in cidr:
        raise ValueError("formato esperado ip/prefixo")
    partes = cidr.strip().split("/")
    if len(partes) != 2:
        raise ValueError("formato esperado ip/prefixo")
    ip_int = _ip_para_int(partes[0])
    try:
        prefixo = int(partes[1])
    except ValueError as exc:
        raise ValueError("prefixo invalido") from exc
    if not (0 <= prefixo <= 32):
        raise ValueError("prefixo fora de 0..32")

    mascara = 0 if prefixo == 0 else ((0xFFFFFFFF << (32 - prefixo)) & 0xFFFFFFFF)
    rede_int = ip_int & mascara
    total = 1 << (32 - prefixo)

    if prefixo == 32:
        broadcast = None
        primeiro = _int_para_ip(rede_int)
        ultimo = _int_para_ip(rede_int)
        uteis = 1
    elif prefixo == 31:
        broadcast = None
        primeiro = _int_para_ip(rede_int)
        ultimo = _int_para_ip(rede_int + 1)
        uteis = 2
    else:
        bcast_int = rede_int | (~mascara & 0xFFFFFFFF)
        broadcast = _int_para_ip(bcast_int)
        primeiro = _int_para_ip(rede_int + 1)
        ultimo = _int_para_ip(bcast_int - 1)
        uteis = total - 2

    return {
        "rede": _int_para_ip(rede_int),
        "mascara": _int_para_ip(mascara),
        "broadcast": broadcast,
        "primeiro_util": primeiro,
        "ultimo_util": ultimo,
        "total_enderecos": total,
        "hosts_uteis": uteis,
    }


print(analisar_cidr("10.40.10.75/26"))
`,
    tests: [
      {
        name: "calcula corretamente sub-rede /26 a partir de IP interno 10.40.10.75/26",
        hint: "Aplique AND da máscara para achar `10.40.10.64`, com broadcast `.127` e 62 úteis.",
        expr: 'analisar_cidr("10.40.10.75/26")',
        expect:
          "{'rede': '10.40.10.64', 'mascara': '255.255.255.192', 'broadcast': '10.40.10.127', 'primeiro_util': '10.40.10.65', 'ultimo_util': '10.40.10.126', 'total_enderecos': 64, 'hosts_uteis': 62}",
      },
      {
        name: "cruza o terceiro octeto em 10.40.21.200/22",
        expr: 'analisar_cidr("10.40.21.200/22")',
        expect:
          "{'rede': '10.40.20.0', 'mascara': '255.255.252.0', 'broadcast': '10.40.23.255', 'primeiro_util': '10.40.20.1', 'ultimo_util': '10.40.23.254', 'total_enderecos': 1024, 'hosts_uteis': 1022}",
      },
      {
        name: "trata enlace ponto a ponto /31 segundo a RFC 3021",
        hint: "Em `/31`, `broadcast` é `None`, `hosts_uteis` é `2` e ambos `.2` e `.3` são atribuíveis.",
        expr: 'analisar_cidr("10.40.254.3/31")',
        expect:
          "{'rede': '10.40.254.2', 'mascara': '255.255.255.254', 'broadcast': None, 'primeiro_util': '10.40.254.2', 'ultimo_util': '10.40.254.3', 'total_enderecos': 2, 'hosts_uteis': 2}",
      },
      {
        name: "trata rota de host /32 (loopback da matriz)",
        hint: "Em `/32`, `broadcast` é `None`, `hosts_uteis` é `1` e primeiro e último úteis coincidem com a rede.",
        expr: 'analisar_cidr("10.40.255.1/32")',
        expect:
          "{'rede': '10.40.255.1', 'mascara': '255.255.255.255', 'broadcast': None, 'primeiro_util': '10.40.255.1', 'ultimo_util': '10.40.255.1', 'total_enderecos': 1, 'hosts_uteis': 1}",
      },
      {
        name: "recusa entrada sem barra ou prefixo inválido com ValueError",
        expr: '[levantou_value_error(lambda: analisar_cidr("10.40.10.1")), levantou_value_error(lambda: analisar_cidr("10.40.10.1/33"))]',
        expect: "[True, True]",
      },
    ],
    hints: [
      "Represente o IPv4 como inteiro de 32 bits para que `+ 1`, `- 1`, `&` e `|` funcionem direto, mesmo cruzando octetos.",
      "Separe explicitamente `if prefixo == 32`, `elif prefixo == 31` e `else` para `<= 30`.",
    ],
    explain:
      "Implementar o cálculo CIDR na mão com inteiros de 32 bits elimina qualquer mistério sobre máscaras, alinhamento e os casos especiais `/31` e `/32`.",
  },
  recap: [
    "Na notação CIDR `/n`, os `n` bits mais à esquerda definem a rede e os `32 - n` bits restantes definem os hosts.",
    "O endereço de rede nasce de `IP AND máscara`, e o salto no octeto interessante é `256 - octeto_da_mascara`.",
    "Em prefixos `/0` a `/30` há `2^(32 - n) - 2` hosts úteis; `/31` (RFC 3021) oferece 2 endereços úteis em enlaces ponto a ponto e `/32` representa um único host.",
    "Cada máquina testa se o destino é local aplicando a PRÓPRIA máscara ao próprio IP e ao IP de destino.",
    "Sumarizar blocos exige contiguidade e alinhamento binário exato.",
  ],
};
