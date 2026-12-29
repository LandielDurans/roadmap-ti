import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "rd-decisao-de-encaminhamento",
  opening:
    "Na tabela de rotas do roteador `matriz` do Contratempo existem três entradas que casam com o IP de `piano` (`10.42.10.11`): `0.0.0.0/0` com métrica 5, `10.42.0.0/16` com métrica 10 e `10.42.10.0/24` com métrica 500. Qual delas vence na hora de encaminhar o pacote e por quê? Tudo o que você estudou no Quadro 1 (Ethernet, IPv4, CIDR, ARP e ICMP) converge nesta decisão repetida milhões de vezes por segundo em cada roteador.",
  goal: "No fim você aplica Longest Prefix Match (LPM) com desempate por métrica, rastreia MACs, IPs e TTL salto a salto e implementa o motor de encaminhamento `encaminhar_pacote(tabela_rotas, pacote)` em Python.",
  chapters: [
    {
      id: "estrutura-fib-e-tipos-de-rota",
      title: "Anatomia da FIB: rotas conectadas, next-hop e 0.0.0.0/0",
      covers: [
        "rd-decisao-de-encaminhamento--estrutura-da-fib",
        "rd-decisao-de-encaminhamento--conectada-next-hop-e-padrao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Em redes maiores, você ouvirá falar de duas tabelas: a RIB (Routing Information Base), mantida pela CPU com todas as rotas candidatas aprendidas de várias fontes, e a FIB (Forwarding Information Base), versão enxuta e otimizada com apenas as rotas vencedoras gravadas para consulta ultrarrápida. No plano de dados de um roteador, a tabela consultada para cada pacote IPv4 chama-se FIB (Forwarding Information Base, base de informações de encaminhamento). Cada linha da FIB associa um prefixo CIDR de destino (rede + máscara) a uma instrução de saída: entregar diretamente em uma interface local (quando a rede está conectada ao roteador) ou enviar ao IP de um roteador vizinho alcançável naquela interface (`next-hop`, próximo salto), acompanhados de uma métrica numérica.",
        },
        {
          k: "texto",
          text: "Três categorias fundamentais compõem a FIB de qualquer roteador do Contratempo:",
        },
        {
          k: "lista",
          items: [
            "Rotas conectadas: criadas automaticamente pelo sistema quando você atribui um IP a uma interface ativa (`UP`). Na `matriz`, configurar `10.40.10.1/24` em `eth2` instala a rota conectada `10.40.10.0/24 dev eth2` sem `next-hop` (entrega direta via ARP).",
            "Rotas via next-hop: apontam para redes que ficam atrás de outro roteador vizinho, como `10.42.0.0/16 via 10.40.254.3 dev eth3` (enviando o pacote ao roteador `farol` pelo enlace `/31`).",
            "Rota padrão `0.0.0.0/0`: prefixo de comprimento zero, que casa com absolutamente qualquer endereço IPv4 quando nenhuma rota mais específica existir. É o caminho de último recurso rumo à internet (por exemplo `0.0.0.0/0 via 198.51.100.0 dev eth0`).",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-de-associar-tipos-rota",
            kind: "associar",
            level: "aquecimento",
            title: "Tipos de entrada na tabela FIB",
            prompt:
              "Relacione cada tipo de entrada da tabela de encaminhamento ao seu comportamento prático.",
            pairs: [
              {
                left: "Rota conectada (sem next-hop)",
                right: "Entrega direta na interface local após resolver o MAC do destino por ARP",
              },
              {
                left: "Rota via next-hop",
                right: "Encaminha o pacote ao roteador vizinho indicado no enlace adjacente",
              },
              {
                left: "Rota padrão 0.0.0.0/0",
                right: "Casa com qualquer IPv4 quando nenhuma entrada mais específica vence",
              },
              {
                left: "Rota de host /32",
                right:
                  "Aponta especificamente para um único equipamento com máxima prioridade de prefixo",
              },
            ],
            hints: [
              "Compare o comprimento do prefixo (`/0` versus `/32`) e a presença ou ausência de `next-hop`.",
            ],
            explain:
              "Distinguir entrega direta (conectada), envio ao próximo salto (`via`) e rota padrão (`0.0.0.0/0`) torna transparente qualquer saída de `ip route`.",
          },
        },
      ],
    },
    {
      id: "longest-prefix-match-e-desempate",
      title: "Longest Prefix Match (LPM), desempate por métrica e descarte",
      covers: [
        "rd-decisao-de-encaminhamento--longest-prefix-match",
        "rd-decisao-de-encaminhamento--desempate-e-descarte",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quando um pacote chega ao roteador `matriz` com destino `10.42.10.11`, várias linhas da FIB podem casar com esse IP ao mesmo tempo: `0.0.0.0/0` casa (0 bits), `10.42.0.0/16` casa (16 bits) e `10.42.10.0/24` casa (24 bits). Qual delas o roteador escolhe? A regra absoluta da internet, descrita na RFC 1812, chama-se LPM (Longest Prefix Match, casamento pelo prefixo mais longo): vence SEMPRE a rota com o MAIOR comprimento de prefixo `/n` (máscara mais específica), independentemente da ordem na tabela e independentemente da métrica.",
        },
        {
          k: "texto",
          text: "Portanto, no exemplo da abertura, `10.42.10.0/24` com métrica 500 SEMPRE vence `10.42.0.0/16` com métrica 10 e `0.0.0.0/0` com métrica 5. A métrica só entra em cena como critério de desempate quando duas rotas possuem EXATAMENTE o mesmo prefixo e a mesma máscara (por exemplo, duas entradas `10.42.10.0/24` aprendidas pela mesma origem; entre fontes diferentes como rota estática versus OSPF, compara-se primeiro a distância administrativa, tema do Quadro 6). Quando duas rotas empatam no mesmo prefixo, vence a de MENOR métrica.",
        },
        {
          k: "texto",
          text: "E se nenhuma entrada da FIB casar com o destino, nem mesmo `0.0.0.0/0`? O roteador não inventa um caminho: ele descarta o pacote imediatamente e costuma devolver à origem uma mensagem ICMP Tipo 3 Código 0 (Network Unreachable).",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-de-quiz-lpm-vs-metrica",
            kind: "quiz",
            level: "aquecimento",
            title: "Prefixo mais longo versus métrica menor",
            prompt:
              "A FIB do roteador `matriz` contém `10.42.0.0/16 via 10.40.254.3 dev eth3 metric 10` e `10.42.10.0/24 via 10.40.254.1 dev eth1 metric 500`. Por qual interface sai um pacote destinado a `10.42.10.11`?",
            options: [
              {
                text: "Por `eth1`, pois `/24` é mais específico que `/16` no LPM.",
                correct: true,
                feedback:
                  "Exato: o Longest Prefix Match tem prioridade absoluta sobre a métrica. `/24` casa 24 bits contra 16 bits de `/16`.",
              },
              {
                text: "Por `eth3`, porque a métrica 10 é muito menor do que a métrica 500.",
                correct: false,
                feedback:
                  "A métrica só desempata rotas com exatamente o mesmo prefixo (por exemplo, dois `/24` iguais), nunca vence um prefixo mais longo.",
              },
              {
                text: "Pelas duas interfaces ao mesmo tempo em balanceamento de carga.",
                correct: false,
                feedback:
                  "Balanceamento ECMP exige rotas empatadas no mesmo prefixo e mesma métrica, o que não acontece entre `/16` e `/24`.",
              },
              {
                text: "O pacote é descartado por conflito entre duas rotas sobrepostas.",
                correct: false,
                feedback:
                  "Prefixos sobrepostos de tamanhos diferentes são totalmente normais em FIBs e são resolvidos de forma determinística pelo LPM.",
              },
            ],
            hints: [
              "Compare primeiro quantos bits cada rota casa (`/24` versus `/16`); só olhe a métrica em empate exato.",
            ],
            explain:
              "LPM permite anunciar um bloco resumido `10.42.0.0/16` para toda a unidade `farol` e ainda desviar uma sub-rede específica (`10.42.10.0/24`) ou um único host (`/32`) por outro caminho.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-de-selecionar-rota-lpm",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Implemente o algoritmo Longest Prefix Match com desempate",
            prompt:
              'Complete `escolher_rota(tabela_rotas, destino_ip)` em Python:\n- Cada rota em `tabela_rotas` é um dicionário com `"prefixo"` (str CIDR, ex.: `"10.42.0.0/16"`), `"interface"` (str), `"next_hop"` (str ou `None` se conectada) e `"metrica"` (int).\n- Filtre todas as rotas cujo prefixo contém `destino_ip`.\n- Se nenhuma rota casar, devolva `None`.\n- Entre as rotas que casam, escolha a de MAIOR comprimento de prefixo (`prefixlen`); em caso de empate no comprimento de prefixo, escolha a de MENOR `metrica`.\n- Devolva o dicionário da rota vencedora.',
            starter: `import ipaddress


def escolher_rota(tabela_rotas, destino_ip):
    destino = ipaddress.IPv4Address(destino_ip)
    for rota in tabela_rotas:
        if destino in ipaddress.IPv4Network(rota["prefixo"], strict=False):
            return rota
    return None


rotas = [
    {"prefixo": "0.0.0.0/0", "interface": "eth0", "next_hop": "198.51.100.0", "metrica": 10},
    {"prefixo": "10.42.0.0/16", "interface": "eth3", "next_hop": "10.40.254.3", "metrica": 10},
]
print(escolher_rota(rotas, "10.42.10.11"))
`,
            solution: `import ipaddress


def escolher_rota(tabela_rotas, destino_ip):
    destino = ipaddress.IPv4Address(destino_ip)
    candidatas = []
    for rota in tabela_rotas:
        rede = ipaddress.IPv4Network(rota["prefixo"], strict=False)
        if destino in rede:
            candidatas.append((rede.prefixlen, rota))
    if not candidatas:
        return None
    candidatas.sort(key=lambda item: (-item[0], item[1]["metrica"]))
    return candidatas[0][1]


rotas = [
    {"prefixo": "0.0.0.0/0", "interface": "eth0", "next_hop": "198.51.100.0", "metrica": 10},
    {"prefixo": "10.42.0.0/16", "interface": "eth3", "next_hop": "10.40.254.3", "metrica": 10},
]
print(escolher_rota(rotas, "10.42.10.11"))
`,
            tests: [
              {
                name: "escolhe /24 mesmo com métrica maior e aparecendo depois de /16 e /0",
                hint: "Ordene por `(-prefixlen, metrica)` em vez de devolver a primeira rota que casou.",
                expr: 'escolher_rota([{"prefixo": "0.0.0.0/0", "interface": "eth0", "next_hop": "198.51.100.0", "metrica": 5}, {"prefixo": "10.42.0.0/16", "interface": "eth3", "next_hop": "10.40.254.3", "metrica": 10}, {"prefixo": "10.42.10.0/24", "interface": "eth1", "next_hop": "10.40.254.1", "metrica": 500}], "10.42.10.11")["interface"]',
                expect: "'eth1'",
              },
              {
                name: "desempata rotas de mesmo prefixo pela menor métrica",
                expr: 'escolher_rota([{"prefixo": "10.42.10.0/24", "interface": "eth1", "next_hop": "10.40.254.1", "metrica": 100}, {"prefixo": "10.42.10.0/24", "interface": "eth3", "next_hop": "10.40.254.3", "metrica": 20}], "10.42.10.11")["interface"]',
                expect: "'eth3'",
              },
              {
                name: "cai na rota padrão 0.0.0.0/0 para destino externo RFC 5737",
                expr: 'escolher_rota([{"prefixo": "10.40.0.0/16", "interface": "eth2", "next_hop": None, "metrica": 0}, {"prefixo": "0.0.0.0/0", "interface": "eth0", "next_hop": "198.51.100.0", "metrica": 100}], "203.0.113.50")["interface"]',
                expect: "'eth0'",
              },
              {
                name: "devolve None quando nenhuma rota casa e não existe 0.0.0.0/0",
                expr: 'escolher_rota([{"prefixo": "10.40.0.0/16", "interface": "eth2", "next_hop": None, "metrica": 0}], "203.0.113.50")',
                expect: "None",
              },
            ],
            hints: [
              "Colete todas as rotas que casam com `destino in rede` antes de escolher a vencedora.",
              'Use `key=lambda item: (-item[0], item[1]["metrica"])` para maximizar `prefixlen` e minimizar `metrica`.',
            ],
            explain:
              "Com duas linhas de ordenação (`-prefixlen`, `metrica`) você reproduz com exatidão a consulta de encaminhamento de um roteador IPv4.",
          },
        },
      ],
    },
    {
      id: "leitura-de-ip-route-no-linux",
      title: "Consultando a FIB real com ip route e ip route get",
      covers: ["rd-decisao-de-encaminhamento--leitura-de-ip-route"],
      blocks: [
        {
          k: "texto",
          text: "Em um roteador Linux ou contêiner FRR do Contratempo, `ip route show` exibe toda a tabela FIB ativa (aviso de sistema: `ip route` é comando de Linux; no Windows PowerShell ou CMD use `Get-NetRoute` ou `route print`). Cada linha traz informações preciosas: `default` representa `0.0.0.0/0`, `via <ip>` indica o endereço do próximo salto (`next-hop`), `dev <iface>` mostra por qual placa física ou lógica o pacote sai, `proto kernel` marca rotas conectadas criadas automaticamente pelo sistema e `metric <n>` informa o peso usado para desempate em prefixos idênticos.",
        },
        {
          k: "texto",
          text: "Quando a tabela cresce para dezenas de rotas sobrepostas, fazer LPM no olho aumenta a chance de engano sob pressão. Por isso, o comando `ip route get <ip>` é a ferramenta mais direta do operador: ele consulta a mesma lógica interna do kernel e imprime exatamente a interface de saída, o próximo salto e o IP de origem selecionados para aquele destino específico, sem enviar nenhum pacote pela rede.",
        },
        {
          k: "terminal",
          title: "Consultando a FIB do roteador matriz no Linux",
          lines: [
            { cmd: "ip route show" },
            { out: "default via 198.51.100.0 dev eth0 metric 100" },
            { out: "10.40.10.0/24 dev eth2 proto kernel scope link src 10.40.10.1" },
            { out: "10.42.0.0/16 via 10.40.254.3 dev eth3 metric 10" },
            { cmd: "ip route get 10.42.10.11" },
            { out: "10.42.10.11 via 10.40.254.3 dev eth3 src 10.40.254.2 uid 0" },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-de-lacunas-ip-route",
            kind: "lacunas",
            level: "aquecimento",
            title: "Comandos de consulta da tabela de rotas",
            prompt:
              "Complete os comandos e siglas usados para inspecionar a tabela de encaminhamento.",
            lang: "texto",
            template:
              "1. A tabela consultada pelo plano de dados para encaminhar cada pacote chama-se {{1}}.\n2. No Linux, o comando para perguntar ao kernel qual rota ele escolhe para `10.42.10.11` e `ip route {{2}} 10.42.10.11`.\n3. A rota padrao IPv4 que casa com qualquer destino escreve-se {{3}}.",
            blanks: [
              { accept: ["FIB", "Forwarding Information Base"], ignoreCase: true },
              { accept: ["get"], ignoreCase: true },
              { accept: ["0.0.0.0/0"] },
            ],
            hints: [
              "A sigla da tabela no plano de dados tem três letras (`FIB`), e o subcomando de consulta direta é `get`.",
            ],
            explain:
              "`ip route get <ip>` elimina qualquer dúvida durante incidentes, mostrando exatamente a interface e o `next-hop` escolhidos pelo kernel.",
          },
        },
      ],
    },
    {
      id: "simulacao-salto-a-salto",
      title: "Rastreamento salto a salto: o que muda e o que fica",
      covers: ["rd-decisao-de-encaminhamento--simulacao-salto-a-salto"],
      blocks: [
        {
          k: "texto",
          text: "Agora junte todas as peças do Quadro 1 acompanhando um pacote saindo de `sala` (`10.40.10.11`, MAC `02:40:10:00:00:11`, `TTL = 64`) até `piano` (`10.42.10.11`, MAC `02:42:10:00:00:11`), atravessando `matriz` e `farol` pelo enlace `10.40.254.2/31`:",
        },
        {
          k: "tabela",
          caption: "Estado dos cabeçalhos L2 e L3 nos três enlaces entre sala e piano",
          head: [
            "Enlace",
            "MAC origem -> destino",
            "IP origem -> destino",
            "TTL",
            "Decisão tomada",
          ],
          rows: [
            [
              "1. `sala` -> `matriz`",
              "`sala` -> `matriz(eth0)`",
              "`10.40.10.11` -> `10.42.10.11`",
              "64",
              "`sala` vê destino remoto e faz ARP por `10.40.10.1`",
            ],
            [
              "2. `matriz` -> `farol`",
              "`matriz(eth1)` -> `farol(eth1)`",
              "`10.40.10.11` -> `10.42.10.11`",
              "63",
              "`matriz` casa `10.42.0.0/16 via 10.40.254.3`, reduz TTL e troca MACs",
            ],
            [
              "3. `farol` -> `piano`",
              "`farol(eth0)` -> `piano`",
              "`10.40.10.11` -> `10.42.10.11`",
              "62",
              "`farol` casa `10.42.10.0/24` conectada, reduz TTL, faz ARP por `piano`",
            ],
          ],
        },
        {
          k: "texto",
          text: "Note também por que o roteamento IPv4 escala para a internet inteira: o roteador `matriz` não precisa saber quantos roteadores existem depois de `farol`, nem qual é o MAC de `piano`. Esse modelo chama-se encaminhamento salto a salto (hop-by-hop): cada roteador resolve apenas a entrega para o próximo vizinho na direção do destino. Observe o padrão imutável: em roteamento puro sem NAT, os endereços IP de origem e destino não mudam em nenhum dos três enlaces, enquanto os endereços MAC são completamente reescritos em cada enlace e o TTL diminui em 1 em cada roteador (de 64 para 63 em `matriz`, e de 63 para 62 em `farol`).",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-de-ordem-salto-roteador",
            kind: "ordenar",
            level: "aquecimento",
            title: "O que um roteador faz ao receber um pacote IPv4",
            prompt:
              "Ordene as cinco etapas executadas pelo roteador `matriz` ao receber um quadro Ethernet carregando um pacote IPv4 destinado a `piano`.",
            items: [
              "Validar o FCS e remover o cabeçalho Ethernet do enlace de entrada",
              "Verificar o TTL e decrementá-lo em 1 (descartando com ICMP Time Exceeded se zerar)",
              "Consultar a FIB aplicando Longest Prefix Match sobre o IP de destino",
              "Recalcular o Header Checksum do cabeçalho IPv4 atualizado",
              "Resolver o MAC do próximo salto via ARP e encapsular o pacote em um novo quadro Ethernet",
            ],
            hints: [
              "Primeiro desencapsula L2, depois processa L3 (TTL, FIB, checksum) e por fim reencapsula num novo quadro L2.",
            ],
            explain:
              "Essa sequência de cinco passos resume todo o plano de dados IPv4 em um roteador clássico.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-de-numero-ttl-final",
            kind: "numero",
            level: "aquecimento",
            title: "Qual TTL chega ao destino após três roteadores?",
            prompt:
              "A estação `sala` envia um pacote IPv4 com `TTL = 64`. O pacote atravessa exatamente 3 roteadores (`matriz`, `olaria` e `farol`) antes de ser entregue a `piano`. Com qual valor de TTL o pacote chega à placa de rede de `piano`?",
            answer: 61,
            tolerance: 0,
            unit: "saltos (TTL)",
            hints: ["Cada roteador subtrai 1 do TTL ao encaminhar: `64 - 3`."],
            explain:
              "Cada roteador reduz o TTL em 1 (`64 -> 63 -> 62 -> 61`), mas o destino final (`piano`) não encaminha o pacote e recebe o valor `61`.",
          },
        },
      ],
    },
    {
      id: "roteamento-assimetrico-e-loops",
      title: "Roteamento assimétrico e loops de camada 3",
      covers: [
        "rd-decisao-de-encaminhamento--roteamento-assimetrico",
        "rd-decisao-de-encaminhamento--loop-de-roteamento-e-ttl",
      ],
      blocks: [
        {
          k: "texto",
          text: "Cada roteador decide o encaminhamento olhando apenas para o IP de DESTINO do pacote, de forma independente dos outros roteadores. Por isso, o caminho de ida não precisa ser igual ao caminho de volta. No anel do Contratempo, `matriz` pode enviar tráfego para `farol` pelo enlace direto (`10.40.254.3`), enquanto `farol` devolve as respostas para `matriz` passando por `olaria`. Isso se chama roteamento assimétrico. Em roteadores puros o pacote ainda chega, mas se houver um firewall com estado (stateful, Quadro 9) apenas em um dos lados do anel, ele enxergará só metade da conversa TCP e derrubará as conexões.",
        },
        {
          k: "texto",
          text: "Outro erro muito comum ao configurar rotas estáticas no laboratório é o roteamento unidirecional: você cria a rota de ida na `matriz` apontando `10.42.10.0/24` para `farol`, mas esquece de criar a rota de volta em `farol` apontando `10.40.10.0/24` para `matriz`. O pacote chega ao destino, mas a resposta morre sem rota de retorno, aparecendo no `ping` como 100 por cento de perda. Um defeito ainda mais grave acontece quando duas FIBs apontam uma para a outra para o mesmo prefixo: imagine `matriz` enviando `10.42.0.0/16` para `olaria` e `olaria` enviando `10.42.0.0/16` de volta para `matriz`. Surge um loop de camada 3: o pacote quica entre os dois roteadores consumindo banda até que o TTL chegue a zero e o roteador o descarte com ICMP Time Exceeded. Protocolos de roteamento dinâmico (Quadro 6) existem justamente para recalcular caminhos automaticamente e evitar loops manuais.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-de-quiz-assimetria",
            kind: "quiz",
            level: "pratica",
            title: "Por que o ping até piano não volta?",
            prompt:
              "O computador `sala` (`10.40.10.11`) consegue pingar a interface do roteador `farol`, mas o `ping` até `piano` (`10.42.10.11`) dá 100 por cento de perda. Você confirma que `matriz` tem a rota certa para `10.42.10.0/24`. O que você checa imediatamente do outro lado?",
            options: [
              {
                text: "O gateway padrão em `piano` e a rota de retorno em `farol` para `10.40.10.0/24`.",
                correct: true,
                feedback:
                  "Exato: o Echo Request pode estar chegando a `piano`, mas sem gateway em `piano` ou sem rota de volta em `farol`, o Echo Reply nunca consegue retornar para `sala`.",
              },
              {
                text: "Se o MAC de `sala` foi cadastrado manualmente na tabela FIB do roteador `farol`.",
                correct: false,
                feedback:
                  "Tabelas FIB guardam prefixos IP, não MACs de estações remotas, e o MAC de `sala` não viaja até `farol`.",
              },
              {
                text: "Se o cabo Ethernet entre `sala` e `matriz` está com o FCS desligado.",
                correct: false,
                feedback:
                  "Se `sala` já consegue pingar o roteador `farol`, o enlace entre `sala` e `matriz` está funcionando perfeitamente.",
              },
              {
                text: "Se o protocolo IPv4 na `matriz` mudou o campo Protocolo de `1` para `6`.",
                correct: false,
                feedback:
                  "Roteadores não alteram o campo Protocolo durante o encaminhamento; a causa clássica de falha unidirecional é falta de rota de retorno.",
              },
            ],
            hints: [
              "Lembre que um `ping` precisa de rota válida na ida E de rota válida na volta.",
            ],
            explain:
              "Sempre verifique os dois sentidos da comunicação: um pacote pode alcançar o destino perfeitamente e morrer na hora de voltar por falta de gateway ou rota de retorno.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "rd-de-encaminhar-pacote",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Motor de encaminhamento IPv4 com LPM, métrica, TTL e ICMP",
    prompt:
      'Implemente `encaminhar_pacote(tabela_rotas, pacote)` em Python para simular a decisão completa de um roteador IPv4:\n- `tabela_rotas` é uma lista de dicionários `{"prefixo": str, "interface": str, "next_hop": str | None, "metrica": int}`.\n- `pacote` é um dicionário `{"ip_origem": str, "ip_destino": str, "ttl": int}`.\n- Regras de decisão, nesta ordem:\n  1. TTL expirado: ao encaminhar, o roteador decrementa o TTL em 1. Se `pacote["ttl"] <= 1` (o TTL chegaria a 0 ou menos), o pacote é descartado com `acao = "descartar"`, `icmp = "ICMP_TIME_EXCEEDED"`, `novo_ttl = 0`, `interface = None`, `next_hop = None`, `prefixo = None`.\n  2. Consulta FIB (LPM + métrica): encontre todas as rotas em `tabela_rotas` cujo `prefixo` contém `pacote["ip_destino"]`. Se nenhuma casar, descarte com `acao = "descartar"`, `icmp = "ICMP_NET_UNREACHABLE"`, `novo_ttl = pacote["ttl"]`, `interface = None`, `next_hop = None`, `prefixo = None`.\n  3. Encaminhamento: escolha a rota de MAIOR comprimento de prefixo (`prefixlen`), desempatando pela MENOR `metrica`. Devolva `acao = "encaminhar"`, `icmp = None`, `novo_ttl = pacote["ttl"] - 1`, e `interface`, `next_hop` e `prefixo` da rota vencedora.\n- Devolva o dicionário com exatamente essas 6 chaves: `acao`, `icmp`, `novo_ttl`, `interface`, `next_hop`, `prefixo`.',
    starter: `import ipaddress


def encaminhar_pacote(tabela_rotas, pacote):
    return {
        "acao": "descartar",
        "icmp": "ICMP_NET_UNREACHABLE",
        "novo_ttl": pacote["ttl"],
        "interface": None,
        "next_hop": None,
        "prefixo": None,
    }


fib = [{"prefixo": "10.42.0.0/16", "interface": "eth3", "next_hop": "10.40.254.3", "metrica": 10}]
print(encaminhar_pacote(fib, {"ip_origem": "10.40.10.11", "ip_destino": "10.42.10.11", "ttl": 64}))
`,
    solution: `import ipaddress


def encaminhar_pacote(tabela_rotas, pacote):
    ttl = pacote["ttl"]
    if ttl <= 1:
        return {
            "acao": "descartar",
            "icmp": "ICMP_TIME_EXCEEDED",
            "novo_ttl": 0,
            "interface": None,
            "next_hop": None,
            "prefixo": None,
        }

    destino = ipaddress.IPv4Address(pacote["ip_destino"])
    candidatas = []
    for rota in tabela_rotas:
        rede = ipaddress.IPv4Network(rota["prefixo"], strict=False)
        if destino in rede:
            candidatas.append((rede.prefixlen, rota))

    if not candidatas:
        return {
            "acao": "descartar",
            "icmp": "ICMP_NET_UNREACHABLE",
            "novo_ttl": ttl,
            "interface": None,
            "next_hop": None,
            "prefixo": None,
        }

    candidatas.sort(key=lambda item: (-item[0], item[1]["metrica"]))
    vencedora = candidatas[0][1]

    return {
        "acao": "encaminhar",
        "icmp": None,
        "novo_ttl": ttl - 1,
        "interface": vencedora["interface"],
        "next_hop": vencedora["next_hop"],
        "prefixo": vencedora["prefixo"],
    }


fib = [{"prefixo": "10.42.0.0/16", "interface": "eth3", "next_hop": "10.40.254.3", "metrica": 10}]
print(encaminhar_pacote(fib, {"ip_origem": "10.40.10.11", "ip_destino": "10.42.10.11", "ttl": 64}))
`,
    tests: [
      {
        name: "aplica LPM (/32 vence /24 que vence /16 e /0) e decrementa TTL",
        hint: "Sempre escolha o maior prefixo antes de olhar a métrica, e devolva `novo_ttl = ttl - 1`.",
        expr: 'encaminhar_pacote([{"prefixo": "0.0.0.0/0", "interface": "eth0", "next_hop": "198.51.100.0", "metrica": 1}, {"prefixo": "10.42.0.0/16", "interface": "eth3", "next_hop": "10.40.254.3", "metrica": 10}, {"prefixo": "10.42.10.0/24", "interface": "eth1", "next_hop": "10.40.254.1", "metrica": 50}, {"prefixo": "10.42.10.11/32", "interface": "eth1", "next_hop": "10.40.254.1", "metrica": 200}], {"ip_origem": "10.40.10.11", "ip_destino": "10.42.10.11", "ttl": 64})',
        expect:
          "{'acao': 'encaminhar', 'icmp': None, 'novo_ttl': 63, 'interface': 'eth1', 'next_hop': '10.40.254.1', 'prefixo': '10.42.10.11/32'}",
      },
      {
        name: "desempata rotas com mesmo prefixo pela menor métrica",
        expr: 'encaminhar_pacote([{"prefixo": "10.42.10.0/24", "interface": "eth1", "next_hop": "10.40.254.1", "metrica": 80}, {"prefixo": "10.42.10.0/24", "interface": "eth3", "next_hop": "10.40.254.3", "metrica": 15}], {"ip_origem": "10.40.10.11", "ip_destino": "10.42.10.20", "ttl": 10})',
        expect:
          "{'acao': 'encaminhar', 'icmp': None, 'novo_ttl': 9, 'interface': 'eth3', 'next_hop': '10.40.254.3', 'prefixo': '10.42.10.0/24'}",
      },
      {
        name: "descarta com ICMP_TIME_EXCEEDED quando TTL chega em 1 ou 0",
        hint: "Ao encaminhar um pacote com `ttl == 1`, o decremento leva a `0`, exigindo descarte com `ICMP_TIME_EXCEEDED`.",
        expr: '[encaminhar_pacote([{"prefixo": "0.0.0.0/0", "interface": "eth0", "next_hop": "198.51.100.0", "metrica": 1}], {"ip_origem": "10.40.10.11", "ip_destino": "203.0.113.50", "ttl": 1}), encaminhar_pacote([{"prefixo": "0.0.0.0/0", "interface": "eth0", "next_hop": "198.51.100.0", "metrica": 1}], {"ip_origem": "10.40.10.11", "ip_destino": "203.0.113.50", "ttl": 0})]',
        expect:
          "[{'acao': 'descartar', 'icmp': 'ICMP_TIME_EXCEEDED', 'novo_ttl': 0, 'interface': None, 'next_hop': None, 'prefixo': None}, {'acao': 'descartar', 'icmp': 'ICMP_TIME_EXCEEDED', 'novo_ttl': 0, 'interface': None, 'next_hop': None, 'prefixo': None}]",
      },
      {
        name: "descarta com ICMP_NET_UNREACHABLE quando nenhuma rota casa",
        expr: 'encaminhar_pacote([{"prefixo": "10.40.10.0/24", "interface": "eth2", "next_hop": None, "metrica": 0}], {"ip_origem": "10.40.10.11", "ip_destino": "192.0.2.20", "ttl": 64})',
        expect:
          "{'acao': 'descartar', 'icmp': 'ICMP_NET_UNREACHABLE', 'novo_ttl': 64, 'interface': None, 'next_hop': None, 'prefixo': None}",
      },
      {
        name: "encaminha em rota conectada preservando next_hop como None",
        expr: 'encaminhar_pacote([{"prefixo": "10.42.10.0/24", "interface": "eth0", "next_hop": None, "metrica": 0}], {"ip_origem": "10.40.10.11", "ip_destino": "10.42.10.11", "ttl": 63})',
        expect:
          "{'acao': 'encaminhar', 'icmp': None, 'novo_ttl': 62, 'interface': 'eth0', 'next_hop': None, 'prefixo': '10.42.10.0/24'}",
      },
    ],
    hints: [
      "Verifique `if ttl <= 1:` antes de consultar a FIB.",
      'Ordene as rotas candidatas com `key=lambda item: (-item[0], item[1]["metrica"])`.',
    ],
    explain:
      "Esse simulador reúne toda a Fase 1 num único fluxo: validar TTL (IPv4), devolver erros (ICMP), casar prefixos por LPM (CIDR) e selecionar interface e próximo salto (encaminhamento).",
  },
  recap: [
    "A FIB (Forwarding Information Base) associa prefixos CIDR a interfaces de saída, próximos saltos (`next-hop`) e métricas.",
    "Na regra de Longest Prefix Match (LPM), vence sempre a rota com o maior `/n`, independentemente da métrica ou ordem na tabela.",
    "A métrica desempata apenas rotas com o mesmo prefixo exato; sem nenhuma rota casando, o roteador descarta com ICMP Network Unreachable.",
    "Em cada salto, os MACs são reescritos para o novo enlace, o TTL diminui em 1 e os IPs de origem e destino permanecem intactos (sem NAT).",
    "Roteamento é independente em cada sentido: sempre verifique a rota de ida e a rota de volta ao investigar falhas ou assimetria.",
  ],
};
