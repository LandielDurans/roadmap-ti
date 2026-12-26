import type { Lesson } from "@/domain/lesson";

/**
 * O que o firewall responde, lendo `ufw status verbose` de cima para baixo: a primeira regra que casa
 * decide, e o padrão vale se nenhuma casar. Com porta (`T`), julga uma conexão. Sem porta, testa as
 * pontas de cada regra que aceita e acusa a que abre algo fora de `OK`. Assim qualquer conjunto de
 * regras equivalente é aceito, e uma regra a mais em qualquer porta aparece.
 */
const AVALIADOR = [
  'function n(a,p){split(a,p,".");return p[1]*16777216+p[2]*65536+p[3]*256+p[4]}',
  'function b(r,q){split(r,q,"/");return 2^(32-(q[2]==""?32:q[2]))}',
  "function c(i,r){return int(i/b(r))==int(n(r)/b(r))}",
  'function t(v,x,k,l,i,g){k=split(v,l,",");for(i=1;i<=k;i++){split(l[i],g,":");if(x>=g[1]+0&&x<=(g[2]==""?g[1]:g[2])+0)return 1}return 0}',
  'function d(P,x,s,r,j){for(j=1;j<=m;j++)if((po[j]==""||t(po[j],x))&&(pr[j]==""||pr[j]==P)&&c(s,fr[j])&&c(r,to[j]))return ac[j];return pol}',
  'function ok(x,e,k,l,i,g){k=split(OK,l,",");for(i=1;i<=k;i++){split(l[i],g," ");if(x==g[1]&&c(e,g[2]))return 1}return 0}',
  '{sub(/ +# .*$/," ")}',
  '/^Default/{pol=((D=="IN"?$2:$4)=="allow")?"passa":"barra"}',
  "/ (ALLOW|DENY|REJECT|LIMIT) (IN|OUT) /&&!/v6|::| on lo /{",
  'r="0.0.0.0/0";p="";x="";for(k=1;$k!~/^(ALLOW|DENY|REJECT|LIMIT)$/;k++){',
  'if($k=="OpenSSH"){p=22;x="tcp"}else if($k~/[.]/){r=$k}else if($k~/^[0-9]/){split($k,w,"/");p=w[1];x=w[2]}}',
  'f=$(k+2);if(f=="Anywhere")f="0.0.0.0/0";',
  'if($(k+1)==D){m++;to[m]=r;fr[m]=f;po[m]=p;pr[m]=x;ac[m]=($k=="ALLOW"||$k=="LIMIT")?"passa":"barra"}}',
  'END{if(T!=""){print d(P,T,n(S),n(R));exit}v="fechado";',
  'for(j=1;j<=m;j++)if(ac[j]=="passa"){e=D=="IN"?fr[j]:to[j];z=int(n(e)/b(e))*b(e);',
  'h=split(po[j]==""?"1,22,53,80,443,445,3306,3389,8400,65535":po[j],w,/[,:]/);',
  'for(i=1;i<=h;i++)for(u=0;u<2;u++)for(y=0;y<2;y++){a=z+y*(b(e)-1);q=u?"udp":"tcp";',
  'if((pr[j]==""||pr[j]==q)&&!ok(w[i],a)&&d(q,w[i],D=="IN"?a:n(M),D=="IN"?n(M):a)=="passa")v="aberto"}}print v}',
].join(" ");
const COPIAS = "10.30.0.20";
type Sentido = "IN" | "OUT";
const conexao = (dir: Sentido, proto: string, porta: number, de: string, para: string) =>
  `$(ufw status verbose | awk -v D=${dir} -v P=${proto} -v T=${porta} -v S=${de} -v R=${para} '${AVALIADOR}')`;
/** Entradas em TCP no servidor de cópias, de várias origens, com a mesma resposta. */
const entra = (resposta: "passa" | "barra", porta: number, ...origens: string[]) =>
  origens.map((de) => `[ ${conexao("IN", "tcp", porta, de, COPIAS)} = ${resposta} ]`).join(" && ");
/** Nenhuma regra abre porta ou endereço fora da lista, escrita como `porta rede`. */
const nadaAlem = (dir: Sentido, ...permitido: string[]) =>
  `[ $(ufw status verbose | awk -v D=${dir} -v M=${COPIAS} -v OK="${permitido.join(",")}" '${AVALIADOR}') = fechado ]`;
/** Nenhuma regra IPv6 aberta para a rede: `ufw allow 22/tcp` cria uma, e apagar pelo número a deixa. */
const semV6 = (dir: Sentido, porta = "") =>
  `! ufw status verbose | grep -E '^${porta}.*(ALLOW|LIMIT) ${dir} ' | grep -v ' on lo ' | grep -Eq '[(]v6[)]|::'`;
const LIGADO = "ufw status | grep -q '^Status: active'";

export const lesson: Lesson = {
  topicId: "cs-firewall-segmentacao-e-vpn",
  opening:
    "Às 9h12 a recepção abriu um anexo. Às 9h40 o servidor de cópias, no outro andar, estava cifrado. O firewall da empresa era caro, estava ligado e não registrou nada. Entre aquele computador e as cópias não havia firewall nenhum: era tudo uma rede só. Quantos caminhos existiam ali que ninguém nunca tinha usado para trabalhar?",
  goal: "No fim você escreve a lógica de um firewall com estado, separa uma rede em zonas, lê um túnel do WireGuard e configura um servidor que só fala com quem precisa, na entrada e na saída.",
  chapters: [
    {
      id: "o-que-ele-lembra",
      title: "O que um firewall lembra",
      covers: ["cs-firewall-segmentacao-e-vpn--firewall-com-estado"],
      blocks: [
        {
          k: "texto",
          text: "Um firewall olha cada pacote e decide: passa ou não. Ele compara origem, destino, protocolo e porta com uma lista de regras, de cima para baixo, e a primeira que casa decide. Se nenhuma casar, vale o padrão. O guia do NIST é direto: bloqueie tudo o que não foi expressamente permitido. Quem começa liberando e vai fechando sempre esquece alguma coisa. Quem começa fechado descobre o que faltou pelo telefone, e isso dá para consertar.",
        },
        {
          k: "texto",
          text: "Só com essa lista, uma conversa simples já complica. Um computador abre uma página: a pergunta sai para a porta 443, e a resposta volta para uma porta alta, sorteada na hora. Seria preciso liberar milhares de portas para as respostas. O firewall com estado resolve com memória. Ele guarda cada conexão que aceitou e reconhece a volta. Um pacote pode ser novo, de uma conexão estabelecida ou relacionado a uma, como o aviso de que o destino não existe. Só o novo passa pela lista.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Um servidor web em nftables",
          code: `table inet filtro {
  chain entrada {
    type filter hook input priority 0; policy drop;
    ct state established,related accept
    ct state invalid drop
    iif lo accept
    meta l4proto { icmp, ipv6-icmp } accept
    ip saddr 10.20.0.0/24 tcp dport 22 accept
    tcp dport 443 accept
  }
}`,
          notes: [
            { from: 3, text: "`policy drop` é o padrão: o que não casar com nada abaixo some." },
            {
              from: 4,
              to: 5,
              text: "A memória do firewall. Fica em cima porque a maioria dos pacotes é de conversa já aceita.",
            },
            {
              from: 6,
              to: 7,
              text: "A máquina falando com ela mesma, e as mensagens de controle, sem as quais o IPv6 nem funciona.",
            },
            { from: 8, text: "SSH só a partir da rede de administração." },
          ],
        },
        {
          k: "texto",
          text: "Onde pôr isso? Nos dois lugares. O firewall da rede fica entre as zonas e enxerga todo mundo de uma vez. O da própria máquina, `nftables`, `ufw` ou o do Windows, é o único que vê uma conversa entre vizinhos do mesmo switch, porque ela nunca passa pelo da rede. Era o caso da recepção com o servidor de cópias.",
        },
        {
          k: "texto",
          text: "Ao barrar, há duas escolhas. Descartar é o silêncio: quem tentou espera até desistir, e uma varredura fica lenta. Rejeitar devolve um não na hora. Use rejeitar dentro de casa, onde um programa travado por trinta segundos vira chamado, e descartar para a internet.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "um-firewall-com-memoria",
            title: "Um firewall com memória",
            level: "pratica",
            runtime: "python",
            prompt:
              'Escreva `passa(pacote, regras, conexoes)`. O pacote é uma tupla `(origem, porta_origem, destino, porta_destino)`. `conexoes` é um conjunto com os pacotes que abriram as conexões já aceitas.\n- Se o pacote é de uma conexão aceita, em qualquer um dos dois sentidos, devolva `True` sem olhar as regras.\n- Senão, percorra `regras` na ordem. A primeira que casar decide: `aceitar` devolve `True`, e `barrar`, `False`. Uma regra casa se a origem está na rede `de`, o destino está na rede `para` e a `porta` é a de destino. Porta `None` vale para todas.\n- Se nenhuma casar, devolva `False`.\n- Ao aceitar um pacote novo, guarde-o em `conexoes`.\nA biblioteca `ipaddress` responde se um endereço está numa rede: `ip_address("10.0.0.7") in ip_network("10.0.0.0/24")`.',
            starter: `from ipaddress import ip_address, ip_network

REGRAS = [
    {"de": "10.10.5.9/32", "para": "0.0.0.0/0", "porta": None, "acao": "barrar"},
    {"de": "10.10.0.0/16", "para": "10.30.0.20/32", "porta": 443, "acao": "aceitar"},
]


def passa(pacote, regras, conexoes):
    return True


conexoes = set()
print("pergunta:", passa(("10.10.4.2", 51000, "10.30.0.20", 443), REGRAS, conexoes))
print("resposta:", passa(("10.30.0.20", 443, "10.10.4.2", 51000), REGRAS, conexoes))
print("intruso:", passa(("10.30.0.20", 443, "10.10.4.3", 51000), REGRAS, conexoes))
`,
            solution: `from ipaddress import ip_address, ip_network

REGRAS = [
    {"de": "10.10.5.9/32", "para": "0.0.0.0/0", "porta": None, "acao": "barrar"},
    {"de": "10.10.0.0/16", "para": "10.30.0.20/32", "porta": 443, "acao": "aceitar"},
]


def casa(pacote, regra):
    origem, _, destino, porta = pacote
    return (
        ip_address(origem) in ip_network(regra["de"])
        and ip_address(destino) in ip_network(regra["para"])
        and regra["porta"] in (None, porta)
    )


def passa(pacote, regras, conexoes):
    origem, porta_origem, destino, porta_destino = pacote
    volta = (destino, porta_destino, origem, porta_origem)
    if pacote in conexoes or volta in conexoes:
        return True
    for regra in regras:
        if casa(pacote, regra):
            if regra["acao"] == "aceitar":
                conexoes.add(pacote)
                return True
            return False
    return False


conexoes = set()
print("pergunta:", passa(("10.10.4.2", 51000, "10.30.0.20", 443), REGRAS, conexoes))
print("resposta:", passa(("10.30.0.20", 443, "10.10.4.2", 51000), REGRAS, conexoes))
print("intruso:", passa(("10.30.0.20", 443, "10.10.4.3", 51000), REGRAS, conexoes))
`,
            tests: [
              {
                name: "sem regra que case, não passa",
                hint: "Depois do laço, devolva `False`. É o padrão que nega.",
                expr: `[passa(("10.10.4.2", 51000, "10.30.0.20", 22), REGRAS_DA_PROVA, set()), passa(("10.10.4.2", 51000, "10.30.0.20", 443), [], set())]`,
                expect: "[False, False]",
              },
              {
                name: "a regra confere origem, destino e porta de destino",
                hint: "São três condições juntas. A porta que interessa é a quarta posição da tupla.",
                expr: `[passa((o, po, d, p), REGRAS_DA_PROVA, set()) for o, po, d, p in [("10.10.4.2", 51000, "10.30.0.20", 443), ("10.11.4.2", 51000, "10.30.0.20", 443), ("10.10.4.2", 51000, "10.30.0.21", 443), ("10.10.4.2", 443, "10.30.0.20", 8080)]]`,
                expect: "[True, False, False, False]",
              },
              {
                name: "a primeira regra que casa decide",
                hint: "Pare no primeiro acerto. `10.10.5.9` está nas duas redes, e a regra que barra vem antes.",
                expr: `[passa(("10.10.5.9", 51000, "10.30.0.20", 443), r, set()) for r in (REGRAS_DA_PROVA, REGRAS_DA_PROVA[::-1])]`,
                expect: "[False, True]",
              },
              {
                name: "a resposta de uma conexão aceita volta sem regra",
                hint: "A volta é o pacote com os dois lados trocados. Procure os dois em `conexoes`.",
                expr: `(lambda c: [passa(("10.10.4.2", 51000, "10.30.0.20", 443), REGRAS_DA_PROVA, c), passa(("10.30.0.20", 443, "10.10.4.2", 51000), REGRAS_DA_PROVA, c), passa(("10.10.4.2", 51000, "10.30.0.20", 443), [], c)])(set())`,
                expect: "[True, True, True]",
              },
              {
                name: "resposta que ninguém pediu não passa",
                hint: "Outra porta ou outro computador é outra conexão. Compare a tupla inteira.",
                expr: `(lambda c: [passa(("10.10.4.2", 51000, "10.30.0.20", 443), REGRAS_DA_PROVA, c), passa(("10.30.0.20", 443, "10.10.4.2", 51001), REGRAS_DA_PROVA, c), passa(("10.30.0.20", 443, "10.10.4.3", 51000), REGRAS_DA_PROVA, c)])(set())`,
                expect: "[True, False, False]",
              },
              {
                name: "pacote barrado não entra na memória, e o aceito entra uma vez",
                hint: "Só chame `conexoes.add(pacote)` quando a regra for `aceitar`.",
                expr: `(lambda c: [passa(("10.10.5.9", 1, "10.30.0.20", 443), REGRAS_DA_PROVA, c), passa(("10.10.4.2", 2, "10.30.0.20", 443), REGRAS_DA_PROVA, c), passa(("10.30.0.20", 443, "10.10.4.2", 2), REGRAS_DA_PROVA, c), sorted(c)])(set())`,
                expect: "[False, True, True, [('10.10.4.2', 2, '10.30.0.20', 443)]]",
              },
              {
                name: "porta `None` vale para qualquer porta",
                expr: `[passa(("10.20.0.7", 9, "10.30.0.20", p), [{"de": "10.20.0.0/24", "para": "10.30.0.0/24", "porta": None, "acao": "aceitar"}], set()) for p in (22, 5432)]`,
                expect: "[True, True]",
              },
            ],
            setup: `REGRAS_DA_PROVA = [
    {"de": "10.10.5.9/32", "para": "0.0.0.0/0", "porta": None, "acao": "barrar"},
    {"de": "10.10.0.0/16", "para": "10.30.0.20/32", "porta": 443, "acao": "aceitar"},
]
`,
            hints: [
              "Comece pela memória: monte a tupla `volta` com os lados trocados e veja se alguma das duas está em `conexoes`.",
              'No laço, junte as três condições com `and`. Para a porta: `regra["porta"] is None or regra["porta"] == porta_destino`.',
              "Achou a primeira que casa? Se for `aceitar`, guarde e devolva `True`. Se não, devolva `False` ali mesmo.",
            ],
            explain:
              "A ordem inverteu a resposta do mesmo pacote com as mesmas regras. É por isso que uma regra nova no fim da lista às vezes não faz nada. Os firewalls de verdade ainda acompanham o encerramento da conexão e esquecem as paradas depois de um tempo. Daí a sessão que cai sozinha quando ninguém digita.",
          },
        },
      ],
    },
    {
      id: "a-saida",
      title: "A saída também é uma porta",
      covers: ["cs-firewall-segmentacao-e-vpn--filtrar-a-saida"],
      blocks: [
        {
          k: "texto",
          text: "Quase todo mundo cuida da entrada e deixa a saída livre. Agora olhe do lado de quem invadiu. O primeiro acesso é pequeno, e o que vem depois precisa da rede: baixar uma ferramenta, receber ordens, mandar os dados embora. Se o servidor só puder falar com o DNS interno e com o espelho de atualizações, cada um desses passos falha. E falha fazendo barulho.",
        },
        {
          k: "texto",
          text: "Na hora de escrever a lista, comece medindo. Deixe a saída aberta por duas semanas, com registro, e anote cada destino. Costuma aparecer o que ninguém documentou: a renovação do certificado, o relógio, a licença de um programa que telefona para o fabricante. Libere por destino e porta, com o motivo ao lado. Quando o destino muda de endereço toda hora, como numa nuvem, um proxy que confere o nome do site resolve melhor que uma lista de números.",
        },
        {
          k: "texto",
          text: "Esse barulho é o melhor alerta que uma rede pequena pode ter. Um servidor tem uma rotina curta e previsível: os mesmos três ou quatro destinos, nos mesmos horários. Uma tentativa barrada para um endereço novo é rara e quase nunca é engano. Já a estação de uma pessoa fala com a internet inteira, e ali o filtro é outro, por nome de site e por aplicativo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-servidor-que-ligou-para-fora",
            title: "O servidor que ligou para fora",
            level: "pratica",
            prompt:
              "Este é o registro de saída do servidor de cópias, `10.30.0.20`. A rotina dele cabe em três destinos: o DNS interno em `10.30.0.10`, o espelho de atualizações em `10.30.0.15` e o cofre de cópias em `10.30.0.40`. Marque as linhas que merecem investigação hoje.",
            lang: "texto",
            code: `02:00:04  udp 10.30.0.10:53      passou
02:00:09  tcp 10.30.0.15:443     passou
02:14:51  tcp 203.0.113.80:443   barrado
02:15:51  tcp 203.0.113.80:443   barrado
02:16:51  tcp 203.0.113.80:443   barrado
02:20:00  tcp 10.30.0.40:8400    passou
02:41:17  tcp 10.10.4.31:445     barrado
02:41:18  tcp 10.10.4.32:445     barrado
03:00:04  udp 10.30.0.10:53      passou`,
            lines: [3, 4, 5, 7, 8],
            hints: [
              "Compare cada destino com os três da rotina.",
              "Uma máquina de servidor batendo na porta 445 de estações também não é rotina.",
            ],
            explain:
              "Uma batida exata a cada 60 segundos para o mesmo endereço de fora parece um programa pedindo ordens, e não uma pessoa. Meia hora depois, a mesma máquina procura pastas compartilhadas, porta 445, em computadores vizinhos: é alguém tentando se espalhar. O firewall barrou tudo, e mesmo assim a história não acabou: o programa que tentou continua rodando no servidor de cópias.",
          },
        },
      ],
    },
    {
      id: "zonas",
      title: "Paredes por dentro",
      covers: [
        "cs-firewall-segmentacao-e-vpn--segmentacao-e-dmz",
        "cs-firewall-segmentacao-e-vpn--rede-de-administracao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Volte às 9h12. Numa rede plana com 120 máquinas, a da recepção alcança as outras 119. Segmentar é agrupar por função e escrever quais grupos conversam. A separação não evita o anexo aberto. Ela decide se o prejuízo é um computador ou o prédio.",
        },
        {
          k: "tabela",
          caption: "Quem começa conversa com quem (linha fala com coluna)",
          head: ["De / para", "Internet", "DMZ", "Servidores", "Administração"],
          rows: [
            ["Internet", "Mesma zona", "443 do site", "Nada", "Nada"],
            ["Estações", "Pelo filtro", "443 do site", "443 da agenda", "Nada"],
            ["DMZ", "Nada", "Mesma zona", "5432 do banco", "Nada"],
            ["Servidores", "Nada", "Nada", "Mesma zona", "Nada"],
            ["Administração", "Nada", "22", "22", "Mesma zona"],
            ["Visitantes e aparelhos", "Sim", "443 do site", "Nada", "Nada"],
          ],
        },
        {
          k: "texto",
          text: "A DMZ é a zona do que precisa atender a internet. Se o site for invadido, quem entrou está num quarto com uma porta só, a do banco. Repare que a DMZ nunca começa conversa com a internet. As VLANs fazem a divisão no switch, e por si só não protegem: se o roteador entre elas repassa tudo, você tem duas redes com nomes bonitos e o mesmo caminho aberto. Quem separa é a regra.",
        },
        {
          k: "texto",
          text: "Dentro da zona das estações há um ajuste que rende muito: elas quase nunca precisam falar umas com as outras. Bloqueie. O programa malicioso que abre pastas compartilhadas de mesa em mesa perde o caminho, e ninguém percebe a mudança, fora uma impressora que alguém compartilhava escondido. É o melhor resultado por minuto de trabalho desta aula.",
        },
        {
          k: "texto",
          text: "A zona que mais importa é a da administração. O painel do firewall, o dos servidores virtuais e o das cópias mandam em todo o resto, então nenhum deles aparece para as estações, e muito menos para a internet. Quem administra entra numa máquina de salto, com segundo fator, e dali alcança os painéis. Tudo passa por um ponto só, com registro. Painel de equipamento exposto na internet é uma porta de entrada que aparece ano após ano no catálogo KEV.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "cada-um-na-sua-zona",
            title: "Cada um na sua zona",
            level: "aquecimento",
            prompt:
              "A clínica vai dividir a rede. Ligue cada item ao lugar dele e à regra que o acompanha.",
            pairs: [
              {
                left: "Site de agendamento, aberto ao público",
                right: "DMZ: recebe da internet, e só alcança o banco",
              },
              {
                left: "Banco com os prontuários",
                right: "Servidores: responde a dois sistemas, e a mais ninguém",
              },
              {
                left: "Painel que liga e apaga máquinas virtuais",
                right: "Administração: só pela máquina de salto",
              },
              {
                left: "Televisão da sala de espera",
                right: "Aparelhos: navega e não enxerga nada aqui dentro",
              },
            ],
            hints: [
              "Pergunte de cada um: quem precisa começar conversa com ele?",
              "A televisão nunca recebe atualização, e ninguém confia nela. O que ela precisa alcançar?",
            ],
            explain:
              "A televisão é o caso esquecido. Câmera, impressora e termostato rodam programa velho e ficam ligados na mesma rede do servidor. Ponha-os numa zona em que o pior que acontece é a tela apagar.",
          },
        },
      ],
    },
    {
      id: "o-tunel",
      title: "O túnel, e o que ele não limpa",
      covers: ["cs-firewall-segmentacao-e-vpn--vpn-e-wireguard"],
      blocks: [
        {
          k: "texto",
          text: "Uma VPN leva pacotes de uma rede privada por dentro da internet, cifrados. Três famílias dominam. IPsec é o padrão entre equipamentos de rede e liga filiais. As de TLS passam por quase qualquer firewall, porque parecem um site. O WireGuard é o mais novo e o menor: cada ponta tem um par de chaves, como no SSH, e uma lista de endereços por chave.",
        },
        {
          k: "texto",
          text: "Essa lista se chama `AllowedIPs` e faz duas coisas. Ao enviar, funciona como rota: diz por qual túnel aquele destino vai. Ao receber, funciona como controle: só aceita pacote cuja origem esteja na lista daquela chave. No servidor, `AllowedIPs = 10.99.0.7/32` ao lado da chave da Lia significa que só ela consegue aparecer como `10.99.0.7`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "o-tunel-da-lia",
            title: "O túnel da Lia",
            level: "pratica",
            prompt:
              "A Lia trabalha de casa e só usa a agenda, em `10.30.0.20`. No túnel, o endereço dela é `10.99.0.7`. O roteador de casa esquece conexões paradas, então o notebook manda um sinal a cada 25 segundos. Complete os dois lados com o menor acesso que funciona. Um endereço só, no WireGuard, se escreve com `/32`.",
            lang: "texto",
            template: `# notebook da Lia
[Interface]
Address = {{1}}
PrivateKey = <nunca sai deste computador>

[Peer]
PublicKey = <chave pública do servidor>
Endpoint = vpn.clinica.example:51820
AllowedIPs = {{2}}
PersistentKeepalive = {{3}}

# servidor, trecho da Lia
[Peer]
PublicKey = <chave pública da Lia>
AllowedIPs = {{4}}`,
            blanks: [
              { accept: ["10.99.0.7/32", "10.99.0.7", "10.99.0.7/24"] },
              { accept: ["10.30.0.20/32", "10.30.0.20"] },
              { accept: ["25"] },
              { accept: ["10.99.0.7/32", "10.99.0.7"] },
            ],
            hints: [
              "No notebook, `AllowedIPs` diz o que vai pelo túnel: só o endereço da agenda.",
              "No servidor, `AllowedIPs` diz que endereço aquela chave pode usar: o da Lia.",
            ],
            explain:
              "Há uma pegadinha. O arquivo do notebook é da Lia, e ela pode trocar o `AllowedIPs` dela por `0.0.0.0/0` e tentar a rede toda. Aquela linha organiza o tráfego e não limita ninguém. Quem limita é o firewall do servidor de VPN, com uma regra de `10.99.0.7` para `10.30.0.20`. Ele pode confiar nesse endereço de origem justamente por causa da quarta lacuna.",
          },
        },
        {
          k: "texto",
          text: "O túnel protege o caminho entre as pontas. Se o notebook está infectado, o programa malicioso viaja cifrado junto com o trabalho. Por isso VPN não é passe livre: a pessoa conectada continua numa zona, com regras. E o próprio servidor de VPN é um equipamento exposto à internet, com falhas que saem no KEV. Ele entra no topo da sua fila de atualização.",
        },
      ],
    },
    {
      id: "sem-propaganda",
      title: "Confiança zero, sem propaganda",
      covers: ["cs-firewall-segmentacao-e-vpn--confianca-zero"],
      blocks: [
        {
          k: "texto",
          text: "Zonas ainda carregam uma ideia antiga: quem está dentro é de confiança. A confiança zero tira essa premissa. Na descrição do NIST, na SP 800-207, a localização na rede não concede nada. Cada acesso a cada sistema é decidido na hora, por sessão, com o menor privilégio, olhando quem pede, em que estado está o aparelho e o contexto. O documento diz também que isso é um conjunto de princípios, e não uma arquitetura única. Ninguém vende pronto.",
        },
        {
          k: "tabela",
          caption: "O mesmo pedido, visto pelos dois modelos",
          head: ["Pedido", "Rede com muro", "Confiança zero"],
          rows: [
            [
              "Bia, no notebook da clínica, na recepção",
              "Passa: está dentro",
              "Passa: pessoa, aparelho e sistema conferem",
            ],
            [
              "Bia, no mesmo notebook, de casa",
              "Barrada, ou VPN para tudo",
              "Passa, com a mesma decisão",
            ],
            [
              "Conta da Bia num computador desconhecido, dentro da clínica",
              "Passa: está dentro",
              "Barrado: aparelho desconhecido",
            ],
          ],
        },
        {
          k: "texto",
          text: "Dá para caminhar para lá sem jogar nada fora. Comece por um sistema: ponha na frente dele um ponto que confere a identidade, com segundo fator, e o estado do aparelho. Depois feche o acesso direto pela rede. Repita com o próximo. As zonas continuam valendo como segunda barreira, para o dia em que a primeira falhar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "confianca-zero-na-caixa",
            title: "Confiança zero na caixa",
            level: "pratica",
            prompt:
              "Um fornecedor oferece um produto de confiança zero. Na demonstração, a pessoa entra com segundo fator, o aplicativo conecta e ela alcança todos os sistemas internos, como se estivesse no escritório. O que falta para merecer o nome?",
            options: [
              {
                text: "Decidir a cada sistema pedido, por pessoa e aparelho, em vez de abrir a rede toda",
                correct: true,
                feedback:
                  "O produto mostrado é uma VPN com um login melhor. Depois de conectar, a confiança vem do lugar, e é isso que o modelo elimina.",
              },
              {
                text: "Cifrar o tráfego de ponta a ponta com um algoritmo mais novo do que o da VPN antiga",
                correct: false,
                feedback:
                  "Cifrar é necessário nos dois modelos. A demonstração não falhou aí: falhou em dar tudo depois da entrada.",
              },
              {
                text: "Tirar os firewalls e as zonas, porque o modelo dispensa qualquer barreira de rede",
                correct: false,
                feedback:
                  "O modelo não depende delas para confiar, e continua se beneficiando delas. Sem zonas, um servidor invadido volta a alcançar todos.",
              },
              {
                text: "Pedir a senha de novo a cada dez minutos, para confirmar que ainda é a mesma pessoa",
                correct: false,
                feedback:
                  "Cansa a pessoa e não muda o alcance. A decisão contínua usa sinais como o estado do aparelho, sem interromper.",
              },
            ],
            hints: [
              "O login está ótimo. O que acontece um segundo depois dele?",
              "Procure a frase da demonstração que ainda trata a rede como lugar de confiança.",
            ],
            explain:
              'A pergunta que desmonta uma demonstração é simples: depois de entrar, o que esta pessoa alcança que ela não precisa? Se a resposta for "a rede", o muro só mudou de endereço.',
          },
        },
      ],
    },
    {
      id: "ver-e-revisar",
      title: "Ver o que passa, revisar o que ficou",
      covers: [
        "cs-firewall-segmentacao-e-vpn--deteccao-na-rede",
        "cs-firewall-segmentacao-e-vpn--revisar-regras",
      ],
      blocks: [
        {
          k: "texto",
          text: "O firewall decide, e não conta o que havia dentro. Dois programas livres completam a vista. O Suricata compara o tráfego com regras que descrevem ataques conhecidos e avisa, ou bloqueia se estiver no meio do caminho. O Zeek só escuta e escreve: cada conexão, cada nome consultado, cada certificado, em arquivos fáceis de pesquisar. Um responde agora. O outro responde três semanas depois, quando você descobrir o que procurar.",
        },
        {
          k: "texto",
          text: "O lugar do sensor decide o que ele vê. Na saída para a internet, ele acha o computador que liga para fora. Entre estações e servidores, acha quem está se espalhando. Se você só puder ter um, comece pelo ponto em que as zonas se encontram. E dê a ele o mesmo cuidado de um cofre: quem invade o sensor passa a ver a rede inteira.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-que-o-tls-esconde",
            title: "O que o TLS esconde",
            level: "aquecimento",
            prompt:
              "Um sensor na saída da rede observa uma visita comum a um site com HTTPS, sem ter chave nenhuma. O que ele ainda enxerga? Marque todas.",
            options: [
              {
                text: "Os endereços e as portas dos dois lados",
                correct: true,
                feedback: "Sem isso o pacote não chegaria. Ficam fora da parte cifrada.",
              },
              {
                text: "A hora, a duração e quantos bytes foram em cada direção",
                correct: true,
                feedback:
                  "É o que denuncia um envio de 4 GB às três da manhã, sem precisar ler um byte do conteúdo.",
              },
              {
                text: "O nome do site, na maioria das conexões",
                correct: true,
                feedback:
                  "O navegador ainda manda o nome aberto no começo da conversa. A extensão que o cifra, o ECH, já é norma e não está em todo lugar.",
              },
              {
                text: "O caminho da página e o que foi digitado no formulário",
                correct: false,
                feedback: "Vão dentro do túnel. O sensor sabe qual site, e não qual página.",
              },
              {
                text: "O cookie de sessão da pessoa",
                correct: false,
                feedback:
                  "Também vai cifrado. Quem o rouba age no computador ou no site, e não no caminho.",
              },
            ],
            hints: [
              "Pense no envelope e na carta. O que o carteiro precisa ler?",
              "Três das cinco ficam do lado de fora.",
            ],
            explain:
              "Os metadados bastam para muita detecção: destino raro, volume fora do comum, batida regular. Abrir o TLS no meio do caminho é possível em computador da empresa, mas cria um ponto que lê tudo, inclusive o banco e o médico das pessoas. Pese com o jurídico antes.",
          },
        },
        {
          k: "texto",
          text: 'Regras envelhecem. O fornecedor foi embora e a exceção dele ficou. Alguém escreveu "temporário" em 2023. Uma regra larga lá em cima engoliu as cuidadosas embaixo, que nunca mais decidiram nada. A cada trimestre, percorra a lista com três perguntas: quem pediu, ainda usa, dá para apertar? Teste dos dois lados, o que deve passar e o que não deve. Guarde a configuração no Git, para toda mudança ter autor e motivo. Parte dessa revisão um programa faz melhor.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "regras-que-nao-fazem-nada",
            title: "Regras que não fazem nada",
            level: "pratica",
            runtime: "python",
            prompt:
              "Escreva duas funções para a revisão. As regras têm o mesmo formato do primeiro exercício, e o número de uma regra é a posição dela, a partir de 1.\n- `sem_efeito(regras)`: lista dos números das regras que nunca decidem, porque alguma regra anterior, sozinha, já cobre tudo o que elas cobrem. Uma cobre a outra se a rede `de` contém a `de` dela, a rede `para` contém a `para` dela, e a porta é `None` ou igual. A ação não importa.\n- `largas(regras, publicas)`: lista dos números das regras de `aceitar` que valem para qualquer porta, ou que aceitam qualquer origem (`0.0.0.0/0`) numa porta fora do conjunto `publicas`.\n`rede_a.subnet_of(rede_b)` diz se a rede A está inteira dentro da B.",
            starter: `from ipaddress import ip_network

REGRAS = [
    {"de": "10.20.0.0/24", "para": "10.30.0.0/24", "porta": 22, "acao": "aceitar"},
    {"de": "10.0.0.0/8", "para": "10.30.0.20/32", "porta": None, "acao": "aceitar"},
    {"de": "10.10.5.9/32", "para": "10.30.0.20/32", "porta": None, "acao": "barrar"},
    {"de": "0.0.0.0/0", "para": "10.40.0.10/32", "porta": 443, "acao": "aceitar"},
    {"de": "0.0.0.0/0", "para": "10.40.0.10/32", "porta": 3389, "acao": "aceitar"},
]


def sem_efeito(regras):
    return []


def largas(regras, publicas):
    return []


print("sem efeito:", sem_efeito(REGRAS))
print("largas:", largas(REGRAS, {443}))
`,
            solution: `from ipaddress import ip_network

REGRAS = [
    {"de": "10.20.0.0/24", "para": "10.30.0.0/24", "porta": 22, "acao": "aceitar"},
    {"de": "10.0.0.0/8", "para": "10.30.0.20/32", "porta": None, "acao": "aceitar"},
    {"de": "10.10.5.9/32", "para": "10.30.0.20/32", "porta": None, "acao": "barrar"},
    {"de": "0.0.0.0/0", "para": "10.40.0.10/32", "porta": 443, "acao": "aceitar"},
    {"de": "0.0.0.0/0", "para": "10.40.0.10/32", "porta": 3389, "acao": "aceitar"},
]


def cobre(antes, depois):
    return (
        ip_network(depois["de"]).subnet_of(ip_network(antes["de"]))
        and ip_network(depois["para"]).subnet_of(ip_network(antes["para"]))
        and antes["porta"] in (None, depois["porta"])
    )


def sem_efeito(regras):
    return [
        i + 1
        for i, regra in enumerate(regras)
        if any(cobre(antes, regra) for antes in regras[:i])
    ]


def largas(regras, publicas):
    achadas = []
    for numero, regra in enumerate(regras, start=1):
        if regra["acao"] != "aceitar":
            continue
        aberta = regra["de"] == "0.0.0.0/0" and regra["porta"] not in publicas
        if regra["porta"] is None or aberta:
            achadas.append(numero)
    return achadas


print("sem efeito:", sem_efeito(REGRAS))
print("largas:", largas(REGRAS, {443}))
`,
            tests: [
              {
                name: "acha a regra que barra e nunca é lida",
                hint: "Compare cada regra só com as que vêm antes: `regras[:i]`.",
                expr: `sem_efeito([_r("10.0.0.0/8", "10.30.0.20/32", None), _r("10.10.5.9/32", "10.30.0.20/32", None, "barrar")])`,
                expect: "[2]",
              },
              {
                name: "na ordem contrária, as duas têm efeito",
                hint: "A regra estreita na frente da larga continua decidindo.",
                expr: `sem_efeito([_r("10.10.5.9/32", "10.30.0.20/32", None, "barrar"), _r("10.0.0.0/8", "10.30.0.20/32", None)])`,
                expect: "[]",
              },
              {
                name: "a regra que cobre pode estar várias linhas acima",
                hint: "Compare com todas as anteriores, e não só com a vizinha de cima.",
                expr: `sem_efeito([_r("10.0.0.0/8", "10.30.0.20/32", None), _r("10.20.0.0/24", "10.40.0.0/24", 22), _r("10.10.5.9/32", "10.30.0.20/32", None, "barrar")])`,
                expect: "[3]",
              },
              {
                name: "porta diferente não cobre, e porta `None` cobre todas",
                hint: "A regra de antes cobre se a porta dela é `None` ou é a mesma. O contrário não vale.",
                expr: `[sem_efeito([_r("10.0.0.0/8", "10.0.0.0/8", a), _r("10.1.0.0/16", "10.2.0.0/16", b)]) for a, b in [(22, 443), (None, 443), (443, 443), (443, None)]]`,
                expect: "[[], [2], [2], []]",
              },
              {
                name: "precisa conter a origem e o destino",
                hint: "São duas redes a comparar. Uma só não basta.",
                expr: `[sem_efeito([_r("10.0.0.0/8", "10.30.0.0/24", 22), _r("10.1.0.0/16", "10.40.0.0/24", 22)]), sem_efeito([_r("10.1.0.0/16", "10.30.0.0/24", 22), _r("10.0.0.0/8", "10.30.0.0/24", 22)])]`,
                expect: "[[], []]",
              },
              {
                name: "regra repetida conta uma vez, na segunda aparição",
                expr: `sem_efeito([_r("10.1.0.0/16", "10.2.0.0/16", 22)] * 3)`,
                expect: "[2, 3]",
              },
              {
                name: "`largas` aponta porta aberta para todos fora das públicas e qualquer porta",
                hint: "São dois motivos separados por `or`. Regra que barra nunca é larga.",
                expr: `largas([_r("0.0.0.0/0", "10.40.0.10/32", 443), _r("0.0.0.0/0", "10.40.0.10/32", 3389), _r("10.1.0.0/16", "10.30.0.0/24", None), _r("0.0.0.0/0", "10.0.0.0/8", None, "barrar"), _r("10.20.0.0/24", "10.30.0.0/24", 22), _r("0.0.0.0/0", "10.40.0.10/32", None)], {443, 80})`,
                expect: "[2, 3, 6]",
              },
            ],
            setup: `def _r(de, para, porta, acao="aceitar"):
    return {"de": de, "para": para, "porta": porta, "acao": acao}
`,
            hints: [
              "Escreva antes uma função `cobre(antes, depois)` com as três condições.",
              '`ip_network(depois["de"]).subnet_of(ip_network(antes["de"]))` responde pela origem. Repita para o destino.',
              "`any(cobre(antes, regra) for antes in regras[:i])` diz se alguma anterior já resolveu o caso.",
            ],
            explain:
              "No exemplo, a regra 3 foi escrita às pressas para isolar um computador infectado, e a regra 2, larga, já tinha aceitado tudo dele. Quem olhou a lista viu a palavra `barrar` e ficou tranquilo. O programa só acha a regra coberta por uma outra sozinha. Quando duas juntas cobrem uma terceira, ele não vê, e o contador de uso do próprio firewall ajuda: regra com zero acertos em três meses merece pergunta.",
          },
        },
        {
          k: "texto",
          text: "No Ubuntu, quem escreve as regras por você é o `ufw`. A frase tem sempre a mesma forma: ação, origem, destino, porta. `allow from REDE to any port 443 proto tcp` libera a entrada para uma origem só. Para a saída, entra um `out`: `allow out to ENDEREÇO port 123 proto udp`. Aqui, o servidor da agenda ganha paredes:",
        },
        {
          k: "terminal",
          title: "O servidor da agenda, regra por regra",
          lines: [
            { cmd: "sudo ufw status numbered" },
            {
              out: `Status: active

     To                         Action      From
     --                         ------      ----
[ 1] 80/tcp                     ALLOW IN    Anywhere
[ 2] 5432/tcp                   ALLOW IN    10.30.0.0/24
[ 3] 80/tcp (v6)                ALLOW IN    Anywhere (v6)`,
            },
            { cmd: "sudo ufw insert 1 deny from 10.30.0.90" },
            { out: "Rule inserted" },
            { cmd: "sudo ufw allow from 10.40.0.0/24 to any port 443 proto tcp" },
            { out: "Rule added" },
            { cmd: "sudo ufw delete allow 80/tcp" },
            { out: "Rule deleted\nRule deleted (v6)" },
            { cmd: "sudo ufw allow out to 10.30.0.5 port 123 proto udp" },
            { out: "Rule added" },
            { cmd: "sudo ufw default deny outgoing" },
            {
              out: "Default outgoing policy changed to 'deny'\n(be sure to update your rules accordingly)",
            },
            { cmd: "sudo ufw status numbered" },
            {
              out: `Status: active

     To                         Action      From
     --                         ------      ----
[ 1] Anywhere                   DENY IN     10.30.0.90
[ 2] 5432/tcp                   ALLOW IN    10.30.0.0/24
[ 3] 443/tcp                    ALLOW IN    10.40.0.0/24
[ 4] 10.30.0.5 123/udp          ALLOW OUT   Anywhere                   (out)`,
            },
          ],
        },
        {
          k: "texto",
          text: "Três detalhes decidem. Regra nova vai para o fim da lista, e por isso a que barra um endereço entra com `insert 1`, na frente das que aceitam. Regra sem endereço nenhum vale para todos e nasce em dobro, uma linha para IPv4 e outra `(v6)`. E `delete` aceita a frase inteira, que apaga as duas, ou o número, como em `sudo ufw delete 3`, que apaga só aquela e renumera o resto. O padrão, com `default`, decide o que sobrar.",
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "o-servidor-de-copias",
    title: "O servidor de cópias, desta vez com paredes",
    level: "desafio",
    prompt:
      "Este é o servidor de cópias da abertura, `10.30.0.20`, já reinstalado. As regras do `ufw` vieram do antigo: veja com `sudo ufw status numbered`. Deixe o firewall ligado, negando por padrão na entrada e na saída, com estas exceções:\n- SSH (22/tcp) só a partir da administração, `10.20.0.0/24`.\n- Agente de cópia (8400/tcp) só a partir dos servidores, `10.30.0.0/24`.\n- O servidor `10.30.0.66` está sob investigação: nada dele entra, nem na 8400.\n- Saída só para o DNS interno, `10.30.0.10` na 53/udp, para o espelho de atualizações, `10.30.0.15` na 443/tcp, e para o cofre de cópias, `10.30.0.40` na 8400/tcp.\nNenhuma outra porta, origem ou destino passa, nem pelas regras marcadas com `(v6)`.",
    setup: {
      files: {
        "/etc/ufw/ufw.conf": "ENABLED=yes\nLOGLEVEL=low\n",
        "/etc/ufw/user.rules": `### tuple ### allow tcp 22 0.0.0.0/0 any 0.0.0.0/0 in
### tuple ### allow tcp 8400 0.0.0.0/0 any 10.30.0.0/24 in
### tuple ### allow any any 0.0.0.0/0 any 10.10.0.0/16 in
`,
        "/etc/ufw/user6.rules": "### tuple ### allow tcp 22 ::/0 any ::/0 in\n",
      },
      ports: [{ proto: "tcp", port: 8400, process: "agente-copia", pid: 2300 }],
    },
    goals: [
      {
        name: "O firewall está ligado e nega por padrão nos dois sentidos",
        check: `${LIGADO} && ufw status verbose | grep -Eq '^Default: (deny|reject) \\(incoming\\), (deny|reject) \\(outgoing\\)'`,
        hint: "A saída tem o próprio padrão: `sudo ufw default deny outgoing`.",
      },
      {
        name: "O SSH entra só pela rede de administração",
        check: `${LIGADO} && ${entra("passa", 22, "10.20.0.7", "10.20.0.250")} && ${entra("barra", 22, "10.10.4.9", "10.30.0.30", "10.21.0.7", "203.0.113.5")} && ${semV6("IN", "(22|OpenSSH)")}`,
        hint: "Crie a regra estreita com `sudo ufw allow from REDE to any port 22 proto tcp` e apague a que vale para todos. Ela aparece duas vezes: a linha `(v6)` também conta.",
      },
      {
        name: "O agente de cópia atende só os servidores",
        check: `${LIGADO} && ${entra("passa", 8400, "10.30.0.30", "10.30.0.201")} && ${entra("barra", 8400, "10.10.4.9", "10.20.0.7", "203.0.113.5")} && ${semV6("IN", "8400")}`,
        hint: "Uma das regras antigas deixa a rede de estações, `10.10.0.0/16`, entrar em qualquer porta.",
      },
      {
        name: "O servidor sob investigação não entra em porta nenhuma",
        check: `${LIGADO} && ${[22, 80, 445, 8400].map((porta) => entra("barra", porta, "10.30.0.66")).join(" && ")} && ${entra("passa", 8400, "10.30.0.65", "10.30.0.67")}`,
        hint: "A primeira regra que casa decide, e a dos servidores já aceita o `10.30.0.66`. `sudo ufw insert 1 deny from ENDEREÇO` põe a nova na frente.",
      },
      {
        name: "Nenhuma outra porta ou origem entra, nem por IPv6",
        check: `${LIGADO} && ${nadaAlem("IN", "22 10.20.0.0/24", "8400 10.30.0.0/24")} && ${semV6("IN")}`,
        hint: "Leia `sudo ufw status numbered` linha por linha: todo `ALLOW IN` precisa ser um dos dois do enunciado, com a origem e a porta certas. Linha `(v6)` com `ALLOW` sobra.",
      },
      {
        name: "A saída alcança só o DNS, o espelho e o cofre",
        check: `${LIGADO} && [ ${conexao("OUT", "udp", 53, COPIAS, "10.30.0.10")} = passa ] && [ ${conexao("OUT", "tcp", 443, COPIAS, "10.30.0.15")} = passa ] && [ ${conexao("OUT", "tcp", 8400, COPIAS, "10.30.0.40")} = passa ] && [ ${conexao("OUT", "tcp", 443, COPIAS, "203.0.113.80")} = barra ] && ${nadaAlem("OUT", "53 10.30.0.10", "443 10.30.0.15", "8400 10.30.0.40")} && ${semV6("OUT")}`,
        hint: "Regra de saída leva `out`, o endereço e a porta: `sudo ufw allow out to 10.30.0.10 port 53 proto udp`. São três, e sem a porta a regra abre todas.",
      },
    ],
    solution: [
      "sudo ufw status numbered",
      "sudo ufw allow from 10.20.0.0/24 to any port 22 proto tcp",
      "sudo ufw delete allow from 10.10.0.0/16",
      "sudo ufw delete allow 22/tcp",
      "sudo ufw insert 1 deny from 10.30.0.66",
      "sudo ufw allow out to 10.30.0.10 port 53 proto udp",
      "sudo ufw allow out to 10.30.0.15 port 443 proto tcp",
      "sudo ufw allow out to 10.30.0.40 port 8400 proto tcp",
      "sudo ufw default deny outgoing",
      "sudo ufw status verbose",
    ],
    hints: [
      "Leia as regras antigas e decida: qual fica, qual aperta, qual some.",
      "Para apagar, use o número (`sudo ufw delete 3`) ou repita a regra: `sudo ufw delete allow 22/tcp`. Pelo número sai só aquela linha, e os números mudam depois de cada exclusão.",
      "Crie as regras de saída antes de fechar a saída. E use `insert 1` para o endereço sob investigação.",
    ],
    explain:
      "A regra de `10.10.0.0/16` era a porta por onde a recepção chegou às cópias. Ninguém a usava para trabalhar. Lembre também da memória do firewall: o `insert 1` barra conexão nova do `10.30.0.66`, e uma já aberta seguiria até acabar. Num caso real, reinicie o serviço que ele usava. Um `ufw allow 22/tcp` cria uma regra para IPv4 e outra para IPv6, e quem apaga pelo número esquece a segunda. Confira num servidor de verdade pelos dois lados: de uma estação, `nc -vz 10.30.0.20 8400` precisa falhar, e de um servidor, funcionar. Guarde a saída de `sudo ufw show added` no Git: são os comandos que refazem tudo. E lembre que a cópia mais segura é a que esta rede nem alcança, guardada desligada ou em outro lugar.",
  },
  recap: [
    "Negue por padrão. A primeira regra que casa decide, e a ordem muda a resposta.",
    "Firewall com estado lembra o que aceitou, e por isso a resposta volta sem regra própria.",
    "Filtre a saída dos servidores: é onde a invasão precisa passar, e onde ela faz barulho.",
    "Zona só separa quando existe regra. Administração fica atrás de uma máquina de salto.",
    "O túnel protege o caminho. Quem limita o alcance é a regra do lado do servidor.",
    "Confiança zero decide cada acesso; estar na rede não vale como resposta.",
  ],
};
