import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "rd-binario-hex-e-unidades",
  opening:
    "O conservatório Contratempo contrata um enlace de 200 Mbps entre o auditório `farol` e a sede `matriz`. No primeiro teste, o técnico copia uma gravação bruta de 600 MiB e vê o medidor marcar perto de 22 MiB/s. Alguém já pega o telefone para reclamar com a operadora achando que está recebendo um décimo da velocidade contratada. Antes de abrir chamado, o que os bits, os bytes e as unidades realmente dizem sobre esse número?",
  goal: "No fim você converte octetos entre decimal, binário e hexadecimal, usa AND e OR bit a bit em máscaras IPv4, separa Mbps de MiB/s sem errar o fator 8, calcula atraso de transmissão e propagação e lê campos de um cabeçalho IPv4 por deslocamento de bytes.",
  chapters: [
    {
      id: "potencias-de-dois-e-hex",
      title: "Potências de 2, octetos e hexadecimal em nibbles",
      covers: [
        "rd-binario-hex-e-unidades--potencias-de-dois-e-octeto",
        "rd-binario-hex-e-unidades--hexadecimal-e-nibbles",
      ],
      blocks: [
        {
          k: "texto",
          text: "Por baixo dos pontos e números de um endereço IPv4 existem sempre 32 bits divididos em quatro grupos de 8 bits, chamados octetos. Cada posição de um octeto vale uma potência de 2 da esquerda para a direita: 128, 64, 32, 16, 8, 4, 2 e 1. Quando um bit está em 1, somamos o peso daquela coluna; quando está em 0, ignoramos.",
        },
        {
          k: "tabela",
          caption:
            "Pesos de um octeto de 8 bits formando o número 40 (bloco da `matriz`: `10.40.0.0`)",
          head: ["Peso", "128", "64", "32", "16", "8", "4", "2", "1"],
          rows: [
            ["Bit", "0", "0", "1", "0", "1", "0", "0", "0"],
            ["Soma", "0", "0", "32", "0", "8", "0", "0", "0"],
          ],
        },
        {
          k: "texto",
          text: "Somando os pesos ligados (`32 + 8`), `00101000` vira `40`, o segundo octeto da rede da `matriz` (`10.40.0.0`). Já `11000000` soma `128 + 64 = 192`. Quando todos os oito bits estão ligados (`11111111`), a soma chega a `255`, que é o valor máximo de um octeto.",
        },
        {
          k: "texto",
          text: "Escrever 48 bits de um endereço MAC ou 128 bits de um endereço IPv6 em zeros e uns seria longo demais para olhos humanos. Por isso, a engenharia de redes usa a base hexadecimal (base 16), que emprega os dígitos `0` a `9` e as letras `a` a `f` (valendo de 10 a 15). Cada dígito hexadecimal representa exatamente 4 bits, um grupo chamado nibble.",
        },
        {
          k: "texto",
          text: "Como 1 byte tem 8 bits, dois dígitos hexadecimais representam exatamente 1 byte, de `00` (0) até `ff` (255). O octeto `40` (`0010 1000`) divide-se nos nibbles `0010` (`2`) e `1000` (`8`), virando `0x28` (o prefixo `0x` avisa que o número está em base 16). Assim, os 48 bits de um MAC cabem em seis pares hexadecimais como `02:40:10:00:00:11`, e os 128 bits do IPv6 cabem em oito blocos de quatro dígitos hexadecimais.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-bh-octeto-para-decimal",
            kind: "numero",
            level: "aquecimento",
            title: "Converta o octeto binário da unidade `farol`",
            prompt:
              "O segundo octeto da rede do auditório `farol` aparece em binário como `00101010`. Qual é o valor desse octeto em decimal?",
            answer: 42,
            tolerance: 0,
            unit: "decimal",
            hints: [
              "Alinhe `00101010` com os pesos `128, 64, 32, 16, 8, 4, 2, 1`.",
              "Os bits ligados estão nas posições 32, 8 e 2.",
            ],
            explain:
              "Somando apenas os pesos onde há bit 1 (`32 + 8 + 2`), obtemos 42, exatamente o segundo octeto do bloco `10.42.0.0/16` usado no `farol`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-bh-decimal-binario-hex",
            kind: "associar",
            level: "aquecimento",
            title: "Reconheça o mesmo byte em bases diferentes",
            prompt:
              "Relacione cada valor hexadecimal (1 byte = 2 nibbles) ao seu valor equivalente em decimal.",
            pairs: [
              { left: "0x0a", right: "10 (primeiro octeto de 10.40.0.0)" },
              { left: "0x10", right: "16 (um grupo de 16 e zero unidades)" },
              { left: "0x28", right: "40 (segundo octeto da matriz)" },
              { left: "0xff", right: "255 (todos os 8 bits ligados)" },
            ],
            hints: [
              "Multiplique o primeiro dígito hexadecimal por 16 e some o segundo dígito.",
              "Lembre que `a` vale 10 e `f` vale 15.",
            ],
            explain:
              "Confundir `0x10` (16) com `10` decimal muda portas, comprimentos e VLANs inteiras. Converter rapidamente dois nibbles evita erros ao ler capturas de pacotes.",
          },
        },
      ],
    },
    {
      id: "operacoes-bit-a-bit",
      title: "AND, OR e XOR bit a bit nas máscaras de rede",
      covers: ["rd-binario-hex-e-unidades--and-or-xor-bit-a-bit"],
      blocks: [
        {
          k: "texto",
          text: "Roteadores não olham apenas para um endereço IP solto: eles combinam o IP com uma máscara de sub-rede usando operações lógicas bit a bit. Essas operações comparam dois números coluna por coluna, sem transporte de uma coluna para outra.",
        },
        {
          k: "tabela",
          caption: "Resumo das três operações lógicas bit a bit usadas em redes",
          head: ["Operação", "Regra por bit", "Uso principal em redes"],
          rows: [
            [
              "AND (`&`)",
              "Devolve 1 somente se ambos os bits forem 1",
              "Aplicar a máscara sobre um IP para extrair o endereço da rede",
            ],
            [
              "OR (`|`)",
              "Devolve 1 se pelo menos um dos bits for 1",
              "Combinar o endereço de rede com o inverso da máscara para obter o broadcast",
            ],
            [
              "XOR (`^`)",
              "Devolve 1 quando os dois bits são diferentes",
              "Comparar diferenças entre padrões de bits e compor verificações",
            ],
          ],
        },
        {
          k: "texto",
          text: "Veja o `AND` em ação no estúdio `piano` (`10.42.10.11`) com máscara `255.255.255.0`. Nos três primeiros octetos, a máscara é `255` (`11111111`), então qualquer bit do IP combinado com `1` sai igual: `10`, `42` e `10`. No último octeto, a máscara é `0` (`00000000`), então qualquer bit combinado com `0` vira `0`. Resultado do `AND`: rede `10.42.10.0`.",
        },
        {
          k: "texto",
          text: "Para descobrir o endereço de broadcast da mesma sub-rede, invertemos os bits da máscara dentro de cada byte (`~mascara & 0xff`, que transforma `255.255.255.0` em `0.0.0.255`) e aplicamos `OR` com o endereço de rede: `10.42.10.0 | 0.0.0.255` produz `10.42.10.255`. Esse mesmo cálculo funciona para qualquer máscara, inclusive quando o corte cai no meio de um octeto, como `255.255.255.192`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-bh-and-mascara",
            kind: "quiz",
            level: "pratica",
            title: "Resultado do AND com máscara quebrada",
            prompt:
              "O último octeto de um equipamento no Contratempo é `139` (`10001011`) e o último octeto da máscara é `192` (`11000000`). Qual valor resulta da operação `139 AND 192`?",
            options: [
              {
                text: "128 (`10000000`)",
                correct: true,
                feedback:
                  "Exato: comparando `10001011` e `11000000` bit a bit, apenas o bit mais à esquerda (peso 128) é 1 nos dois números.",
              },
              {
                text: "192 (`11000000`)",
                correct: false,
                feedback:
                  "O segundo bit (peso 64) está em 0 no número `139` (`10001011`), então `0 AND 1` resulta em 0.",
              },
              {
                text: "203 (`11001011`)",
                correct: false,
                feedback: "Esse seria o resultado de `139 OR 192`, não de `AND`.",
              },
              {
                text: "0 (`00000000`)",
                correct: false,
                feedback:
                  "Tanto `139` quanto `192` têm o bit de peso 128 ligado em 1, logo o resultado não é zero.",
              },
            ],
            hints: [
              "Escreva `10001011` em cima de `11000000` e mantenha 1 apenas nas colunas onde ambos são 1.",
            ],
            explain:
              "O `AND` preserva apenas os bits do IP onde a máscara tem 1 e zera todo o restante. Esse é o mecanismo exato que o roteador executa milhões de vezes por segundo ao consultar a tabela de rotas.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-bh-rede-e-broadcast-ipv4",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Extraia rede, broadcast e representação hex de um IPv4",
            prompt:
              'Complete `aplicar_mascara(ip_str, mascara_str)` em Python:\n- Recebe um IPv4 e uma máscara em decimal pontuado (como `"10.42.10.11"` e `"255.255.255.0"`).\n- Calcula `rede` aplicando `&` (AND) octeto a octeto.\n- Calcula `broadcast` aplicando `|` (OR) entre o octeto de rede e o inverso do octeto da máscara (`255 - m`, equivalente a `~m & 0xff`).\n- Calcula `hex_ip` formatando os quatro octetos do IP em hexadecimal minúsculo com 2 dígitos separados por dois-pontos (ex.: `"0a:2a:0a:0b"`).\n- Devolva `{"rede": ..., "broadcast": ..., "hex_ip": ...}`.',
            starter: `def aplicar_mascara(ip_str, mascara_str):
    ip = [int(x) for x in ip_str.split(".")]
    mask = [int(x) for x in mascara_str.split(".")]
    # Corrija os cálculos de rede, broadcast e hex_ip
    rede = ".".join(str(a) for a in ip)
    broadcast = ".".join(str(b) for b in mask)
    hex_ip = ":".join(f"{a:x}" for a in ip)
    return {"rede": rede, "broadcast": broadcast, "hex_ip": hex_ip}


print(aplicar_mascara("10.42.10.11", "255.255.255.0"))
`,
            solution: `def aplicar_mascara(ip_str, mascara_str):
    ip = [int(x) for x in ip_str.split(".")]
    mask = [int(x) for x in mascara_str.split(".")]
    rede_oct = [a & b for a, b in zip(ip, mask)]
    bcast_oct = [r | (~b & 0xFF) for r, b in zip(rede_oct, mask)]
    return {
        "rede": ".".join(str(x) for x in rede_oct),
        "broadcast": ".".join(str(x) for x in bcast_oct),
        "hex_ip": ":".join(f"{x:02x}" for x in ip),
    }


print(aplicar_mascara("10.42.10.11", "255.255.255.0"))
`,
            tests: [
              {
                name: "calcula rede, broadcast e hex de 10.42.10.11 com 255.255.255.0",
                hint: 'Use `f"{x:02x}"` para garantir o zero à esquerda em `0a` e `0b`.',
                expr: 'aplicar_mascara("10.42.10.11", "255.255.255.0")',
                expect:
                  "{'rede': '10.42.10.0', 'broadcast': '10.42.10.255', 'hex_ip': '0a:2a:0a:0b'}",
              },
              {
                name: "funciona com máscara quebrada no último octeto (255.255.255.192)",
                hint: "Em `255.255.255.192`, o inverso do último octeto é `63` (`255 - 192`).",
                expr: 'aplicar_mascara("10.40.10.139", "255.255.255.192")',
                expect:
                  "{'rede': '10.40.10.128', 'broadcast': '10.40.10.191', 'hex_ip': '0a:28:0a:8b'}",
              },
              {
                name: "funciona com máscara /16 (255.255.0.0)",
                expr: 'aplicar_mascara("10.40.40.20", "255.255.0.0")',
                expect:
                  "{'rede': '10.40.0.0', 'broadcast': '10.40.255.255', 'hex_ip': '0a:28:28:14'}",
              },
              {
                name: "mantém zeros à esquerda em hex para 0.0.0.0",
                expr: 'aplicar_mascara("0.0.0.0", "255.255.255.255")',
                expect: "{'rede': '0.0.0.0', 'broadcast': '0.0.0.0', 'hex_ip': '00:00:00:00'}",
              },
            ],
            hints: [
              "Para cada par `(a, b)` de octetos, `a & b` dá o octeto da rede e `(a & b) | (255 - b)` dá o octeto de broadcast.",
              "O especificador `:02x` no Python formata um inteiro em hexadecimal minúsculo sempre com dois dígitos.",
            ],
            explain:
              "Com apenas `&` e `|`, o código reproduz exatamente a aritmética binária que os roteadores usam para separar a parte de rede da parte de host em qualquer sub-rede IPv4.",
          },
        },
      ],
    },
    {
      id: "mbps-versus-mibs",
      title: "Mbps (bits, base 10) versus MiB/s (bytes, base 2)",
      covers: [
        "rd-binario-hex-e-unidades--bits-base10-versus-bytes-base2",
        "rd-binario-hex-e-unidades--estimativa-rapida-sem-calculadora",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma das maiores fontes de alarme falso em redes está no `b` minúsculo versus o `B` maiúsculo e na base usada pelo prefixo. Taxas de transmissão em redes usam bits por segundo na base decimal (SI): `1 Mbps` equivale a `1.000.000 bits/s` e `1 Gbps` equivale a `1.000.000.000 bits/s`. Já gerenciadores de arquivos e sistemas operacionais costumam mostrar tamanhos em bytes na base binária (IEC): `1 MiB` (mebibyte) vale `1.048.576 bytes` (`1024 * 1024`), ou `8.388.608 bits`.",
        },
        {
          k: "comparacao",
          left: {
            title: "Taxa do enlace: 100 Mbps",
            verdict: "neutro",
            text: "Base 10 em bits: 100.000.000 bits por segundo. Dividindo por 8 bits/byte dá 12.500.000 bytes/s (12,5 MB/s decimais).",
          },
          right: {
            title: "Taxa vista no download: ~11,92 MiB/s",
            verdict: "neutro",
            text: "Dividindo 12.500.000 bytes/s por 1.048.576 bytes/MiB chega-se a cerca de 11,92 MiB/s brutos no fio, ainda antes de descontar cabeçalhos.",
          },
        },
        {
          k: "texto",
          text: "Agora o susto da abertura faz sentido: em um enlace de `200 Mbps`, o teto bruto teórico é `200.000.000 / 8 / 1.048.576`, cerca de `23,84 MiB/s`. Descontando cabeçalhos Ethernet, IPv4 e TCP e pequenas pausas do protocolo, observar cerca de `22 MiB/s` úteis significa que o enlace está saudável e muito próximo do limite contratado.",
        },
        {
          k: "texto",
          text: "Para estimar rápido sem calculadora durante um plantão, vale guardar três âncoras na memória: as potências de 2 até `2^10 = 1024`, a escada dos octetos de máscara (`128, 192, 224, 240, 248, 252, 254, 255`) e a regra prática de dividir `Mbps` por `8` para ter `MB/s` aproximados (ou por `8,4` para ter uma estimativa rápida em `MiB/s`).",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-bh-download-200-mbps",
            kind: "quiz",
            level: "pratica",
            title: "O enlace de 200 Mbps está com defeito?",
            prompt:
              "O estúdio `piano` transfere um arquivo pelo enlace contratado de 200 Mbps e o sistema operacional informa velocidade média de 22 MiB/s. Qual avaliação técnica está correta?",
            options: [
              {
                text: "Está perto do teto (~23,84 MiB/s) convertendo bits para bytes binários.",
                correct: true,
                feedback:
                  "Exato: 200 Mbps são 25 MB/s decimais ou ~23,84 MiB/s brutos. Entregar 22 MiB/s úteis indica ótimo aproveitamento do enlace.",
              },
              {
                text: "A operadora está entregando quase dez vezes menos do que o contratado.",
                correct: false,
                feedback:
                  "Esse erro acontece quando se compara Mbps (bits) diretamente com MiB/s (bytes) sem dividir por 8 e pela base binária.",
              },
              {
                text: "Um enlace de 200 Mbps deveria transferir exatamente 200 MiB/s sem perdas.",
                correct: false,
                feedback:
                  "Cada byte tem 8 bits, então a taxa em bytes por segundo é pelo menos 8 vezes menor que o número em bits por segundo.",
              },
              {
                text: "Só é possível saber a taxa em MiB/s medindo a distância física da fibra.",
                correct: false,
                feedback:
                  "A conversão entre Mbps e MiB/s depende apenas da relação entre bits, bytes e bases 10 e 2, não da distância da fibra.",
              },
            ],
            hints: [
              "Divida 200 por 8 para passar de bits para bytes (em base 10) e lembre que 1 MiB tem 1.048.576 bytes.",
            ],
            explain:
              "Saber converter Mbps em MiB/s de cabeça evita abrir chamados indevidos com provedores e ajuda a identificar gargalos reais quando a taxa cai de verdade.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-bh-unidades-e-ancoras",
            kind: "lacunas",
            level: "aquecimento",
            title: "Complete o guia rápido de unidades e âncoras",
            prompt:
              "Preencha as quatro lacunas com os números ou termos exatos usados nas contas de rede.",
            lang: "texto",
            template:
              "1. Em taxas de rede (SI), 1 Mbps corresponde a 1.000.000 de {{1}} por segundo.\n2. Para estimar MB/s decimais a partir de Mbps, dividimos o valor por {{2}}.\n3. Um digito hexadecimal representa exatamente {{3}} bits, grupo chamado de nibble.\n4. Em um octeto de mascara com os tres primeiros bits ligados (11100000), o valor decimal e {{4}}.",
            blanks: [
              { accept: ["bits"], ignoreCase: true },
              { accept: ["8"], ignoreCase: true },
              { accept: ["4"], ignoreCase: true },
              { accept: ["224"], ignoreCase: true },
            ],
            hints: [
              "Lembre que `b` minúsculo em `Mbps` significa `bits`, e 1 byte tem 8 bits.",
              "Para a lacuna 4, some os três maiores pesos de um octeto: `128 + 64 + 32`.",
            ],
            explain:
              "Essas quatro referências aparecem em praticamente todas as aulas das próximas fases, desde máscaras CIDR até medição de vazão com `iperf3`.",
          },
        },
      ],
    },
    {
      id: "transmissao-versus-propagacao",
      title: "Atraso de transmissão versus atraso de propagação",
      covers: [
        "rd-binario-hex-e-unidades--atraso-de-transmissao",
        "rd-binario-hex-e-unidades--atraso-de-propagacao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quando falamos que um pacote levou alguns milissegundos para sair do `farol` e chegar à `matriz`, dois fenômenos físicos distintos estão somados ali: o atraso de transmissão e o atraso de propagação. Misturar os dois leva a decisões erradas na hora de expandir a rede.",
        },
        {
          k: "texto",
          text: "O atraso de transmissão (ou serialização) é o tempo que a placa de rede leva para empurrar todos os bits do pacote para dentro do cabo ou da fibra. A fórmula é direta: tamanho do pacote em bits dividido pela taxa do enlace em bits por segundo. Um quadro de 1500 bytes (`12.000 bits`) leva `120 microssegundos` (`0,12 ms`) em um enlace de `100 Mbps`, mas apenas `12 microssegundos` (`0,012 ms`) em `1 Gbps`.",
        },
        {
          k: "texto",
          text: "Já o atraso de propagação é o tempo que o primeiro bit leva para viajar fisicamente de uma ponta à outra do cabo ou da fibra. Ele depende apenas da distância e da velocidade do sinal no meio (na fibra óptica, perto de `200.000 km/s`, cerca de dois terços da velocidade da luz no vácuo). Entre `matriz` e `farol` separados por `40 km` de fibra (distância inventada), a ida consome `40 / 200.000 = 0,0002 s`, ou `0,2 ms`, seja o enlace de `100 Mbps`, `1 Gbps` ou `100 Gbps`.",
        },
        {
          k: "pense",
          question:
            "Se o Contratempo trocar o enlace óptico de 40 km entre `matriz` e `farol` de 1 Gbps para 10 Gbps, qual dos dois atrasos cai dez vezes e qual continua igual?",
          answer:
            "O atraso de transmissão cai dez vezes, pois a interface coloca dez vezes mais bits por segundo na fibra. O atraso de propagação continua exatamente igual (0,2 ms na ida), porque a velocidade da luz no vidro e os 40 km de distância não mudaram.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-bh-atrasos-enlace",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Separe atraso de transmissão e propagação em milissegundos",
            prompt:
              "Complete `calcular_atrasos(tamanho_bytes, taxa_mbps, distancia_km, velocidade_km_s=200000)`:\n- `transmissao_ms`: tempo em milissegundos para serializar `tamanho_bytes` bytes (lembre de multiplicar por 8 para bits) em `taxa_mbps` Mbps (base 10: `taxa_mbps * 1_000_000` bits/s).\n- `propagacao_ms`: tempo em milissegundos para percorrer `distancia_km` na velocidade `velocidade_km_s`.\n- `total_ms`: soma dos dois atrasos (calcule antes de arredondar, ou arredonde os três para 4 casas decimais com `round(valor, 4)`).\n- Se `taxa_mbps <= 0`, `velocidade_km_s <= 0`, `tamanho_bytes < 0` ou `distancia_km < 0`, lance `ValueError`.",
            setup: `def levantou_value_error(fn):
    try:
        fn()
        return False
    except ValueError:
        return True
`,
            starter: `def calcular_atrasos(tamanho_bytes, taxa_mbps, distancia_km, velocidade_km_s=200000):
    transmissao_ms = (tamanho_bytes / (taxa_mbps * 1_000_000)) * 1000
    propagacao_ms = (distancia_km / velocidade_km_s) * 1000
    return {
        "transmissao_ms": round(transmissao_ms, 4),
        "propagacao_ms": round(propagacao_ms, 4),
        "total_ms": round(transmissao_ms + propagacao_ms, 4),
    }


print(calcular_atrasos(1500, 100, 40))
`,
            solution: `def calcular_atrasos(tamanho_bytes, taxa_mbps, distancia_km, velocidade_km_s=200000):
    if taxa_mbps <= 0 or velocidade_km_s <= 0 or tamanho_bytes < 0 or distancia_km < 0:
        raise ValueError("parametros invalidos")
    bits = tamanho_bytes * 8
    bps = taxa_mbps * 1_000_000
    transmissao_ms = (bits / bps) * 1000
    propagacao_ms = (distancia_km / velocidade_km_s) * 1000
    return {
        "transmissao_ms": round(transmissao_ms, 4),
        "propagacao_ms": round(propagacao_ms, 4),
        "total_ms": round(transmissao_ms + propagacao_ms, 4),
    }


print(calcular_atrasos(1500, 100, 40))
`,
            tests: [
              {
                name: "quadro de 1500 B em 100 Mbps e 40 km de fibra",
                hint: "1500 bytes são 12.000 bits. Em 100 Mbps isso dá 0,12 ms de transmissão, mais 0,2 ms de propagação.",
                expr: "calcular_atrasos(1500, 100, 40)",
                expect: "{'transmissao_ms': 0.12, 'propagacao_ms': 0.2, 'total_ms': 0.32}",
              },
              {
                name: "subir para 1000 Mbps reduz transmissão em 10x sem alterar propagação",
                expr: "calcular_atrasos(1500, 1000, 40)",
                expect: "{'transmissao_ms': 0.012, 'propagacao_ms': 0.2, 'total_ms': 0.212}",
              },
              {
                name: "distância zero tem propagação zero",
                expr: "calcular_atrasos(1250, 10, 0)",
                expect: "{'transmissao_ms': 1.0, 'propagacao_ms': 0.0, 'total_ms': 1.0}",
              },
              {
                name: "recusa taxa zero ou negativa com ValueError",
                expr: "levantou_value_error(lambda: calcular_atrasos(1500, 0, 40))",
                expect: "True",
              },
              {
                name: "recusa distância negativa com ValueError",
                expr: "levantou_value_error(lambda: calcular_atrasos(1500, 100, -1))",
                expect: "True",
              },
            ],
            hints: [
              "O código inicial esqueceu de multiplicar `tamanho_bytes` por `8` para converter bytes em bits.",
              "Valide `taxa_mbps <= 0`, `velocidade_km_s <= 0`, `tamanho_bytes < 0` e `distancia_km < 0` antes de dividir.",
            ],
            explain:
              "Com 1500 bytes em 40 km de fibra a 1 Gbps, a propagação (0,2 ms) já domina completamente a transmissão (0,012 ms). Aumentar a banda ajuda a enviar arquivos grandes mais rápido, mas não vence a velocidade da luz no vidro.",
          },
        },
      ],
    },
    {
      id: "offsets-e-endianness",
      title: "Deslocamento de bytes (offsets) e ordem big-endian",
      covers: ["rd-binario-hex-e-unidades--deslocamento-de-bytes-e-endianness"],
      blocks: [
        {
          k: "texto",
          text: "Quando você abrir uma captura real no Wireshark nas próximas fases, verá os pacotes como fileiras de bytes em hexadecimal. As especificações de protocolo descrevem onde mora cada campo usando deslocamentos (offsets) contados a partir do byte 0. No cabeçalho IPv4 padrão de 20 bytes, o byte 0 carrega dois nibbles juntos: a versão (4) nos 4 bits altos e o tamanho do cabeçalho em palavras de 32 bits (IHL, normalmente 5, isto é, 20 bytes) nos 4 bits baixos.",
        },
        {
          k: "tabela",
          caption: "Mapa resumido de offsets no cabeçalho IPv4 padrão de 20 bytes",
          head: ["Offset (bytes)", "Campo", "Como interpretar"],
          rows: [
            [
              "0",
              "Versão (4 bits) + IHL (4 bits)",
              "Ex.: `0x45` -> versão 4, IHL 5 (5 x 4 = 20 bytes)",
            ],
            ["2 e 3", "Comprimento total (16 bits)", "Big-endian: `(byte[2] << 8) | byte[3]`"],
            ["8", "TTL (8 bits)", "Contador de saltos de 0 a 255"],
            ["9", "Protocolo interno (8 bits)", "1 = ICMP, 6 = TCP, 17 = UDP"],
            ["12 a 15", "IP de origem (4 bytes)", "Quatro octetos convertidos para decimal"],
            ["16 a 19", "IP de destino (4 bytes)", "Quatro octetos convertidos para decimal"],
          ],
        },
        {
          k: "texto",
          text: "Para campos maiores que 1 byte (como o comprimento total nos bytes 2 e 3), os protocolos da internet padronizam a ordem big-endian, chamada network byte order: o byte mais significativo viaja primeiro no fio. Assim, os bytes `0x05` e `0xdc` representam `(0x05 * 256) + 0xdc = 1280 + 220 = 1500` bytes.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-bh-ordem-offsets-ipv4",
            kind: "ordenar",
            level: "aquecimento",
            title: "Ordem dos campos ao percorrer um cabeçalho IPv4",
            prompt:
              "Ordene estes cinco campos do cabeçalho IPv4 do menor offset (byte 0) para o maior offset (byte 19), exatamente na ordem em que chegam pelo fio.",
            items: [
              "Versão e IHL (byte 0)",
              "Comprimento total em 16 bits big-endian (bytes 2 e 3)",
              "TTL, contador de saltos (byte 8)",
              "Protocolo interno, como TCP ou UDP (byte 9)",
              "Endereços IP de origem e destino (bytes 12 a 19)",
            ],
            hints: [
              "O cabeçalho sempre começa pela versão do protocolo (byte 0) e termina com os dois endereços IP.",
              "O TTL (byte 8) vem imediatamente antes do campo de protocolo (byte 9).",
            ],
            explain:
              "Conhecer os deslocamentos dos campos-chave permite ler qualquer despejo hexadecimal de pacote mesmo sem interface gráfica.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "rd-bh-decodificar-cabecalho-ipv4",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Decodifique os 20 bytes de um cabeçalho IPv4 do Contratempo",
    prompt:
      'Uma captura do estúdio `piano` entregou os 20 primeiros bytes de um pacote IPv4 como uma lista de strings hexadecimais (ex.: `["45", "00", "05", "dc", ...]`).\nComplete `ler_cabecalho_ipv4(bytes_hex)` para extrair os campos diretamente pelos offsets:\n- Se a lista tiver menos de 20 elementos, lance `ValueError`.\n- `versao`: 4 bits altos do byte 0 (`b[0] >> 4`).\n- `ihl_bytes`: 4 bits baixos do byte 0 multiplicados por 4 (`(b[0] & 0x0F) * 4`).\n- `comprimento_total`: inteiro de 16 bits em big-endian dos bytes 2 e 3 (`(b[2] << 8) | b[3]`).\n- `ttl`: valor inteiro do byte 8.\n- `protocolo`: valor inteiro do byte 9.\n- `origem`: endereço IPv4 decimal dos bytes 12 a 15.\n- `destino`: endereço IPv4 decimal dos bytes 16 a 19.',
    setup: `def levantou_value_error(fn):
    try:
        fn()
        return False
    except ValueError:
        return True
`,
    starter: `def ler_cabecalho_ipv4(bytes_hex):
    b = [int(x, 16) for x in bytes_hex]
    return {
        "versao": b[0],
        "ihl_bytes": b[0],
        "comprimento_total": b[2] + b[3],
        "ttl": b[8],
        "protocolo": b[9],
        "origem": "0.0.0.0",
        "destino": "0.0.0.0",
    }


amostra = [
    "45", "00", "05", "dc", "00", "01", "40", "00",
    "3d", "06", "00", "00", "0a", "2a", "0a", "0b",
    "0a", "28", "28", "14",
]
print(ler_cabecalho_ipv4(amostra))
`,
    solution: `def ler_cabecalho_ipv4(bytes_hex):
    if len(bytes_hex) < 20:
        raise ValueError("cabecalho incompleto")
    b = [int(x, 16) for x in bytes_hex]
    return {
        "versao": b[0] >> 4,
        "ihl_bytes": (b[0] & 0x0F) * 4,
        "comprimento_total": (b[2] << 8) | b[3],
        "ttl": b[8],
        "protocolo": b[9],
        "origem": ".".join(str(x) for x in b[12:16]),
        "destino": ".".join(str(x) for x in b[16:20]),
    }


amostra = [
    "45", "00", "05", "dc", "00", "01", "40", "00",
    "3d", "06", "00", "00", "0a", "2a", "0a", "0b",
    "0a", "28", "28", "14",
]
print(ler_cabecalho_ipv4(amostra))
`,
    tests: [
      {
        name: "decodifica pacote TCP de 1500 B do piano (10.42.10.11) para partituras (10.40.40.20) com TTL 61",
        hint: "Em big-endian, `05` e `dc` valem `(5 << 8) | 0xdc = 1500`, e `0x3d` é 61.",
        expr: 'ler_cabecalho_ipv4(["45","00","05","dc","00","01","40","00","3d","06","00","00","0a","2a","0a","0b","0a","28","28","14"])',
        expect:
          "{'versao': 4, 'ihl_bytes': 20, 'comprimento_total': 1500, 'ttl': 61, 'protocolo': 6, 'origem': '10.42.10.11', 'destino': '10.40.40.20'}",
      },
      {
        name: "decodifica pacote UDP com opções (IHL=6 -> 24 bytes) e aceita hex maiúsculo",
        expr: 'ler_cabecalho_ipv4(["46","00","00","44","00","02","00","00","40","11","00","00","C0","00","02","50","0A","29","00","01","00","00","00","00"])',
        expect:
          "{'versao': 4, 'ihl_bytes': 24, 'comprimento_total': 68, 'ttl': 64, 'protocolo': 17, 'origem': '192.0.2.80', 'destino': '10.41.0.1'}",
      },
      {
        name: "recusa lista com menos de 20 bytes lançando ValueError",
        hint: "Confira `if len(bytes_hex) < 20: raise ValueError(...)` antes de indexar.",
        expr: 'levantou_value_error(lambda: ler_cabecalho_ipv4(["45", "00", "00", "28"]))',
        expect: "True",
      },
    ],
    hints: [
      "Converta cada texto hexadecimal para inteiro com `int(x, 16)`.",
      "Em big-endian, o byte 2 vale `256` vezes mais que o byte 3: `b[2] * 256 + b[3]` é idêntico a `(b[2] << 8) | b[3]`.",
    ],
    explain:
      "Sem nenhuma biblioteca externa, você extraiu versão, tamanho do cabeçalho, comprimento em big-endian, TTL, protocolo e os dois IPs diretamente dos 20 bytes brutos do fio.",
  },
  recap: [
    "Cada octeto IPv4 tem 8 bits com pesos de 128 a 1; dois dígitos hexadecimais (dois nibbles de 4 bits) representam exatamente 1 byte.",
    "AND bit a bit aplica a máscara para achar a rede; OR com o inverso da máscara produz o broadcast.",
    "Mbps usa bits em base 10 e MiB/s usa bytes em base 2: 100 Mbps equivalem a cerca de 11,92 MiB/s brutos.",
    "Atraso de transmissão cai quando a largura de banda sobe; atraso de propagação depende apenas da distância e da velocidade do sinal no meio.",
    "Cabeçalhos de rede usam offsets a partir do byte 0 e ordem big-endian (byte mais significativo primeiro).",
  ],
};
