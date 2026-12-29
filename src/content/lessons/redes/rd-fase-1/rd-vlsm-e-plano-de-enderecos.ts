import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "rd-vlsm-e-plano-de-enderecos",
  opening:
    "O conservatório Contratempo vai inaugurar uma nova ala na unidade `olaria` dentro do bloco `10.41.0.0/22` (1024 endereços). A equipe precisa acomodar o Wi-Fi da plateia com 400 celulares, salas de aula com 110 estações, estúdio de áudio com 50 dispositivos, gerência com 25 equipamentos e enlaces `/31` entre roteadores. Se cada setor recebesse um `/24` igual, faltaria espaço na plateia e sobraria desperdício nos enlaces. Como dividir o bloco com VLSM sem criar buracos nem sobreposições?",
  goal: "No fim você projeta planos de endereçamento IPv4 usando VLSM do maior bloco ao menor, valida ausência de sobreposições e implementa um alocador automático `alocar_vlsm(bloco_base, demandas)` em Python.",
  chapters: [
    {
      id: "o-que-e-vlsm-e-ordenacao",
      title: "O que é VLSM e a regra de alocar do maior para o menor",
      covers: [
        "rd-vlsm-e-plano-de-enderecos--o-que-e-vlsm",
        "rd-vlsm-e-plano-de-enderecos--regra-maior-para-menor",
      ],
      blocks: [
        {
          k: "texto",
          text: "VLSM (Variable Length Subnet Mask, máscara de sub-rede de tamanho variável) é a técnica de subdividir um mesmo bloco IPv4 em sub-redes de tamanhos diferentes, ajustando o prefixo `/n` à demanda real de cada setor. Em vez de cortar `10.41.0.0/22` em quatro `/24` idênticos, você entrega um `/23` (510 hosts úteis) para o Wi-Fi da plateia, um `/25` (126 úteis) para as salas de aula, um `/26` (62 úteis) para o áudio, um `/27` (30 úteis) para a gerência e blocos `/31` (2 úteis cada) para os enlaces ponto a ponto.",
        },
        {
          k: "texto",
          text: "O segredo para montar uma tabela VLSM limpa sem fragmentar o espaço em cacos é simples: ordene TODAS as demandas da MAIOR sub-rede para a MENOR antes de atribuir o primeiro endereço. Quando você aloca primeiro o `/23` em `10.41.0.0/23`, o próximo endereço livre (`10.41.2.0`) já está perfeitamente alinhado para receber um `/25`, um `/26`, um `/27` ou qualquer bloco menor. Se você invertesse a ordem e colocasse um `/31` em `10.41.0.0/31` no início, contaminaria todo o primeiro `/23` (`10.41.0.0` até `10.41.1.255`), obrigando a empurrar o `/23` para `10.41.2.0/23` e deixando quase 510 endereços picotados no começo.",
        },
        {
          k: "tabela",
          caption:
            "Plano VLSM completo para a nova ala da olaria dentro de 10.41.0.0/22 (números inventados)",
          head: ["Setor", "Demanda", "Prefixo", "Rede e Broadcast", "Hosts úteis"],
          rows: [
            ["Wi-Fi plateia", "400", "`/23`", "`10.41.0.0` a `10.41.1.255`", "510"],
            ["Salas e adm", "110", "`/25`", "`10.41.2.0` a `10.41.2.127`", "126"],
            ["Áudio e estúdio", "50", "`/26`", "`10.41.2.128` a `10.41.2.191`", "62"],
            ["Gerência", "25", "`/27`", "`10.41.2.192` a `10.41.2.223`", "30"],
            ["Enlaces p2p (3x)", "2 cada", "`/31`", "`10.41.2.224/31` a `.228/31`", "2 cada"],
            ["Loopbacks (4x)", "1 cada", "`/32`", "`10.41.2.230/32` a `.233/32`", "1 cada"],
          ],
        },
        {
          k: "texto",
          text: "Observe como o espaço livre que sobrou permanece limpo e contíguo: todo o bloco `10.41.3.0/24` (256 endereços) ficou intacto para uma expansão futura da unidade `olaria`, além da fatia final de `10.41.2.234` até `10.41.2.255`. Esse resultado só foi possível porque respeitamos a ordem decrescente de tamanho desde a primeira linha.",
        },
        {
          k: "comparacao",
          left: {
            title: "Alocar do maior bloco ao menor",
            verdict: "prefira",
            text: "Começa por `/23`, depois `/25`, `/26`, `/27` e `/31`. Cada bloco nasce alinhado na fronteira binária exata, sem buracos desperdiçados.",
          },
          right: {
            title: "Alocar na ordem em que os pedidos chegam",
            verdict: "evite",
            text: "Um `/31` no início bloqueia o alinhamento de um `/23` inteiro, fragmentando o espaço e aumentando o risco de sobreposição.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-vl-ordem-alocacao",
            kind: "ordenar",
            level: "aquecimento",
            title: "Ordem segura de alocação VLSM na olaria",
            prompt:
              "Ordene as demandas inventadas da nova ala da `olaria` na sequência correta de alocação VLSM (do maior bloco para o menor).",
            items: [
              "Wi-Fi de alunos e plateia: 400 dispositivos (/23)",
              "Salas de aula e administração: 110 dispositivos (/25)",
              "Rede de áudio e gravação: 50 dispositivos (/26)",
              "Gerência de switches e pontos de acesso: 25 dispositivos (/27)",
              "Enlace ponto a ponto entre roteadores (/31)",
            ],
            hints: [
              "Quanto MENOR o número do prefixo (`/23` < `/25` < `/26` < `/27` < `/31`), MAIOR o tamanho do bloco.",
            ],
            explain:
              "Ordenar do menor prefixo numérico (maior bloco) para o maior prefixo numérico (menor bloco) garante alinhamento automático em cada passo da alocação.",
          },
        },
      ],
    },
    {
      id: "alinhamento-sobreposicao-e-crescimento",
      title: "Alinhamento binário, sobreposição e margem de crescimento",
      covers: [
        "rd-vlsm-e-plano-de-enderecos--alinhamento-e-sobreposicao",
        "rd-vlsm-e-plano-de-enderecos--reservar-crescimento",
      ],
      blocks: [
        {
          k: "texto",
          text: "Cada bloco `/n` tem tamanho `T = 2^(32 - n)` endereços e só pode começar em um endereço inteiro múltiplo exato de `T`. Se um `/26` ocupa `10.41.2.0` a `10.41.2.63`, o próximo endereço livre é `.64`, que serve para outro `/26` ou para um `/27`, mas NÃO serve para iniciar um `/25` (que exige múltiplo de 128, ou seja, `.0` ou `.128`). Desrespeitar esse alinhamento gera sobreposição de faixas, fazendo com que dois setores diferentes recebam os mesmos IPs e os roteadores percam a noção de para qual interface entregar o tráfego.",
        },
        {
          k: "texto",
          text: "Outro erro caro de planejamento é dimensionar uma sub-rede no limite exato do dia da inauguração. Imagine uma sala de ensaio com 62 computadores hoje e previsão de 70 no próximo semestre. Um `/26` tem 62 endereços úteis, mas lembre de descontar 1 endereço para o gateway padrão: sobram apenas 61 para computadores, ou seja, nem a demanda atual cabe, quanto mais o crescimento futuro. Escolher um `/25` (126 úteis) ou deixar o bloco `/26` vizinho reservado para expansão futura evita ter que reendereçar o setor inteiro e atualizar todas as regras de firewall meses depois.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-vl-prefixo-para-hosts",
            kind: "numero",
            level: "aquecimento",
            title: "Escolhendo o prefixo certo com gateway e crescimento",
            prompt:
              "Uma sala de aula da `matriz` terá 62 estações hoje, 1 gateway padrão e previsão de chegar a 80 dispositivos no próximo ano. Qual é o número do prefixo CIDR mais ajustado (sem desperdiçar um `/24` inteiro) que acomoda 81 endereços úteis?",
            answer: 25,
            tolerance: 0,
            unit: "bits de prefixo (ex.: 25 para /25)",
            hints: [
              "Compare hosts úteis: `/26` oferece 62 úteis (insuficiente); `/25` oferece 126 úteis.",
            ],
            explain:
              "Como 81 ultrapassa o limite de 62 de um `/26`, o menor prefixo capaz de atender com folga sem subir para `/24` é o `/25` (126 endereços úteis).",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-vl-menor-prefixo",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Calcule o menor prefixo CIDR para uma demanda",
            prompt:
              "Complete `menor_prefixo(hosts_necessarios)` em Python para devolver o maior número de prefixo `/n` (ou seja, o menor bloco de endereços) capaz de acomodar `hosts_necessarios` endereços úteis:\n- Se `hosts_necessarios == 1`, devolva `32` (rota de host / loopback).\n- Se `hosts_necessarios == 2`, devolva `31` (enlace ponto a ponto RFC 3021).\n- Para `hosts_necessarios >= 3`, encontre o maior `n` (de `0` a `30`) tal que `(2 ** (32 - n)) - 2 >= hosts_necessarios`.\n- Se `hosts_necessarios <= 0` ou maior que `2**32 - 2`, lance `ValueError`.",
            setup: `def levantou_value_error(fn):
    try:
        fn()
        return False
    except ValueError:
        return True
`,
            starter: `def menor_prefixo(hosts_necessarios):
    if hosts_necessarios <= 0:
        raise ValueError("demanda deve ser positiva")
    return 24


print(menor_prefixo(50))
`,
            solution: `def menor_prefixo(hosts_necessarios):
    if not isinstance(hosts_necessarios, int) or isinstance(hosts_necessarios, bool):
        raise ValueError("demanda invalida")
    if hosts_necessarios <= 0 or hosts_necessarios > (1 << 32) - 2:
        raise ValueError("demanda fora do intervalo IPv4")
    if hosts_necessarios == 1:
        return 32
    if hosts_necessarios == 2:
        return 31
    for bits_host in range(2, 33):
        if (1 << bits_host) - 2 >= hosts_necessarios:
            return 32 - bits_host
    raise ValueError("demanda excede IPv4")


print(menor_prefixo(50))
`,
            tests: [
              {
                name: "trata casos especiais: 1 -> /32 e 2 -> /31",
                hint: "Em redes modernas, 1 host usa `/32` e enlace de 2 pontas usa `/31` (RFC 3021).",
                expr: "[menor_prefixo(1), menor_prefixo(2)]",
                expect: "[32, 31]",
              },
              {
                name: "calcula corretamente fronteiras exatas (30 -> /27, 62 -> /26, 63 -> /25)",
                hint: "62 cabe em `/26` (`64 - 2`), mas 63 exige subir para `/25` (`128 - 2`).",
                expr: "[menor_prefixo(30), menor_prefixo(62), menor_prefixo(63)]",
                expect: "[27, 26, 25]",
              },
              {
                name: "calcula demandas grandes como 400 -> /23 e 110 -> /25",
                expr: "[menor_prefixo(400), menor_prefixo(110)]",
                expect: "[23, 25]",
              },
              {
                name: "recusa zero ou negativo com ValueError",
                expr: "[levantou_value_error(lambda: menor_prefixo(0)), levantou_value_error(lambda: menor_prefixo(-10))]",
                expect: "[True, True]",
              },
            ],
            hints: [
              "Trate `1` (`/32`) e `2` (`/31`) antes do laço.",
              "Para `hosts >= 3`, teste `bits_host` a partir de `2` até que `(1 << bits_host) - 2 >= hosts_necessarios`.",
            ],
            explain:
              "Automatizar a escolha do prefixo evita o erro clássico de tentar encaixar 63 ou 64 hosts em um `/26` esquecendo rede e broadcast.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-vl-quiz-fragmentacao",
            kind: "quiz",
            level: "pratica",
            title: "Consequência de começar alocando os /31 no início do bloco",
            prompt:
              "Ao planejar `10.41.0.0/22` na `olaria`, um colega aloca `10.41.0.0/31` para o primeiro enlace entre roteadores e só depois tenta alocar a rede de 400 dispositivos (`/23`). Qual problema isso causa?",
            options: [
              {
                text: "O primeiro `/23` perde o alinhamento, empurrando a rede para `.2.0/23` e gerando buracos.",
                correct: true,
                feedback:
                  "Exato: um único `/31` em `10.41.0.0` ocupa 2 endereços dentro de `10.41.0.0/23`, impedindo que qualquer outro `/23` comece ali e deixando o restante fragmentado.",
              },
              {
                text: "O roteador rejeita `/31` porque enlaces ponto a ponto só podem existir em `192.168.0.0/16`.",
                correct: false,
                feedback:
                  "Prefixos `/31` funcionam em qualquer bloco IPv4 válido, incluindo `10.41.0.0/22`.",
              },
              {
                text: "A máscara `/23` passa a ter 254 hosts úteis em vez de 510.",
                correct: false,
                feedback:
                  "O tamanho de um `/23` é sempre 512 endereços (510 úteis); o defeito está no desperdício e na fragmentação do espaço livre.",
              },
              {
                text: "Não causa nenhum problema, porque o `/23` pode começar em `10.41.0.2/23`.",
                correct: false,
                feedback:
                  "`10.41.0.2/23` não é alinhado: ao aplicar a máscara `/23`, o endereço volta para `10.41.0.0/23`, sobrepondo o enlace `/31`.",
              },
            ],
            hints: [
              "Lembre que um `/23` dentro de `10.41.0.0/22` só pode começar em `10.41.0.0` ou `10.41.2.0`.",
            ],
            explain:
              "Reservar blocos grandes no começo e concentrar enlaces `/31` e loopbacks `/32` no final (ou numa faixa separada) mantém o plano limpo e expansível.",
          },
        },
      ],
    },
    {
      id: "infraestrutura-e-sumarizacao-por-unidade",
      title: "Faixas de infraestrutura e blocos sumarizáveis por unidade",
      covers: [
        "rd-vlsm-e-plano-de-enderecos--faixas-dedicadas-infraestrutura",
        "rd-vlsm-e-plano-de-enderecos--blocos-sumarizaveis-por-unidade",
      ],
      blocks: [
        {
          k: "texto",
          text: "Em redes reais como o Contratempo, não misturamos endereços de usuários com endereços de roteadores. Separar o topo de cada bloco para infraestrutura traz clareza operacional: na `matriz` (`10.40.0.0/16`), a faixa `10.40.254.0/24` é fatiada em enlaces `/31` do anel interno (`10.40.254.0/31`, `.2/31`, `.4/31`) e a faixa `10.40.255.0/24` fornece loopbacks `/32` (`10.40.255.1/32`). Com isso, regras de firewall, alertas de monitoramento e listas de acesso diferenciam com uma única linha o que é plano de infraestrutura e o que é rede de alunos.",
        },
        {
          k: "texto",
          text: "A mesma lógica hierárquica se aplica entre unidades físicas. Em vez de espalhar pedaços de `10.40.0.0/16` entre Matriz, Olaria e Farol, o Contratempo atribui um `/16` inteiro e contíguo por localidade: `10.40.0.0/16` para `matriz`, `10.41.0.0/16` para `olaria` e `10.42.0.0/16` para `farol`. Mesmo que cada unidade tenha dezenas de sub-redes internas, o roteador da `matriz` anuncia apenas UMA rota resumida (`10.40.0.0/16`) para o restante do conservatório, mantendo as tabelas de rotas enxutas e estáveis.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-vl-associar-faixas-contratempo",
            kind: "associar",
            level: "aquecimento",
            title: "Arquitetura hierárquica de endereços do Contratempo",
            prompt: "Relacione cada faixa do plano IPv4 do Contratempo ao seu papel na topologia.",
            pairs: [
              { left: "10.40.0.0/16", right: "Bloco sumarizado inteiro da sede Matriz" },
              { left: "10.42.0.0/16", right: "Bloco sumarizado inteiro do auditório Farol" },
              { left: "10.40.254.0/31", right: "Enlace ponto a ponto ligando dois roteadores" },
              { left: "10.40.255.1/32", right: "Interface loopback dedicada de gerência" },
            ],
            hints: [
              "Lembre da convenção: `40` = Matriz, `42` = Farol, `.254.` = enlaces `/31`, `.255.` = loopbacks `/32`.",
            ],
            explain:
              "Alocação hierárquica por localidade e faixas dedicadas no topo do bloco reduzem o tamanho das tabelas de roteamento e simplificam a operação.",
          },
        },
      ],
    },
    {
      id: "semantica-de-octetos",
      title: "Padronização semântica de octetos para leitura imediata",
      covers: ["rd-vlsm-e-plano-de-enderecos--padronizacao-semantica-de-octetos"],
      blocks: [
        {
          k: "texto",
          text: "Ao projetar uma rede corporativa ou de campus, você escolhe entre duas prioridades: compactação máxima (espremer sub-redes coladas umas nas outras quando o bloco é público e escasso) ou legibilidade operacional (usar blocos regulares quando há espaço privado RFC 1918 abundante em `10.0.0.0/8`). No meio de um incidente antes de um recital, ninguém quer perder cinco minutos procurando numa planilha de qual sala veio um alerta. Dar significado fixo aos octetos resolve isso. No Contratempo, o segundo octeto identifica sempre a unidade física (`40` = `matriz`, `41` = `olaria`, `42` = `farol`), e o terceiro octeto espelha a função da rede (`10` = `sala`/`piano`, `20` = `visita`, `30` = `gerencia`, `40` = `midia`).",
        },
        {
          k: "texto",
          text: "Basta bater o olho em `10.42.10.11` para ler instantaneamente: rede interna do Contratempo (`10`), unidade `farol` (`42`), segmento de produção/estúdio (`10`), estação `11` (`piano`). Já `10.40.30.53` revela sem abrir nenhum arquivo que se trata de um serviço na rede de `gerencia` (`30`) da `matriz` (`40`). Quando há espaço privado abundante em `10.0.0.0/8`, clareza humana vale mais do que espremer cada último endereço.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-vl-lacunas-semantica",
            kind: "lacunas",
            level: "aquecimento",
            title: "Decodificando endereços pela convenção do Contratempo",
            prompt:
              "Complete os octetos ou nomes conforme a convenção semântica do Contratempo (`40` Matriz, `41` Olaria, `42` Farol; `10` sala, `20` visita, `30` gerencia, `40` midia).",
            lang: "texto",
            template:
              "1. O endereco 10.40.40.20 pertence a unidade {{1}}, no segmento de {{2}}.\n2. O gateway da rede de gerencia (VLAN 30) da unidade olaria (41) usa o prefixo 10.{{3}}.{{4}}.0/24.",
            blanks: [
              { accept: ["matriz"], ignoreCase: true },
              { accept: ["midia", "mídia"], ignoreCase: true },
              { accept: ["41"] },
              { accept: ["30"] },
            ],
            hints: [
              "Segundo octeto: `40` = matriz, `41` = olaria. Terceiro octeto: `30` = gerencia, `40` = midia.",
            ],
            explain:
              "Um esquema semântico consistente transforma cada IP em uma etiqueta autodescritiva nos logs, gráficos e regras de segurança.",
          },
        },
      ],
    },
    {
      id: "matriz-de-enderecamento-e-validacao",
      title: "Matriz de endereçamento e validação contra sobreposições",
      covers: ["rd-vlsm-e-plano-de-enderecos--matriz-de-enderecamento"],
      blocks: [
        {
          k: "texto",
          text: "O entregável oficial de um projeto VLSM é a matriz de endereçamento: uma tabela documentando unidade, nome do setor, finalidade, prefixo CIDR, gateway padrão (em geral o primeiro endereço útil), faixa de hosts, broadcast e blocos livres reservados para expansão. À medida que a rede cresce, essa planilha evolui para uma fonte da verdade dedicada como o NetBox (estudado no Quadro 12), e a mesma disciplina de planejamento ganha um paralelo em IPv6 no Quadro 5.",
        },
        {
          k: "texto",
          text: "Uma boa matriz de endereçamento registra ainda quais endereços fixos dentro de cada sub-rede são reservados antes de liberar o restante para atribuição automática via DHCP (Quadro 4). Na `matriz`, por exemplo, `.1` fica fixo para o gateway padrão, `.2` a `.9` ficam reservados para redundância de roteadores ou switches de camada 3, e serviços estáveis como servidores de partituras, DNS e telemetria ocupam endereços documentados. Antes de configurar uma única interface de roteador, sempre valide sua matriz de forma automática para garantir que nenhum bloco invade o vizinho. Dois blocos `[inicio_a, fim_a]` e `[inicio_b, fim_b]` se sobrepõem se e somente se `inicio_a <= fim_b` e `inicio_b <= fim_a`. Um script curto em Python checa centenas de sub-redes em milissegundos e evita conflitos silenciosos em produção.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-vl-detectar-sobreposicao",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Audite uma lista de prefixos contra sobreposição",
            prompt:
              'Complete `tem_sobreposicao(blocos)` em Python (usando `ipaddress` ou aritmética de bits) recebendo uma lista de strings CIDR (como `["10.41.0.0/23", "10.41.2.0/25"]`):\n- Devolva `True` se houver pelo menos um par de blocos com algum endereço IPv4 em comum (inclusive blocos idênticos ou um contido dentro do outro).\n- Devolva `False` se todos os blocos forem disjuntos ou se a lista tiver 0 ou 1 elemento.\n- Normalize cada bloco para o endereço de rede (`strict=False` se usar `ipaddress`).',
            starter: `def tem_sobreposicao(blocos):
    return False


print(tem_sobreposicao(["10.41.0.0/23", "10.41.1.0/24"]))
`,
            solution: `import ipaddress


def tem_sobreposicao(blocos):
    redes = [ipaddress.IPv4Network(b.strip(), strict=False) for b in blocos]
    for i in range(len(redes)):
        for j in range(i + 1, len(redes)):
            if redes[i].overlaps(redes[j]):
                return True
    return False


print(tem_sobreposicao(["10.41.0.0/23", "10.41.1.0/24"]))
`,
            tests: [
              {
                name: "detecta sub-rede contida dentro de um /23",
                hint: "`10.41.1.0/24` está dentro de `10.41.0.0/23` (`10.41.0.0` até `10.41.1.255`).",
                expr: 'tem_sobreposicao(["10.41.0.0/23", "10.41.1.0/24"])',
                expect: "True",
              },
              {
                name: "aceita blocos VLSM adjacentes sem conflito",
                expr: 'tem_sobreposicao(["10.41.0.0/23", "10.41.2.0/25", "10.41.2.128/26", "10.41.2.192/27"])',
                expect: "False",
              },
              {
                name: "detecta blocos duplicados ou que só colidem no fim da lista",
                expr: 'tem_sobreposicao(["10.41.2.0/24", "10.41.0.0/24", "10.41.2.128/25"])',
                expect: "True",
              },
              {
                name: "lista vazia ou com um bloco nunca tem sobreposição",
                expr: '[tem_sobreposicao([]), tem_sobreposicao(["10.41.0.0/24"])]',
                expect: "[False, False]",
              },
            ],
            hints: [
              "Você pode usar `ipaddress.IPv4Network(b, strict=False)` e comparar todos os pares com `rede_a.overlaps(rede_b)`.",
              "Atenção: não compare apenas vizinhos consecutivos sem ordenar primeiro, pois blocos conflitantes podem estar separados na lista.",
            ],
            explain:
              "Uma checagem automática de sobreposição funciona como portão de segurança antes de aplicar qualquer plano de endereçamento novo em roteadores ou firewalls.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "rd-vl-alocar-vlsm",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Alocador VLSM automático para a ala da olaria",
    prompt:
      'Implemente `alocar_vlsm(bloco_base, demandas)` em Python para alocar sub-redes VLSM dentro de `bloco_base` (ex.: `"10.41.0.0/22"`):\n- `demandas` é uma lista de dicionários `{"nome": str, "hosts": int}`.\n- Calcule o menor prefixo necessário para cada demanda: `hosts == 1` -> `/32`, `hosts == 2` -> `/31` (RFC 3021), `hosts >= 3` -> maior prefixo `n <= 30` com `2^(32 - n) - 2 >= hosts`. Se `hosts <= 0`, lance `ValueError`.\n- Ordene as demandas do MAIOR bloco (menor número de prefixo) para o MENOR bloco; em caso de empate de prefixo, desempate por `nome` em ordem alfabética crescente.\n- Aloque cada sub-rede sequencialmente a partir do início do `bloco_base`, sempre respeitando o alinhamento binário do bloco.\n- Se alguma sub-rede ultrapassar o fim do `bloco_base`, lance `ValueError`.\n- Devolva uma lista de dicionários (na ordem de alocação) contendo: `nome`, `cidr` (ex.: `"10.41.0.0/23"`), `rede`, `broadcast` (`None` em `/31` e `/32`), `primeiro_util`, `ultimo_util`, `hosts_uteis`.\n- Se `demandas` for vazia, devolva `[]`.',
    setup: `def levantou_value_error(fn):
    try:
        fn()
        return False
    except ValueError:
        return True
`,
    starter: `def alocar_vlsm(bloco_base, demandas):
    if not demandas:
        return []
    return []


print(alocar_vlsm("10.41.0.0/24", [{"nome": "audio", "hosts": 50}, {"nome": "gerencia", "hosts": 20}]))
`,
    solution: `import ipaddress


def _prefixo_para(hosts):
    if not isinstance(hosts, int) or isinstance(hosts, bool) or hosts <= 0:
        raise ValueError("demanda de hosts invalida")
    if hosts == 1:
        return 32
    if hosts == 2:
        return 31
    for bits in range(2, 33):
        if (1 << bits) - 2 >= hosts:
            return 32 - bits
    raise ValueError("demanda excede IPv4")


def _int_para_ip(v):
    return str(ipaddress.IPv4Address(v))


def alocar_vlsm(bloco_base, demandas):
    base = ipaddress.IPv4Network(bloco_base.strip(), strict=False)
    if not demandas:
        return []

    preparadas = []
    for d in demandas:
        pref = _prefixo_para(d["hosts"])
        preparadas.append((pref, d["nome"]))
    preparadas.sort(key=lambda item: (item[0], item[1]))

    cursor = int(base.network_address)
    fim_base = int(base.broadcast_address)
    resultado = []

    for pref, nome in preparadas:
        tamanho = 1 << (32 - pref)
        if cursor % tamanho != 0:
            cursor = ((cursor // tamanho) + 1) * tamanho
        fim = cursor + tamanho - 1
        if fim > fim_base:
            raise ValueError("espaco insuficiente no bloco_base")

        rede = _int_para_ip(cursor)
        if pref == 32:
            bcast = None
            primeiro = rede
            ultimo = rede
            uteis = 1
        elif pref == 31:
            bcast = None
            primeiro = rede
            ultimo = _int_para_ip(cursor + 1)
            uteis = 2
        else:
            bcast = _int_para_ip(fim)
            primeiro = _int_para_ip(cursor + 1)
            ultimo = _int_para_ip(fim - 1)
            uteis = tamanho - 2

        resultado.append(
            {
                "nome": nome,
                "cidr": f"{rede}/{pref}",
                "rede": rede,
                "broadcast": bcast,
                "primeiro_util": primeiro,
                "ultimo_util": ultimo,
                "hosts_uteis": uteis,
            }
        )
        cursor = fim + 1

    return resultado


print(alocar_vlsm("10.41.0.0/24", [{"nome": "audio", "hosts": 50}, {"nome": "gerencia", "hosts": 20}]))
`,
    tests: [
      {
        name: "ordena do maior bloco ao menor mesmo quando demandas chegam fora de ordem",
        hint: "Aloque primeiro `/23` (400), depois `/25` (110), `/26` (50), `/27` (25), `/31` (2) e `/32` (1).",
        expr: '[(r["nome"], r["cidr"], r["hosts_uteis"]) for r in alocar_vlsm("10.41.0.0/22", [{"nome": "link1", "hosts": 2}, {"nome": "gerencia", "hosts": 25}, {"nome": "wifi", "hosts": 400}, {"nome": "salas", "hosts": 110}, {"nome": "audio", "hosts": 50}, {"nome": "lo1", "hosts": 1}])]',
        expect:
          "[('wifi', '10.41.0.0/23', 510), ('salas', '10.41.2.0/25', 126), ('audio', '10.41.2.128/26', 62), ('gerencia', '10.41.2.192/27', 30), ('link1', '10.41.2.224/31', 2), ('lo1', '10.41.2.226/32', 1)]",
      },
      {
        name: "desempata blocos de mesmo prefixo pelo nome em ordem alfabética",
        expr: '[(r["nome"], r["cidr"]) for r in alocar_vlsm("10.41.10.0/24", [{"nome": "sala-b", "hosts": 50}, {"nome": "sala-a", "hosts": 40}])]',
        expect: "[('sala-a', '10.41.10.0/26'), ('sala-b', '10.41.10.64/26')]",
      },
      {
        name: "preenche corretamente broadcast, primeiro_util e ultimo_util para /26, /31 e /32",
        expr: 'alocar_vlsm("10.41.20.0/25", [{"nome": "est", "hosts": 60}, {"nome": "p2p", "hosts": 2}, {"nome": "lo", "hosts": 1}])',
        expect:
          "[{'nome': 'est', 'cidr': '10.41.20.0/26', 'rede': '10.41.20.0', 'broadcast': '10.41.20.63', 'primeiro_util': '10.41.20.1', 'ultimo_util': '10.41.20.62', 'hosts_uteis': 62}, {'nome': 'p2p', 'cidr': '10.41.20.64/31', 'rede': '10.41.20.64', 'broadcast': None, 'primeiro_util': '10.41.20.64', 'ultimo_util': '10.41.20.65', 'hosts_uteis': 2}, {'nome': 'lo', 'cidr': '10.41.20.66/32', 'rede': '10.41.20.66', 'broadcast': None, 'primeiro_util': '10.41.20.66', 'ultimo_util': '10.41.20.66', 'hosts_uteis': 1}]",
      },
      {
        name: "lança ValueError quando a soma das demandas estoura o bloco_base",
        hint: "Verifique se o endereço final do bloco alocado ultrapassa `broadcast_address` do `bloco_base`.",
        expr: 'levantou_value_error(lambda: alocar_vlsm("10.41.30.0/25", [{"nome": "a", "hosts": 100}, {"nome": "b", "hosts": 50}]))',
        expect: "True",
      },
      {
        name: "lista vazia devolve lista vazia e demanda <= 0 lança ValueError",
        expr: '[alocar_vlsm("10.41.0.0/24", []), levantou_value_error(lambda: alocar_vlsm("10.41.0.0/24", [{"nome": "x", "hosts": 0}]))]',
        expect: "[[], True]",
      },
    ],
    hints: [
      "Ordene pela tupla `(prefixo, nome)` para alocar do maior bloco (menor prefixo) para o menor, desempatando por nome.",
      "Mantenha um ponteiro inteiro `cursor` avançando para `fim + 1` após cada sub-rede alocada.",
      "Confira `if fim > fim_base: raise ValueError(...)` antes de aceitar cada bloco.",
    ],
    explain:
      "Esse alocador reproduz o algoritmo VLSM clássico usado em ferramentas de IPAM: ordenar do maior para o menor, alinhar cada bloco e barrar automaticamente qualquer plano que estoure o espaço disponível.",
  },
  recap: [
    "VLSM ajusta o tamanho de cada sub-rede à demanda real, evitando desperdício em enlaces e falta de espaço em redes densas.",
    "Alocar sempre do maior bloco (menor `/n`) para o menor garante alinhamento binário e evita fragmentação.",
    "Dimensionar sub-redes com margem de crescimento e incluir o gateway na conta evita reendereçamentos futuros.",
    "Separar blocos sumarizáveis por unidade (`10.40/16`, `10.41/16`, `10.42/16`) e faixas dedicadas para `/31` e `/32` simplifica o roteamento e a operação.",
  ],
};
