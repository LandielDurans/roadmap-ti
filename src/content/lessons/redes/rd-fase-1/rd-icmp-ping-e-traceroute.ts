import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "rd-icmp-ping-e-traceroute",
  opening:
    "Antes de uma transmissão ao vivo do Contratempo, um colega roda `mtr` da `matriz` até um servidor de testes em `203.0.113.50` e entra em pânico: o salto 2 mostra 40 por cento de perda e o salto 4 aparece só como `* * *`. No entanto, o salto 5 (o destino final) responde com 0 por cento de perda e 18 ms estáveis. A operadora está realmente derrubando pacotes ou isso é um alarme falso clássico do plano de controle?",
  goal: "No fim você decodifica tipos e códigos ICMPv4, explica como `traceroute` e `mtr` mapeiam saltos usando TTL, diferencia perda real de rate-limit intermediário e implementa `diagnosticar_traceroute` em Python.",
  chapters: [
    {
      id: "estrutura-icmp-e-ping",
      title: "Cabeçalho ICMP (Tipo e Código) e leitura honesta do ping",
      covers: [
        "rd-icmp-ping-e-traceroute--estrutura-icmp-tipo-codigo",
        "rd-icmp-ping-e-traceroute--echo-request-reply-e-ping",
      ],
      blocks: [
        {
          k: "texto",
          text: "O ICMP (Internet Control Message Protocol, RFC 792) é o canal de controle e diagnóstico da camada IPv4. Embora atue em suporte à camada de rede, cada mensagem ICMP viaja encapsulada dentro de um pacote IPv4 com o campo Protocolo igual a `1`. Seu cabeçalho começa com 1 byte de Tipo (categoria geral da mensagem), 1 byte de Código (motivo específico dentro daquela categoria) e 2 bytes de Checksum. Nas mensagens de erro, o roteador ainda anexa o cabeçalho IPv4 original (e os primeiros bytes da carga) para que a estação de origem saiba exatamente qual fluxo falhou.",
        },
        {
          k: "texto",
          text: "Vale guardar quatro números de Tipo ICMP que cobrem quase toda a rotina de diagnóstico em IPv4: Tipo `0` (Echo Reply), Tipo `3` (Destination Unreachable), Tipo `8` (Echo Request) e Tipo `11` (Time Exceeded). Cada resposta de `ping` também exibe o campo `icmp_seq` (número de sequência) para mostrar se pacotes sumiram em rajadas ou de forma isolada, e o campo `ttl` do pacote recebido, que dá uma pista do número aproximado de roteadores no caminho de volta. A ferramenta mais conhecida sobre ICMP é o `ping`, que envia pacotes ICMP Tipo 8 Código 0 (Echo Request) e espera o retorno de Tipo 0 Código 0 (Echo Reply). A cada resposta, o `ping` mede o RTT (Round-Trip Time, tempo de ida e volta em milissegundos), acompanha o TTL do pacote de retorno e calcula no final a taxa de perda e a variação de atraso entre pacotes (jitter). Aviso de sistema: no Linux, `ping -c 5 10.42.10.11` envia 5 pacotes e encerra; no Windows PowerShell ou CMD, a opção equivalente é `ping -n 5 10.42.10.11`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ic-resumir-ping",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Calcule estatísticas de perda e RTT de um ping",
            prompt:
              "Complete `resumir_ping(amostras)` em Python recebendo uma lista de leituras de RTT em milissegundos (`float` ou `int`), onde `None` representa um pacote perdido (timeout):\n- `enviados`: total de elementos em `amostras`.\n- `recebidos`: quantidade de amostras diferentes de `None`.\n- `perda_pct`: porcentagem de perda arredondada com `round(..., 2)` (se `enviados == 0`, devolva `0.0`).\n- `rtt_min`, `rtt_medio` e `rtt_max`: mínimo, média (arredondada em 2 casas) e máximo das amostras válidas, ou `None` para os três se nenhum pacote voltou.",
            starter: `def resumir_ping(amostras):
    enviados = len(amostras)
    return {
        "enviados": enviados,
        "recebidos": 0,
        "perda_pct": 0.0,
        "rtt_min": None,
        "rtt_medio": None,
        "rtt_max": None,
    }


print(resumir_ping([12.4, None, 14.6, 13.0]))
`,
            solution: `def resumir_ping(amostras):
    enviados = len(amostras)
    if enviados == 0:
        return {
            "enviados": 0,
            "recebidos": 0,
            "perda_pct": 0.0,
            "rtt_min": None,
            "rtt_medio": None,
            "rtt_max": None,
        }
    validas = [float(x) for x in amostras if x is not None]
    recebidos = len(validas)
    perda_pct = round(((enviados - recebidos) / enviados) * 100, 2)
    if not validas:
        return {
            "enviados": enviados,
            "recebidos": 0,
            "perda_pct": perda_pct,
            "rtt_min": None,
            "rtt_medio": None,
            "rtt_max": None,
        }
    return {
        "enviados": enviados,
        "recebidos": recebidos,
        "perda_pct": perda_pct,
        "rtt_min": round(min(validas), 2),
        "rtt_medio": round(sum(validas) / recebidos, 2),
        "rtt_max": round(max(validas), 2),
    }


print(resumir_ping([12.4, None, 14.6, 13.0]))
`,
            tests: [
              {
                name: "calcula corretamente perda de 25% e RTT mínimo, médio e máximo",
                expr: "resumir_ping([12.4, None, 14.6, 13.0])",
                expect:
                  "{'enviados': 4, 'recebidos': 3, 'perda_pct': 25.0, 'rtt_min': 12.4, 'rtt_medio': 13.33, 'rtt_max': 14.6}",
              },
              {
                name: "100% de perda devolve RTTs como None sem dividir por zero",
                hint: "Quando `recebidos == 0`, não tente calcular `min`, `max` nem divisão por zero.",
                expr: "resumir_ping([None, None, None])",
                expect:
                  "{'enviados': 3, 'recebidos': 0, 'perda_pct': 100.0, 'rtt_min': None, 'rtt_medio': None, 'rtt_max': None}",
              },
              {
                name: "0% de perda incluindo RTT 0.0 ms (não confundir 0.0 com None)",
                hint: "Teste com `x is not None`, nunca `if x`, pois `0.0` é falso em Python.",
                expr: "resumir_ping([0.0, 0.4, 0.8])",
                expect:
                  "{'enviados': 3, 'recebidos': 3, 'perda_pct': 0.0, 'rtt_min': 0.0, 'rtt_medio': 0.4, 'rtt_max': 0.8}",
              },
              {
                name: "lista vazia devolve tudo zerado e None",
                expr: "resumir_ping([])",
                expect:
                  "{'enviados': 0, 'recebidos': 0, 'perda_pct': 0.0, 'rtt_min': None, 'rtt_medio': None, 'rtt_max': None}",
              },
            ],
            hints: [
              "Filtre amostras válidas com `x is not None` para não descartar um RTT igual a `0.0`.",
              "Trate lista vazia e perda total (nenhuma amostra válida) antes de chamar `min()` ou dividir.",
            ],
            explain:
              "Tratar explicitamente `0.0` e perda de 100 por cento evita erros comuns em scripts de monitoramento de latência e disponibilidade.",
          },
        },
      ],
    },
    {
      id: "destination-unreachable",
      title: "Mensagens de erro: Destination Unreachable (Tipo 3)",
      covers: ["rd-icmp-ping-e-traceroute--destination-unreachable"],
      blocks: [
        {
          k: "texto",
          text: "Quando um pacote não consegue chegar ao destino, roteadores ou o próprio host final devolvem uma mensagem ICMP Tipo 3 (Destination Unreachable). Olhar apenas para o Tipo 3 não basta: o byte de Código diz exatamente O QUE falhou no caminho.",
        },
        {
          k: "tabela",
          caption: "Principais códigos de ICMP Tipo 3 (Destination Unreachable) segundo a RFC 792",
          head: ["Código", "Nome oficial", "Significado no diagnóstico"],
          rows: [
            [
              "`0`",
              "Network Unreachable",
              "O roteador não possui rota na FIB para a rede de destino",
            ],
            [
              "`1`",
              "Host Unreachable",
              "O pacote chegou à rede final, mas ninguém respondeu ao ARP local",
            ],
            [
              "`3`",
              "Port Unreachable",
              "Chegou ao destino, mas nenhum processo escuta naquela porta UDP",
            ],
            [
              "`4`",
              "Fragmentation Needed",
              "Pacote excede o MTU do enlace e tem a flag DF (não fragmentar) ativa",
            ],
            [
              "`13`",
              "Administratively Prohibited",
              "Um firewall ou filtro bloqueou explicitamente a passagem",
            ],
          ],
        },
        {
          k: "texto",
          text: "O Código 4 (Fragmentation Needed) merece atenção especial: quando um pacote com a flag DF (Don't Fragment, não fragmentar) encontra um túnel VPN ou enlace com MTU menor que 1500 bytes, o roteador devolve ICMP Tipo 3 Código 4 informando o tamanho máximo aceito. Bloquear indiscriminadamente todo ICMP em firewalls quebra esse aviso e trava transferências grandes sem explicação aparente, problema estudado em detalhes no Quadro 3. No `traceroute`, esses códigos costumam aparecer como marcações curtas ao lado do tempo: `!N` (Network Unreachable), `!H` (Host Unreachable) e `!X` (Administratively Prohibited). Saber ler essa letrinha evita confundir uma falta de rota no roteador com uma regra de firewall.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ic-associar-codigos-icmp",
            kind: "associar",
            level: "aquecimento",
            title: "Decifre os códigos de ICMP Tipo 3",
            prompt:
              "Associe cada código de ICMP Tipo 3 (Destination Unreachable) à causa técnica que ele revela.",
            pairs: [
              {
                left: "Código 0 (Network Unreachable)",
                right: "Roteador sem entrada na tabela para a rede de destino",
              },
              {
                left: "Código 1 (Host Unreachable)",
                right: "Falha na resolução ARP no segmento final",
              },
              {
                left: "Código 3 (Port Unreachable)",
                right: "Nenhum serviço escutando na porta UDP testada",
              },
              {
                left: "Código 13 (Administratively Prohibited)",
                right: "Bloqueio explícito por política de firewall",
              },
            ],
            hints: [
              "Lembre: 0 = rede/rota, 1 = host/ARP, 3 = porta UDP, 13 = filtro administrativo.",
            ],
            explain:
              "Diferenciar imediatamente falta de rota (`0`), falta de ARP (`1`), porta fechada (`3`) e bloqueio por política (`13`) corta pela metade o tempo de diagnóstico.",
          },
        },
      ],
    },
    {
      id: "time-exceeded-e-traceroute",
      title: "Time Exceeded, como o traceroute funciona e suas variantes",
      covers: [
        "rd-icmp-ping-e-traceroute--time-exceeded-e-mecanismo-traceroute",
        "rd-icmp-ping-e-traceroute--variantes-udp-icmp-tcp-traceroute",
      ],
      blocks: [
        {
          k: "texto",
          text: "Como o `traceroute` descobre cada roteador intermediário entre a `matriz` e `203.0.113.50` sem ter acesso às tabelas internas da internet? Ele explora o campo TTL do cabeçalho IPv4 e a mensagem ICMP Tipo 11 Código 0 (Time Exceeded). Primeiro, o `traceroute` envia sondas com `TTL = 1`: o primeiro roteador decrementa o TTL para `0`, descarta o pacote e devolve ICMP Time Exceeded usando seu próprio IP como origem. Em seguida, o `traceroute` envia sondas com `TTL = 2` (revelando o segundo roteador), depois `TTL = 3`, e continua até alcançar o destino final.",
        },
        {
          k: "diagrama",
          caption: "Descoberta salto a salto no traceroute incrementando o TTL de 1 em 1",
          diagram: {
            type: "sequencia",
            actors: ["sala (origem)", "matriz (salto 1)", "provedora (salto 2)", "destino"],
            messages: [
              { from: 0, to: 1, label: "Sonda TTL=1" },
              { from: 1, to: 0, label: "ICMP Type 11 (Time Exceeded)", dashed: true },
              { from: 0, to: 2, label: "Sonda TTL=2 (atravessa matriz com TTL=1)" },
              { from: 2, to: 0, label: "ICMP Type 11 (Time Exceeded)", dashed: true },
              { from: 0, to: 3, label: "Sonda TTL=3 (chega ao destino)" },
              { from: 3, to: 0, label: "Echo Reply ou Port Unreachable", dashed: true },
            ],
          },
        },
        {
          k: "texto",
          text: "O que muda entre sistemas operacionais é o tipo de pacote usado como sonda. No Linux, `traceroute` envia por padrão pacotes UDP em portas altas (a partir de 33434) e espera receber ICMP Tipo 3 Código 3 (Port Unreachable) quando a sonda finalmente alcança o destino. No Windows, `tracert` usa ICMP Echo Request (esperando Echo Reply no destino). Como firewalls frequentemente filtram UDP alto ou ICMP, no Linux podemos usar `traceroute -T -p 443 <destino>` para sondar com TCP na porta HTTPS real do serviço, ou `-I` para forçar ICMP, sempre somando `-n` (ou `-d` no `tracert` do Windows) para não perder tempo tentando resolver DNS reverso de cada roteador.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ic-quiz-traceroute-ttl",
            kind: "quiz",
            level: "aquecimento",
            title: "Por que Port Unreachable encerra o traceroute padrão no Linux?",
            prompt:
              "Ao rodar `traceroute -n 203.0.113.50` no Linux (modo padrão UDP), o destino final responde com ICMP Tipo 3 Código 3 (Port Unreachable). O que essa mensagem significa para o `traceroute`?",
            options: [
              {
                text: "A sonda alcançou o destino final numa porta UDP fechada, encerrando o rastreio.",
                correct: true,
                feedback:
                  "Exato: esse é o comportamento esperado no modo UDP do Linux. Como ninguém escuta na porta UDP 33434+, o destino devolve Port Unreachable provando que foi alcançado.",
              },
              {
                text: "Um roteador intermediário descartou o pacote porque o TTL zerou no meio do caminho.",
                correct: false,
                feedback:
                  "Quando o TTL zera num roteador intermediário, a resposta é ICMP Tipo 11 Código 0 (Time Exceeded), não Tipo 3 Código 3.",
              },
              {
                text: "Existe um loop de roteamento entre `matriz` e `olaria` que esgotou todas as portas.",
                correct: false,
                feedback:
                  "Loops de roteamento aparecem como repetição alternada de IPs devolvendo Time Exceeded, não Port Unreachable.",
              },
              {
                text: "O servidor está desligado e o roteador anterior devolveu falha de ARP.",
                correct: false,
                feedback:
                  "Falha de ARP no último salto gera Código 1 (Host Unreachable), nunca Código 3 (Port Unreachable).",
              },
            ],
            hints: [
              "Lembre que o modo padrão do `traceroute` no Linux dispara pacotes UDP para portas altas de propósito.",
            ],
            explain:
              "Enquanto os saltos intermediários respondem Time Exceeded (Tipo 11), o destino final responde Port Unreachable (no modo UDP), Echo Reply (no modo ICMP) ou SYN-ACK/RST (no modo TCP).",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ic-numero-ttl-salto",
            kind: "numero",
            level: "aquecimento",
            title: "Qual TTL inicial revela o quarto roteador?",
            prompt:
              "Um `traceroute` sai de `sala` na `matriz` e precisa descobrir o endereço IP do quarto roteador no caminho (salto 4). Com qual valor de TTL a sonda deve sair de `sala` para expirar exatamente nesse quarto roteador?",
            answer: 4,
            tolerance: 0,
            unit: "saltos (TTL)",
            hints: [
              "Cada roteador subtrai 1 do TTL: o salto 1 expira `TTL = 1`, o salto 2 expira `TTL = 2`, e assim por diante.",
            ],
            explain:
              "Saindo com `TTL = 4`, o pacote passa pelo salto 1 (vira 3), salto 2 (vira 2), salto 3 (vira 1) e expira exatamente ao chegar ao salto 4 (vira 0), fazendo esse roteador devolver Time Exceeded.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ic-lacunas-variantes",
            kind: "lacunas",
            level: "pratica",
            title: "Flags práticas de ping e traceroute",
            prompt: "Complete os comandos com a flag ou número ICMP correto.",
            lang: "texto",
            template:
              "1. Quando o TTL zera num roteador, ele devolve ICMP Tipo {{1}} Codigo 0 (Time Exceeded).\n2. No Linux, `ping -c 5` envia 5 pacotes; no Windows PowerShell/CMD, a flag equivalente e `ping -{{2}} 5`.\n3. No Linux, para sondar o caminho usando TCP na porta 443 sem resolver nomes DNS, roda-se `traceroute -n -{{3}} -p 443 203.0.113.50`.",
            blanks: [{ accept: ["11"] }, { accept: ["n"] }, { accept: ["T"] }],
            hints: [
              "Time Exceeded é Tipo `11`; no Windows a contagem de pings usa `-n`; TCP no `traceroute` Linux usa `-T`.",
            ],
            explain:
              "Alternar para `traceroute -n -T -p 443` desbloqueia diagnósticos em redes onde firewalls filtram ICMP e UDP alto.",
          },
        },
      ],
    },
    {
      id: "mtr-e-asteriscos-intermediarios",
      title: "mtr e por que * * * no meio do caminho nem sempre é defeito",
      covers: [
        "rd-icmp-ping-e-traceroute--mtr-combinando-ping-e-traceroute",
        "rd-icmp-ping-e-traceroute--por-que-asteriscos-nem-sempre-sao-falha",
      ],
      blocks: [
        {
          k: "texto",
          text: "Outra cena comum no `traceroute` é ver dois ou três endereços IP diferentes aparecendo na mesma linha de salto. Isso acontece quando existem múltiplos caminhos de custo igual (ECMP, Equal-Cost Multi-Path, estudado no Quadro 6) e cada uma das três sondas do mesmo TTL acaba seguindo por um roteador vizinho diferente. Um `traceroute` comum envia apenas 3 sondas por salto, o que é pouco para detectar perda intermitente. O `mtr` (My Traceroute, muito usado no Linux e macOS, com comando típico `mtr -n -r -c 30 <destino>`) combina `traceroute` e `ping` contínuo em uma tabela estatística, mostrando para cada salto a taxa de perda (`Loss%`) e os tempos mínimo, médio, máximo e desvio padrão (`StDev`) ao longo de dezenas de pacotes.",
        },
        {
          k: "texto",
          text: "Agora voltamos ao susto da abertura da aula. Por que um salto intermediário mostra 40 por cento de perda ou `* * *` (100 por cento de perda), mas os saltos seguintes e o destino final respondem com 0 por cento de perda? A resposta está na arquitetura de um roteador: encaminhar pacotes de passagem acontece em hardware dedicado (plano de dados, velocíssimo), enquanto gerar uma mensagem ICMP Time Exceeded para responder ao `mtr` exige intervenção da CPU do roteador (plano de controle). Para proteger a CPU contra sobrecarga, operadoras aplicam limite de taxa (rate-limiting) ou bloqueio nas respostas ICMP geradas pelo próprio roteador.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "A regra de ouro para ler mtr e traceroute",
          text: "Perda real no encaminhamento SEMPRE se propaga do salto problemático até o destino final. Se o salto 2 mostra 40 por cento de perda ou o salto 4 mostra `* * *`, mas o salto 5 (destino final) apresenta 0 por cento de perda e latência estável, o caminho de dados está saudável e os saltos 2 e 4 estão apenas limitando respostas ICMP na CPU.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ic-quiz-asteriscos-intermediarios",
            kind: "quiz",
            level: "pratica",
            title: "Perda real na operadora ou rate-limit de plano de controle?",
            prompt:
              "Num relatório `mtr` com 100 sondas saindo da `matriz` até `203.0.113.50`, o salto 3 acusa 65 por cento de perda e o salto 4 exibe `* * *`, porém o salto 5 (destino final `203.0.113.50`) marca 0 por cento de perda e média de 18 ms. Qual é o diagnóstico correto?",
            options: [
              {
                text: "O caminho está saudável: os saltos 3 e 4 apenas limitam respostas ICMP na CPU.",
                correct: true,
                feedback:
                  "Exato: se o salto 3 ou o salto 4 estivesse derrubando pacotes encaminhados, o salto 5 jamais teria 0 por cento de perda.",
              },
              {
                text: "O salto 4 está completamente fora do ar e os pacotes estão sendo recuperados pelo Ethernet.",
                correct: false,
                feedback:
                  "Se o salto 4 estivesse fora do ar sem rota alternativa, nenhum pacote chegaria ao salto 5, e Ethernet não recupera pacotes perdidos.",
              },
              {
                text: "Há congestionamento grave no enlace entre o salto 2 e o salto 3 que exige abrir chamado imediato.",
                correct: false,
                feedback:
                  "Congestionamento real entre os saltos 2 e 3 propagaria perda nos saltos 3, 4 e 5 até o destino final.",
              },
              {
                text: "O destino `203.0.113.50` está falsificando respostas ICMP porque o TTL expirou no salto 4.",
                correct: false,
                feedback:
                  "Para chegar ao salto 5, as sondas com TTL=5 atravessaram o salto 4 normalmente no plano de dados.",
              },
            ],
            hints: [
              "Olhe sempre a última linha (destino final) antes de acusar qualquer salto intermediário.",
            ],
            explain:
              "Separar plano de dados (encaminhamento) de plano de controle (CPU respondendo ICMP) evita chamados falsos em operadoras e direciona o foco para perdas reais propagadas até o fim.",
          },
        },
      ],
    },
    {
      id: "limites-do-ping-e-assimetria",
      title: "Limites do ping e assimetria de caminho",
      covers: ["rd-icmp-ping-e-traceroute--limites-do-ping-e-assimetria"],
      blocks: [
        {
          k: "texto",
          text: "Para confirmar se um serviço específico está no ar além da camada 3, combine o `ping` com testes na camada de transporte e aplicação, como conferir a porta TCP com `nc` ou o cabeçalho HTTP com `curl -I`. Mesmo sendo indispensável, o `ping` tem dois limites importantes. Primeiro, ele testa apenas alcance IP (camada 3) e resposta ICMP: um servidor pode responder ao `ping` com 1 ms e estar com o serviço web na porta 443 ou o servidor de áudio completamente travado; o inverso também ocorre quando um firewall bloqueia ICMP mas libera HTTPS. Segundo, o RTT mede sempre a soma da ida MAIS a volta. Em redes com roteamento assimétrico, um salto repentino de latência entre o salto 4 e o salto 5 pode significar que o caminho de RETORNO a partir do salto 5 é mais longo, e não que o enlace entre 4 e 5 esteja lento. (Já o ICMPv6, que assume funções extras essenciais no IPv6, entra no Quadro 5.)",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-ic-prever-decodificar-icmp",
            kind: "prever",
            lang: "python",
            level: "pratica",
            title: "Preveja a decodificação de mensagens ICMP",
            prompt:
              "Analise o trecho em Python que interpreta pares `(tipo, codigo)` de cabeçalhos ICMPv4 e preveja exatamente o que será impresso.",
            code: `mensagens = [(8, 0), (0, 0), (11, 0), (3, 3)]
mapa = {
    (8, 0): "Echo Request",
    (0, 0): "Echo Reply",
    (11, 0): "Time Exceeded",
    (3, 3): "Port Unreachable",
}
for par in mensagens:
    print(f"T{par[0]}C{par[1]}: {mapa[par]}")
`,
            accept: [
              "T8C0: Echo Request\nT0C0: Echo Reply\nT11C0: Time Exceeded\nT3C3: Port Unreachable",
            ],
            hints: [
              "Cada linha imprime `T<tipo>C<codigo>: <nome>` seguindo a ordem da lista `mensagens`.",
            ],
            explain:
              "Esses quatro pares cobrem a grande maioria dos eventos observados ao executar `ping` e `traceroute` em redes IPv4.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "rd-ic-diagnosticar-traceroute",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Analisador automático de relatórios mtr/traceroute",
    prompt:
      'Implemente `diagnosticar_traceroute(saltos)` em Python para classificar um relatório de saltos, onde cada item de `saltos` é um dicionário `{"salto": int, "ip": str | None, "perda_pct": float, "rtt_ms": float | None}` (já em ordem de salto):\n- Aplique as regras nesta ordem exata de prioridade:\n  1. Se `saltos` estiver vazia: `status = "sem_dados"`, `salto_suspeito = None`, `saltos_silenciosos = []`.\n  2. `saltos_silenciosos`: lista ordenada com o número `"salto"` de todos os saltos onde `ip is None` ou `perda_pct > 0`.\n  3. Loop de roteamento: se algum `ip` (diferente de `None`) aparecer em mais de um salto, devolva `status = "loop_roteamento"` e `salto_suspeito` igual ao número do primeiro salto onde ocorre a repetição (segunda aparição de um IP já visto).\n  4. Destino inalcançável: se o ÚLTIMO salto tiver `ip is None` ou `perda_pct >= 100`, devolva `status = "destino_inalcancavel"` e `salto_suspeito` igual ao primeiro salto da sequência final contínua de saltos com `ip is None` ou `perda_pct >= 100`.\n  5. Perda real propagada: se o último salto tiver `0 < perda_pct < 100`, devolva `status = "perda_real"` e `salto_suspeito` igual ao primeiro salto da sequência contínua até o final onde todos os saltos têm `perda_pct > 0`.\n  6. Saudável com rate-limit: se o último salto tiver `perda_pct == 0` (e `ip` preenchido), mas algum salto anterior tiver `ip is None` ou `perda_pct > 0`, devolva `status = "saudavel_com_rate_limit"` e `salto_suspeito = None`.\n  7. Saudável: caso contrário, `status = "saudavel"` e `salto_suspeito = None`.\n- Devolva o dicionário `{"status": ..., "salto_suspeito": ..., "saltos_silenciosos": ...}`.',
    starter: `def diagnosticar_traceroute(saltos):
    if not saltos:
        return {"status": "sem_dados", "salto_suspeito": None, "saltos_silenciosos": []}
    return {"status": "saudavel", "salto_suspeito": None, "saltos_silenciosos": []}


print(diagnosticar_traceroute([{"salto": 1, "ip": "10.40.10.1", "perda_pct": 0.0, "rtt_ms": 0.6}]))
`,
    solution: `def diagnosticar_traceroute(saltos):
    if not saltos:
        return {"status": "sem_dados", "salto_suspeito": None, "saltos_silenciosos": []}

    silenciosos = [
        s["salto"] for s in saltos if s["ip"] is None or s["perda_pct"] > 0
    ]

    vistos = set()
    for s in saltos:
        ip = s["ip"]
        if ip is not None:
            if ip in vistos:
                return {
                    "status": "loop_roteamento",
                    "salto_suspeito": s["salto"],
                    "saltos_silenciosos": silenciosos,
                }
            vistos.add(ip)

    ultimo = saltos[-1]
    if ultimo["ip"] is None or ultimo["perda_pct"] >= 100:
        suspeito = ultimo["salto"]
        for s in reversed(saltos):
            if s["ip"] is None or s["perda_pct"] >= 100:
                suspeito = s["salto"]
            else:
                break
        return {
            "status": "destino_inalcancavel",
            "salto_suspeito": suspeito,
            "saltos_silenciosos": silenciosos,
        }

    if ultimo["perda_pct"] > 0:
        suspeito = ultimo["salto"]
        for s in reversed(saltos):
            if s["perda_pct"] > 0:
                suspeito = s["salto"]
            else:
                break
        return {
            "status": "perda_real",
            "salto_suspeito": suspeito,
            "saltos_silenciosos": silenciosos,
        }

    if silenciosos:
        return {
            "status": "saudavel_com_rate_limit",
            "salto_suspeito": None,
            "saltos_silenciosos": silenciosos,
        }

    return {
        "status": "saudavel",
        "salto_suspeito": None,
        "saltos_silenciosos": [],
    }


print(diagnosticar_traceroute([{"salto": 1, "ip": "10.40.10.1", "perda_pct": 0.0, "rtt_ms": 0.6}]))
`,
    tests: [
      {
        name: "classifica caso clássico de rate-limit intermediário (* * * e 40% perda) com destino em 0%",
        hint: "Quando o último salto tem `perda_pct == 0`, perdas anteriores indicam rate-limit de CPU, não falha real.",
        expr: 'diagnosticar_traceroute([{"salto": 1, "ip": "10.40.10.1", "perda_pct": 0.0, "rtt_ms": 0.6}, {"salto": 2, "ip": "198.51.100.0", "perda_pct": 40.0, "rtt_ms": 12.0}, {"salto": 3, "ip": "198.51.100.14", "perda_pct": 0.0, "rtt_ms": 4.0}, {"salto": 4, "ip": None, "perda_pct": 100.0, "rtt_ms": None}, {"salto": 5, "ip": "203.0.113.50", "perda_pct": 0.0, "rtt_ms": 18.0}])',
        expect:
          "{'status': 'saudavel_com_rate_limit', 'salto_suspeito': None, 'saltos_silenciosos': [2, 4]}",
      },
      {
        name: "identifica perda real propagada e aponta o salto onde a perda começou",
        hint: "Percorra de trás para frente a partir do último salto enquanto `perda_pct > 0`.",
        expr: 'diagnosticar_traceroute([{"salto": 1, "ip": "10.40.10.1", "perda_pct": 0.0, "rtt_ms": 0.5}, {"salto": 2, "ip": "198.51.100.0", "perda_pct": 15.0, "rtt_ms": 10.0}, {"salto": 3, "ip": "198.51.100.14", "perda_pct": 18.0, "rtt_ms": 14.0}, {"salto": 4, "ip": "203.0.113.50", "perda_pct": 16.0, "rtt_ms": 20.0}])',
        expect: "{'status': 'perda_real', 'salto_suspeito': 2, 'saltos_silenciosos': [2, 3, 4]}",
      },
      {
        name: "detecta loop de roteamento quando um IP se repete em saltos diferentes",
        expr: 'diagnosticar_traceroute([{"salto": 1, "ip": "10.40.10.1", "perda_pct": 0.0, "rtt_ms": 0.5}, {"salto": 2, "ip": "10.40.254.1", "perda_pct": 0.0, "rtt_ms": 1.2}, {"salto": 3, "ip": "10.40.254.0", "perda_pct": 0.0, "rtt_ms": 1.5}, {"salto": 4, "ip": "10.40.254.1", "perda_pct": 0.0, "rtt_ms": 2.0}])',
        expect: "{'status': 'loop_roteamento', 'salto_suspeito': 4, 'saltos_silenciosos': []}",
      },
      {
        name: "identifica destino inalcançável quando a cauda final fica só em * * *",
        expr: 'diagnosticar_traceroute([{"salto": 1, "ip": "10.40.10.1", "perda_pct": 0.0, "rtt_ms": 0.5}, {"salto": 2, "ip": None, "perda_pct": 100.0, "rtt_ms": None}, {"salto": 3, "ip": None, "perda_pct": 100.0, "rtt_ms": None}])',
        expect:
          "{'status': 'destino_inalcancavel', 'salto_suspeito': 2, 'saltos_silenciosos': [2, 3]}",
      },
      {
        name: "trata caminho limpo e lista vazia",
        expr: '[diagnosticar_traceroute([{"salto": 1, "ip": "10.40.10.1", "perda_pct": 0.0, "rtt_ms": 0.5}, {"salto": 2, "ip": "10.42.10.11", "perda_pct": 0.0, "rtt_ms": 2.1}]), diagnosticar_traceroute([])]',
        expect:
          "[{'status': 'saudavel', 'salto_suspeito': None, 'saltos_silenciosos': []}, {'status': 'sem_dados', 'salto_suspeito': None, 'saltos_silenciosos': []}]",
      },
    ],
    hints: [
      "Guarde os IPs não-nulos já vistos num `set` para detectar loops antes de avaliar o último salto.",
      "Para achar onde começou a perda real ou a cauda inalcançável, percorra `reversed(saltos)` parando no primeiro salto que quebrar a condição.",
    ],
    explain:
      "Essa lógica codifica exatamente o olhar clínico de um engenheiro de NOC ao receber um `mtr`: distinguir alarme falso de CPU, perda real propagada, queda no fim e loops de camada 3.",
  },
  recap: [
    "ICMPv4 viaja dentro do IPv4 (`Protocolo = 1`) e usa Tipo e Código para relatar testes e erros.",
    "`ping` usa Echo Request (Tipo 8) e Echo Reply (Tipo 0); use `-c` no Linux e `-n` no Windows.",
    "ICMP Tipo 3 traz códigos decisivos: `0` (sem rota), `1` (sem ARP/host), `3` (porta UDP fechada), `4` (MTU/DF) e `13` (firewall).",
    "`traceroute` incrementa o TTL de 1 em 1 para provocar ICMP Tipo 11 (Time Exceeded) em cada roteador; `mtr` repete isso continuamente.",
    "Perda ou `* * *` num salto intermediário com 0 por cento de perda no destino final é limitação de CPU no plano de controle, não falha de encaminhamento.",
  ],
};
