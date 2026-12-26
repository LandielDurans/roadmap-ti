import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const LX_FASE_05: Topic[] = [
  defineTopic("lx-tcp-ip-para-administradores", {
    summary:
      "Endereços, máscaras, rotas, vizinhos e portas do ponto de vista de quem administra a máquina: para onde o pacote vai, por qual interface e quem responde.",
    why: "Uma máscara digitada errado e a máquina fala com metade da rede. Um gateway em outra sub-rede e ela só alcança os vizinhos. Esses defeitos não aparecem em log nenhum: aparecem na conta e na tabela de rotas. Quem lê essas duas coisas para de trocar cabo e reiniciar roteador e passa a apontar o ponto exato em que o pacote se perde.",
    subtopics: [
      {
        id: "lx-tcp-ip-para-administradores--caminho-do-pacote",
        text: "O caminho de um pacote: o programa entrega dados a uma porta, o kernel põe TCP ou UDP, depois IP, consulta a rota e entrega o quadro à placa. O IP de destino é o da ponta; o MAC é só o do próximo salto e muda a cada roteador",
      },
      {
        id: "lx-tcp-ip-para-administradores--ipv4-e-cidr",
        text: "IPv4 e máscara CIDR: o `/26` deixa 64 endereços, 62 para máquinas, com um para a rede e um para o broadcast. Faixas privadas `10.0.0.0/8`, `172.16.0.0/12` e `192.168.0.0/16`. Dividir uma rede em sub-redes e dizer se dois endereços são vizinhos",
      },
      {
        id: "lx-tcp-ip-para-administradores--ipv6",
        text: "IPv6: 128 bits, abreviação com `::`, rede local quase sempre `/64`. Toda interface tem um endereço `fe80::`, que só vale naquele enlace e pede a interface junto (`ping fe80::1%eth0`). Não há broadcast, e o próprio host pode montar o endereço a partir do anúncio do roteador",
      },
      {
        id: "lx-tcp-ip-para-administradores--tabela-de-rotas",
        text: "Tabela de rotas: `ip route` mostra a rede ligada direto, as rotas específicas e o `default via`. Vence a máscara mais longa. `ip route get 198.51.100.9` responde qual interface, qual gateway e qual endereço de origem serão usados, sem mandar pacote",
      },
      {
        id: "lx-tcp-ip-para-administradores--vizinhos-e-arp",
        text: "Vizinhos: dentro da rede local, o ARP (no IPv6, o NDP) descobre o MAC de um IP. `ip neigh` mostra `REACHABLE`, `STALE` (só precisa confirmar), `INCOMPLETE` e `FAILED` (ninguém respondeu). Dois donos para o mesmo IP dão conexão que vai e volta",
      },
      {
        id: "lx-tcp-ip-para-administradores--tcp-e-udp",
        text: "TCP e UDP: o TCP abre conexão em três passos, confirma e reenvia; o UDP manda e esquece, e serve a DNS, NTP e WireGuard. Estados que se vê no servidor: `LISTEN`, `ESTAB`, `TIME-WAIT` (normal) e muitos `CLOSE-WAIT` (o programa não está fechando)",
      },
      {
        id: "lx-tcp-ip-para-administradores--icmp",
        text: "ICMP leva os avisos da rede: eco do `ping`, destino inalcançável, tempo de vida esgotado (a base do `traceroute`) e pacote grande demais. Bloquear tudo quebra a descoberta de MTU e, no IPv6, a rede local inteira",
      },
      {
        id: "lx-tcp-ip-para-administradores--portas-e-servicos",
        text: "Portas: abaixo de 1024 pedem privilégio, e o cliente usa uma porta alta temporária. Saber de cor 22, 25, 53, 80, 123, 143, 389, 443, 465, 587, 636, 993, 3306 e 5432; o resto se pergunta a `/etc/services` com `getent services 5432`. Serviço em `127.0.0.1` só atende a própria máquina",
      },
    ],
    tools: [
      "`ip addr`, `ip route` e `ip neigh`, do iproute2",
      "`ss` no lugar do antigo `netstat`",
      "Módulo `ipaddress` do Python para conferir a conta de sub-rede",
      "Duas máquinas virtuais na mesma rede interna",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Rocky Linux: implementando a rede",
        url: "https://docs.rockylinux.org/books/admin_guide/12-network/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python: módulo ipaddress",
        url: "https://docs.python.org/pt-br/3/library/ipaddress.html",
        free: true,
        lang: "pt-BR",
        note: "Bom para conferir a sua conta de sub-rede.",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: ip-route",
        url: "https://man7.org/linux/man-pages/man8/ip-route.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 4632: endereçamento CIDR",
        url: "https://www.rfc-editor.org/info/rfc4632/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 4291: arquitetura de endereços IPv6",
        url: "https://www.rfc-editor.org/info/rfc4291/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça exercícios de sub-rede e resolva antes de ver a resposta, conferindo com o módulo `ipaddress` do Python, porque a IA erra conta de máscara com ar de certeza. Em problema real, cole `ip addr`, `ip route` e `ip neigh` das duas pontas: com uma só, qualquer explicação é chute.",
      prompt:
        "Me treine em TCP/IP com a rede do meu laboratório, no nível de quem administra servidor.\n\nMáquinas e saídas de cada uma:\n```text\n[nome da máquina A: ip -br a; ip route; ip neigh]\n[nome da máquina B: as mesmas três]\n```\nO que eu já sei: [ex.: máscara /24]. O que me confunde: [ex.: /26, rota específica, IPv6].\n\nTarefa:\n1. Faça 6 perguntas, uma por vez, usando os endereços acima: quem é vizinho de quem, que rota um destino usa, que MAC aparece no quadro. Espere a minha resposta antes da próxima.\n2. Quando eu errar, mostre a conta em binário só da parte da máscara e refaça a pergunta com outros números.\n3. Depois invente um defeito de configuração nessa rede (máscara, gateway ou rota) e me dê só o sintoma, para eu descobrir.\n4. No fim, resuma o que ainda preciso treinar.\nRegras: uma pergunta por vez. Diga como confirmar cada resposta com um comando de leitura na minha máquina. Não altere configuração.",
    },
    challenge:
      "Receba a rede `10.20.0.0/22` e divida em sub-redes para quatro setores com 400, 120, 50 e 10 máquinas, deixando espaço para crescer. Faça a conta à mão e confira com o módulo `ipaddress`. Depois, em duas máquinas virtuais, provoque três defeitos: máscara diferente em cada ponta, gateway fora da sub-rede e dois donos para o mesmo IP. Entregue o plano de endereços com a conta, e, para cada defeito, a saída de `ip route`, `ip neigh` e `ip route get` que o revela, com uma frase dizendo por que o sintoma é aquele.",
    mastery: [
      "Calcula rede, broadcast e quantidade de máquinas de qualquer prefixo entre `/22` e `/30`.",
      "Prevê a interface e o gateway de um destino e confirma com `ip route get`.",
      "Explica por que o MAC muda no caminho e o IP de destino não.",
      "Diz se um serviço está exposto à rede olhando o endereço em que ele escuta.",
    ],
    selfCheck: [
      {
        question: "`192.168.10.130/26` e `192.168.10.60/26` conversam sem roteador?",
        answer:
          "Não. O `/26` divide a rede em blocos de 64: o primeiro endereço está no bloco 128 a 191 e o segundo no bloco 0 a 63. São sub-redes diferentes, então precisam de um roteador que conheça as duas. Com máscara `/24` nas duas pontas elas seriam vizinhas.",
      },
      {
        question:
          "A máquina alcança os vizinhos e não alcança a internet. O que `ip route` provavelmente mostra?",
        answer:
          "Falta o `default via` ou ele aponta para um endereço errado. Os vizinhos funcionam porque a rota da rede local nasce junto com o endereço. Compare com `ip route get 198.51.100.9` e veja em `ip neigh` se o gateway responde ou está como `FAILED`.",
      },
      {
        question:
          "O banco escuta em `127.0.0.1:5432` e o firewall está aberto. Outra máquina conecta?",
        answer:
          "Não. O endereço de escuta é o de loopback, que só existe dentro da própria máquina, e a outra recebe conexão recusada. Abrir firewall não muda isso. É preciso mudar o endereço de escuta na configuração do banco e, aí sim, restringir no firewall quem pode chegar.",
      },
    ],
  }),

  defineTopic("lx-configurar-a-rede", {
    summary:
      "Configurar endereço, rota, DNS e nome da máquina com a ferramenta que a distribuição usa, e mudar a rede de um servidor remoto com volta automática.",
    why: "O comando `ip addr add` funciona na hora e some no reinício. Aí o servidor volta com outro endereço, ou sem nenhum, num fim de semana. Cada distribuição tem um dono da configuração de rede, e editar o arquivo do dono errado não muda nada. Descobrir quem manda na interface é o primeiro passo; o segundo é nunca mudar rede remota sem um caminho de volta.",
    subtopics: [
      {
        id: "lx-configurar-a-rede--interfaces-e-estado",
        text: "Interfaces e estado: `ip -br link` e `ip -br addr` no lugar do antigo `ifconfig`. Nomes como `enp3s0` vêm da posição da placa no hardware e não mudam entre reinícios. `ip -s link` mostra erros e descartes",
      },
      {
        id: "lx-configurar-a-rede--agora-contra-depois-do-boot",
        text: "Agora contra depois do boot: `ip addr add`, `ip link set` e `ip route add` mudam só o kernel em execução, bom para teste. Quem guarda é o NetworkManager, o systemd-networkd ou o `ifupdown`, com `/etc/network/interfaces` no Debian. Descubra o dono com `nmcli device` e `networkctl`",
      },
      {
        id: "lx-configurar-a-rede--nmcli",
        text: "NetworkManager: perfil é uma coisa, placa é outra. `nmcli con mod rede1 ipv4.method manual ipv4.addresses 10.0.0.10/24 ipv4.gateway 10.0.0.1 ipv4.dns 10.0.0.53`, e só vale depois de `nmcli con up rede1`. O `nmtui` faz o mesmo em menus. Os perfis moram em `/etc/NetworkManager/system-connections`; o RHEL 10 ignora os antigos `ifcfg`",
      },
      {
        id: "lx-configurar-a-rede--ipv6-no-perfil",
        text: "IPv6 no mesmo perfil: `ipv6.method auto` aceita o anúncio do roteador, `manual` pede `ipv6.addresses` e `ipv6.gateway`. Desligar IPv6 por superstição quebra serviço que escuta em `::1`; deixar ligado sem olhar abre uma porta que ninguém filtrou",
      },
      {
        id: "lx-configurar-a-rede--netplan",
        text: "Netplan no Ubuntu: um YAML em `/etc/netplan`, com permissão 600, que gera a configuração do systemd-networkd ou do NetworkManager. `netplan get` mostra o resultado somado; a rota padrão vai em `routes`, porque `gateway4` está obsoleto. Imagem de nuvem pode trazer um arquivo do cloud-init",
      },
      {
        id: "lx-configurar-a-rede--systemd-networkd",
        text: "systemd-networkd: arquivo `/etc/systemd/network/20-lan.network` com `[Match] Name=` e `[Network]` contendo `Address=`, `Gateway=` e `DNS=`, ou `DHCP=yes`. Aplicar com `networkctl reload` e conferir com `networkctl status`",
      },
      {
        id: "lx-configurar-a-rede--nome-da-maquina",
        text: "Nome da máquina: `hostnamectl hostname srv-web-01` (em versões antigas, `set-hostname`) grava `/etc/hostname`. O nome também precisa resolver localmente, em geral por uma linha em `/etc/hosts`, senão `sudo` e e-mail reclamam ou demoram",
      },
      {
        id: "lx-configurar-a-rede--mudar-com-volta-atras",
        text: "Mudar rede remota com volta automática: `netplan try` desfaz sozinho em 120 segundos se você não confirmar; `nmcli device checkpoint --timeout 60 -- nmcli con up rede1` faz o mesmo no NetworkManager. Depois de confirmar, falta o teste que ninguém faz: reiniciar numa hora combinada",
      },
    ],
    tools: [
      "`ip`, `nmcli`, `nmtui` e `networkctl`",
      "`netplan` numa máquina Ubuntu",
      "Console da máquina virtual, para quando a rede cair",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "O Manual do Administrador Debian: configurar a rede",
        url: "https://www.debian.org/doc/manuals/debian-handbook/sect.network-config.pt-br.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "NetworkManager: exemplos de nmcli",
        url: "https://networkmanager.dev/docs/api/latest/nmcli-examples.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Netplan: documentação",
        url: "https://netplan.readthedocs.io/en/stable/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: systemd.network",
        url: "https://man7.org/linux/man-pages/man5/systemd.network.5.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Red Hat Enterprise Linux: perfis de conexão em arquivo",
        url: "https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html/configuring_and_managing_networking/networkmanager-connection-profiles-in-keyfile-format",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Diga a distribuição, a versão e quem gerencia a interface antes de pedir configuração; sem isso a IA mistura Netplan, `ifcfg` e `interfaces` na mesma resposta. Para mudança remota, a pergunta mais útil é como a máquina volta sozinha se der errado. YAML gerado por ela merece `netplan get` antes de `netplan try`.",
      prompt:
        "Vou mudar a rede de um servidor Linux que só acesso por SSH. Não posso perder o acesso.\n\nDistribuição: [nome e versão]. Tenho console fora da rede (painel, IPMI): [sim ou não].\nMudança: [ex.: de DHCP para endereço fixo 10.0.0.10/24, gateway 10.0.0.1, DNS 10.0.0.53].\n\nSaídas:\n```text\n[ip -br a]\n[ip route]\n[nmcli device; networkctl]\n[arquivo de configuração atual da interface]\n```\n\nTarefa:\n1. Diga quem gerencia esta interface e que linha prova isso.\n2. Escreva a configuração persistente para esse gerenciador, e só para ele.\n3. Aponte por qual endereço minha sessão SSH entra e se ela cai com a mudança.\n4. Dê a sequência com volta automática e quanto tempo tenho para confirmar.\n5. Liste os testes depois da mudança, por dentro e por fora, incluindo o que só aparece após reiniciar.\nRegras: não misture ferramentas. Não use ifconfig nem route. Se a saída mostrar dois gerenciadores disputando a interface, avise antes de tudo.",
    },
    challenge:
      "Em uma máquina Ubuntu e em uma da família Red Hat, troque DHCP por endereço fixo IPv4 e IPv6 da forma persistente de cada uma, com nome de máquina próprio e DNS. Faça a mudança por SSH, usando a volta automática, e erre de propósito uma vez para vê-la agir. Reinicie as duas. Entregue os arquivos de configuração comentados, a tabela do que cada comando altera agora e depois do boot, o registro da volta automática funcionando e a prova, após o reinício, de endereço, rota padrão, nome e resolução.",
    mastery: [
      "Diz quem gerencia uma interface antes de editar qualquer arquivo.",
      "Deixa um endereço fixo que continua certo depois do reinício, em duas distribuições.",
      "Muda a rede de uma máquina remota com volta automática e a vê funcionar.",
      "Separa o que `ip` mudou só em memória do que está gravado.",
    ],
    selfCheck: [
      {
        question:
          "Você rodou `nmcli con mod` com o endereço novo e `ip addr` mostra o antigo. Falhou?",
        answer:
          "Não. O `con mod` só altera o perfil gravado. A placa continua com a configuração que recebeu quando o perfil foi ativado. Aplique com `nmcli con up nome`. Se for a interface por onde você entrou, use antes o `nmcli device checkpoint`, que desfaz se você não confirmar.",
      },
      {
        question:
          "O endereço fixo foi configurado com `ip addr add` e tudo funciona. Qual é o risco?",
        answer:
          "No próximo reinício, ou quando o gerenciador de rede reaplicar a configuração dele, o endereço some. `ip` altera só o kernel em execução. Grave a mudança no NetworkManager, no Netplan, no networkd ou em `/etc/network/interfaces`, conforme o dono, e confirme reiniciando.",
      },
      {
        question:
          "Por que `gateway` e `address` corretos não garantem que o nome da máquina funcione?",
        answer:
          "São assuntos separados. O nome gravado em `/etc/hostname` precisa ser resolvido por `/etc/hosts` ou pelo DNS. Sem isso, programas que perguntam o próprio nome esperam a resposta do DNS até desistir. Teste com `getent hosts` seguido do nome da máquina.",
      },
    ],
  }),

  defineTopic("lx-resolucao-de-nomes", {
    summary:
      "Seguir o caminho de um nome até virar endereço, do /etc/hosts ao servidor autoritativo, ler o dig com segurança e lidar com cache e TTL numa mudança.",
    why: "`dig` responde certo e o navegador abre o site antigo. A migração foi feita e metade dos clientes continua no servidor velho. O nome curto funciona numa máquina e não na outra. Nada disso é mistério quando se sabe a ordem em que o Linux procura e quanto tempo cada resposta fica guardada. Nome é a primeira coisa a conferir quando a rede parece quebrada.",
    subtopics: [
      {
        id: "lx-resolucao-de-nomes--a-ordem-da-busca",
        text: "A ordem da busca: a linha `hosts:` do `/etc/nsswitch.conf` diz por onde começar, em geral `files` (o `/etc/hosts`) e depois DNS. `getent hosts nome` segue essa ordem, como os programas; o `dig` vai direto ao DNS e ignora o `/etc/hosts`",
      },
      {
        id: "lx-resolucao-de-nomes--etc-hosts",
        text: "O `/etc/hosts`: um endereço e os nomes dele por linha. Serve para teste de migração, para o nome da própria máquina e para rede pequena. Entrada esquecida ali é causa clássica de só uma máquina ir para o servidor errado",
      },
      {
        id: "lx-resolucao-de-nomes--resolv-conf-e-o-dono",
        text: "O `/etc/resolv.conf`: até três `nameserver`, consultados em ordem (o segundo só entra quando o primeiro não responde), e `search`, que completa nome curto. Antes de editar, `ls -l /etc/resolv.conf`: se é link ou diz quem o gerou, sua mudança será sobrescrita",
      },
      {
        id: "lx-resolucao-de-nomes--systemd-resolved",
        text: "systemd-resolved: o `127.0.0.53` no `resolv.conf` é um resolvedor local com cache. `resolvectl status` mostra o servidor de cada interface, `resolvectl query nome` testa e `resolvectl flush-caches` limpa. Com VPN, cada interface pode responder por um domínio",
      },
      {
        id: "lx-resolucao-de-nomes--registros",
        text: "Registros: A e AAAA (endereços), CNAME (apelido, que não convive com outros registros no mesmo nome), MX (aponta para nome, com prioridade), TXT (SPF e provas de posse), NS e PTR (do endereço para o nome)",
      },
      {
        id: "lx-resolucao-de-nomes--ler-o-dig",
        text: "Ler o `dig`: `status`, seção ANSWER, TTL e a linha SERVER, que diz quem respondeu. `dig @192.0.2.53 nome` pergunta a um servidor específico, `+short` resume, `-x` faz o reverso e `+trace` desce da raiz. `NXDOMAIN` é nome que não existe; `SERVFAIL` é servidor que não conseguiu responder",
      },
      {
        id: "lx-resolucao-de-nomes--cache-e-ttl",
        text: "Cache e TTL numa migração: baixe o TTL com antecedência de pelo menos o valor antigo, troque, mantenha o servidor velho no ar por esse tempo e suba o TTL de volta. A resposta negativa também fica guardada: consultar o nome antes de criá-lo faz você esperar",
      },
    ],
    tools: [
      "`dig` (pacote `bind9-dnsutils` no Debian, `bind-utils` na família Red Hat)",
      "`getent` e `resolvectl`",
      "Um domínio de teste ou um servidor DNS de laboratório",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "O Manual do Administrador Debian: nome da máquina e serviço de nomes",
        url: "https://www.debian.org/doc/manuals/debian-handbook/sect.hostname-name-service.pt-br.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "BIND 9: páginas de manual (dig, host, nslookup)",
        url: "https://bind9.readthedocs.io/en/latest/manpages.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: resolv.conf",
        url: "https://man7.org/linux/man-pages/man5/resolv.conf.5.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do systemd: resolvectl",
        url: "https://www.freedesktop.org/software/systemd/man/latest/resolvectl.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 1034: conceitos do DNS",
        url: "https://www.rfc-editor.org/info/rfc1034/",
        free: true,
        lang: "en",
        note: "Antiga e ainda a melhor explicação de zona, delegação e cache.",
      },
    ],
    ai: {
      strategy:
        "Cole a saída inteira do `dig`, com cabeçalho e linha SERVER, junto do `getent`: a diferença entre as duas já resolve metade dos casos. A IA costuma culpar a propagação, palavra que esconde o TTL. Peça sempre em qual cache a resposta velha está e por quanto tempo ainda.",
      prompt:
        "Um nome resolve errado, ou de forma diferente, em máquinas da minha rede. Me ajude a achar em que ponto.\n\nNome: [ex.: app.exemplo.com.br]. Endereço esperado: [IP]. Quem vê certo e quem vê errado: [máquinas]. Mudança recente no DNS: [o quê e quando, com o TTL anterior, se souber].\n\nDa máquina com problema:\n```text\n[getent ahosts nome]\n[dig nome, saída completa]\n[dig @servidor-autoritativo nome]\n[grep hosts /etc/nsswitch.conf; cat /etc/hosts]\n[ls -l /etc/resolv.conf; cat /etc/resolv.conf]\n[resolvectl status, se existir]\n```\n\nTarefa:\n1. Desenhe o caminho da consulta nesta máquina, com cada cache no meio.\n2. Compare as respostas e diga em que ponto elas passam a divergir.\n3. Diga por quanto tempo a resposta antiga ainda pode aparecer e o cálculo.\n4. Dê a correção e o teste que confirma, na máquina e no servidor.\nRegras: não use a palavra propagação como explicação. Cite a linha da saída que sustenta cada conclusão. Se faltar uma saída, peça.",
    },
    challenge:
      "Monte um roteiro de investigação para um nome e use-o em três defeitos plantados por você numa máquina de laboratório: uma linha velha no `/etc/hosts`, um primeiro `nameserver` que não responde (meça a demora com `time getent hosts`) e um domínio de busca errado no `search`. Depois simule uma migração: planeje os horários de troca de TTL para um registro de 86400 segundos. Entregue o roteiro em até sete passos, as saídas de `getent` e `dig` que revelaram cada defeito, a medida de tempo com a explicação e a linha do tempo da migração com a conta.",
    mastery: [
      "Explica por que `getent` e `dig` podem dar respostas diferentes na mesma máquina.",
      "Lê no `dig` quem respondeu, o status e quanto tempo falta de cache.",
      "Descobre quem escreve o `/etc/resolv.conf` e muda no lugar certo.",
      "Planeja a troca de endereço de um serviço com a conta do TTL.",
    ],
    selfCheck: [
      {
        question:
          "`dig app.exemplo.com` mostra o endereço novo e o `curl` vai para o antigo. Onde olhar?",
        answer:
          "No `/etc/hosts`. O `dig` pergunta direto ao DNS, e o `curl` segue o `/etc/nsswitch.conf`, que costuma ler `files` primeiro. `getent hosts app.exemplo.com` mostra o que o programa recebe de verdade. Se ele também estiver certo, procure cache ou proxy no próprio programa.",
      },
      {
        question:
          "Cada conexão demora uns cinco segundos para começar e depois anda bem. O que isso sugere?",
        answer:
          "O primeiro `nameserver` não responde. O resolvedor espera o tempo limite, que por padrão é de cinco segundos, e só então tenta o segundo. Teste cada servidor com `dig @endereço nome`. A mesma demora no login por SSH pode ser a consulta reversa do endereço do cliente.",
      },
      {
        question: "Qual é a diferença entre `NXDOMAIN` e `SERVFAIL` para quem está de plantão?",
        answer:
          "`NXDOMAIN` é uma resposta válida: o servidor afirma que o nome não existe, então confira a digitação e a zona. `SERVFAIL` diz que o resolvedor não conseguiu chegar a uma resposta, por servidor autoritativo fora do ar, delegação quebrada ou DNSSEC inválido. Compare com `dig +trace`.",
      },
    ],
  }),

  defineTopic("lx-ssh", {
    summary:
      "Entrar em servidores com chave, organizar acessos no arquivo de configuração, atravessar uma máquina de salto, copiar arquivos, abrir túneis e endurecer o sshd sem se trancar.",
    why: "O SSH é a porta da administração, e na internet ela recebe tentativa de senha o dia inteiro. Trocar senha por chave fecha esse caminho, desde que a chave tenha frase secreta e o aviso de identidade do servidor não seja aceito no automático. O outro risco é você mesmo: uma linha errada no `sshd_config` e ninguém mais entra.",
    subtopics: [
      {
        id: "lx-ssh--identidade-do-servidor",
        text: "Quem é o servidor: na primeira conexão ele mostra a impressão digital, que se confere por outro caminho com `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`. O `known_hosts` guarda. Aviso de identidade trocada: pergunte o motivo antes de limpar com `ssh-keygen -R servidor`",
      },
      {
        id: "lx-ssh--par-de-chaves",
        text: "Par de chaves: `ssh-keygen -t ed25519 -C ana@notebook` cria a privada, que não sai da sua máquina, e a `.pub`, que vai para os servidores. Ponha frase secreta (`ssh-keygen -p` troca). Uma chave por pessoa e por aparelho, para revogar uma sem mexer nas outras",
      },
      {
        id: "lx-ssh--authorized-keys-e-permissoes",
        text: "Autorizar: `ssh-copy-id usuario@servidor` acrescenta a chave ao `~/.ssh/authorized_keys`. Pasta com 700 e arquivo com 600, do próprio usuário, senão o servidor ignora a chave e volta a pedir senha, com o motivo só no log dele. Chave de robô leva `restrict,command=` na frente",
      },
      {
        id: "lx-ssh--agente",
        text: "Agente: `ssh-add` guarda a chave aberta na memória, `-t 1h` dá prazo e `ssh-add -l` lista. Encaminhar o agente com `-A` deixa o root da máquina do meio usar as suas chaves enquanto você está conectado",
      },
      {
        id: "lx-ssh--arquivo-de-configuracao",
        text: "O `~/.ssh/config`: blocos `Host` com `HostName`, `User`, `Port`, `IdentityFile` e `IdentitiesOnly yes`. Vale o primeiro valor encontrado, então o específico vem antes do `Host *`. `ssh -G apelido` mostra o resultado final",
      },
      {
        id: "lx-ssh--maquina-de-salto",
        text: "Máquina de salto: `ssh -J salto interno` ou `ProxyJump salto` no arquivo. A conexão até o servidor interno é cifrada de ponta a ponta e a chave continua no seu computador, sem encaminhar agente nem copiar chave privada para o meio",
      },
      {
        id: "lx-ssh--copiar-arquivos",
        text: "Copiar: `scp arquivo servidor:/tmp/` (que hoje usa o protocolo SFTP por baixo), `sftp` para navegar e escolher, `rsync -a` para pasta grande ou cópia repetida. Todos leem o mesmo `~/.ssh/config`",
      },
      {
        id: "lx-ssh--tuneis",
        text: "Túneis: `ssh -N -L 5433:127.0.0.1:5432 servidor` traz o banco remoto para a sua porta 5433; `-R` faz o contrário e expõe algo seu lá; `-D 1080` abre um proxy SOCKS. O endereço depois da primeira porta é visto a partir do servidor",
      },
      {
        id: "lx-ssh--endurecer-sem-se-trancar",
        text: "Endurecer sem se trancar: arquivo próprio em `/etc/ssh/sshd_config.d/`, `PasswordAuthentication no`, `PermitRootLogin no` e `AllowGroups`. Vale o primeiro valor lido, então confira com `sshd -T`. Depois `sshd -t`, `reload` e um login novo em outra janela, com a atual aberta. A unidade é `ssh` no Debian e `sshd` na família Red Hat",
      },
    ],
    tools: [
      "OpenSSH: `ssh`, `ssh-keygen`, `ssh-agent` e `sshd`",
      "`scp`, `sftp` e `rsync`",
      "Três máquinas virtuais: a sua, a de salto e uma interna",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "O Manual do Administrador Debian: login remoto com SSH",
        url: "https://www.debian.org/doc/manuals/debian-handbook/sect.remote-login.pt-br.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Manual do ssh_config",
        url: "https://man.openbsd.org/ssh_config",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do sshd_config",
        url: "https://man.openbsd.org/sshd_config",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do ssh-keygen",
        url: "https://man.openbsd.org/ssh-keygen",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Ubuntu Server: servidor OpenSSH",
        url: "https://ubuntu.com/server/docs/how-to/security/openssh-server/",
        free: true,
        lang: "en",
        note: "Mostra o uso do diretório `sshd_config.d`.",
      },
    ],
    ai: {
      strategy:
        "Cole a saída de `ssh -v` do cliente e o log do servidor no mesmo minuto: o cliente só sabe que foi recusado, o servidor sabe o motivo. Nunca cole chave privada, nem para perguntar se o formato está certo. Desconfie de resposta que resolve o aviso de identidade desligando a verificação.",
      prompt:
        "Revise a configuração de SSH do meu servidor antes de eu aplicar. Só tenho acesso por SSH e não posso me trancar para fora.\n\nDistribuição: [nome e versão]. Quem precisa entrar: [pessoas, robôs, grupos]. De onde: [rede interna, internet, máquina de salto]. Já entro com chave: [sim ou não].\n\nSaídas:\n```text\n[ls /etc/ssh/sshd_config.d/ e o conteúdo de cada arquivo]\n[sshd -T | grep -Ei 'port|permitroot|password|kbdinter|pubkey|allow']\n[mudança que pretendo fazer]\n```\n\nTarefa:\n1. Diga qual valor passa a valer para cada opção e em que arquivo ele foi lido primeiro.\n2. Aponte quem perde acesso com a mudança.\n3. Dê a sequência segura: teste de sintaxe, recarga, login de prova em outra janela e volta atrás automática se eu não confirmar.\n4. Diga o que muda se a porta for alterada, incluindo firewall, SELinux e ativação por socket do systemd.\n5. Separe o que reduz risco de verdade do que só diminui ruído no log.\nRegras: não peça chave privada. Não sugira StrictHostKeyChecking no. Não recomende encaminhar o agente quando ProxyJump resolve.",
    },
    challenge:
      "Com três máquinas virtuais (a sua, uma de salto e uma interna sem acesso direto), configure o acesso só por chave: chave com frase secreta, impressão digital conferida pelo console, `~/.ssh/config` com apelidos e `ProxyJump`. Acesse um serviço web da máquina interna por um túnel `-L`, transfira uma pasta e desligue senha e login de root nas duas. Provoque e conserte dois defeitos: permissão errada no `authorized_keys` e uma opção que não valeu porque outro arquivo a definiu antes. Entregue os arquivos sem segredos, as linhas do log do servidor em cada defeito, o `ssh -v` do acesso que funciona e o roteiro que você segue para mudar o `sshd` sem se trancar.",
    mastery: [
      "Confere a identidade de um servidor antes de aceitar e explica o aviso de troca.",
      "Entra na máquina interna pela de salto sem copiar chave privada nem encaminhar agente.",
      "Descobre por que uma chave foi recusada lendo o log do servidor.",
      "Muda o `sshd` de um servidor remoto com teste de sintaxe e segunda sessão aberta.",
    ],
    selfCheck: [
      {
        question:
          "A chave foi copiada para o servidor e ele continua pedindo senha. Por onde começar?",
        answer:
          "Pelo log do servidor, com `journalctl -u ssh` ou `-u sshd`. O motivo mais comum é permissão: a pasta pessoal, `~/.ssh` ou `authorized_keys` com escrita para outros, e o servidor ignora a chave. Veja também se o cliente ofereceu a chave certa, com `ssh -v`.",
      },
      {
        question:
          "Você pôs `PasswordAuthentication no` no fim do `sshd_config` e a senha ainda entra. Por quê?",
        answer:
          "Vale o primeiro valor lido, e o arquivo principal costuma incluir `/etc/ssh/sshd_config.d/*.conf` logo no início. Algum arquivo dali, às vezes criado pela imagem da nuvem, já definiu `yes`. Rode `sshd -T` para ver o valor efetivo e ponha a sua regra num arquivo lido antes.",
      },
      {
        question:
          "O que `ssh -L 8080:10.0.0.5:80 salto` faz, e quem abre a conexão com `10.0.0.5`?",
        answer:
          "Abre a porta 8080 na sua máquina e leva o que chegar nela, dentro do SSH, até `salto`. Quem conecta em `10.0.0.5:80` é a máquina `salto`, com o endereço e as permissões de rede dela. Entre `salto` e `10.0.0.5` o tráfego segue como é, sem a cifra do SSH.",
      },
    ],
  }),

  defineTopic("lx-firewall", {
    summary:
      "Escrever regras que liberam só o necessário, com estado de conexão e negação por padrão, em nftables, firewalld ou ufw, e testar dos dois lados sem perder o acesso.",
    why: "O firewall do servidor é o que resta quando alguém abre a rede por engano ou um serviço novo começa a escutar em todas as interfaces. É também o jeito mais rápido de se trancar para fora. As três ferramentas falam com o mesmo filtro do kernel; quem entende estado, ordem e o que é temporário usa qualquer uma e não precisa desligar tudo para testar.",
    subtopics: [
      {
        id: "lx-firewall--estado-da-conexao",
        text: "Estado da conexão: o kernel lembra quem começou. `ct state established,related accept` no topo libera a resposta do que saiu e mantém viva a sua sessão. Sem essa regra, o servidor fala com o mundo e não ouve a resposta",
      },
      {
        id: "lx-firewall--negar-por-padrao",
        text: "Negar por padrão e liberar o necessário: loopback, conexões já abertas, ICMP útil e as portas do serviço, de preferência com origem limitada. `drop` descarta calado e o cliente espera; `reject` avisa na hora e facilita o diagnóstico na rede interna",
      },
      {
        id: "lx-firewall--nftables",
        text: "nftables: tabela, cadeia presa a um ponto (`hook input`) e regras lidas em ordem. `nft list ruleset` mostra tudo, `nft -c -f arquivo` confere a sintaxe e `nft -f` aplica de uma vez só. A família `inet` cobre IPv4 e IPv6. Permanente em `/etc/nftables.conf` no Debian e `/etc/sysconfig/nftables.conf` na família Red Hat",
      },
      {
        id: "lx-firewall--firewalld",
        text: "firewalld: a zona diz quanto se confia naquela interface ou origem. `firewall-cmd --get-active-zones`, `--zone=public --list-all`, `--add-service=https`, `--add-port=8443/tcp`. Porta aberta na zona errada não abre nada: confira em que zona a interface está",
      },
      {
        id: "lx-firewall--ufw",
        text: "ufw: `ufw default deny incoming`, `ufw allow OpenSSH` antes de `ufw enable`, `ufw limit ssh` contra tentativa repetida, `ufw allow from 10.0.0.0/24 to any port 5432` e `ufw status numbered` para apagar pelo número",
      },
      {
        id: "lx-firewall--temporaria-e-permanente",
        text: "Regra temporária e permanente: no firewalld, sem `--permanent` a regra some no `--reload`; com ela, só vale depois do `--reload`. Teste em execução e grave com `--runtime-to-permanent`. No `nft`, o que foi digitado some no reinício se não estiver no arquivo",
      },
      {
        id: "lx-firewall--volta-atras-por-ssh",
        text: "Volta atrás antes de mexer por SSH: `--timeout=5m` numa regra do firewalld, ou salvar o conjunto atual, com `flush ruleset` na primeira linha, e agendar `systemd-run --on-active=5m --unit=volta nft -f /root/volta.nft`. Deu certo, cancele com `systemctl stop volta.timer`",
      },
      {
        id: "lx-firewall--testar-dos-dois-lados",
        text: "Testar dos dois lados: no servidor, `ss -tlnp`; de outra máquina, `nc -zv servidor porta` para o que abre e para o que deve ficar fechado, em IPv4 e IPv6. Porta publicada pelo Docker não passa pelas regras do `ufw`",
      },
    ],
    tools: [
      "`nft`, do nftables",
      "`firewall-cmd` na família Red Hat e `ufw` no Ubuntu",
      "`nc` numa segunda máquina, para testar de fora",
      "`systemd-run` como rede de segurança",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "O Manual do Administrador Debian: firewall e filtragem de pacotes",
        url: "https://www.debian.org/doc/manuals/debian-handbook/sect.firewall-packet-filtering.pt-br.html",
        free: true,
        lang: "pt-BR",
        note: "Tradução parcial; a parte de nftables está em inglês.",
      },
      {
        kind: "documentacao",
        title: "Wiki do nftables: conjunto simples para um servidor",
        url: "https://wiki.nftables.org/wiki-nftables/index.php/Simple_ruleset_for_a_server",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "firewalld: conceitos",
        url: "https://firewalld.org/documentation/concepts.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Red Hat Enterprise Linux: firewalls e filtros de pacotes",
        url: "https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html-single/configuring_firewalls_and_packet_filters/index",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker: filtragem de pacotes e firewalls",
        url: "https://docs.docker.com/engine/network/packet-filtering-firewalls/",
        free: true,
        lang: "en",
        note: "Explica por que `ufw` e portas publicadas não combinam.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para revisar um conjunto de regras fazendo o papel do pacote: ela percorre a ordem e diz onde ele para. Confira com `nft -c -f` e com teste de fora, porque ela esquece loopback, ICMPv6 e a resposta das conexões. Não aplique regra sugerida em máquina remota sem volta automática armada.",
      prompt:
        "Revise as regras de firewall de um servidor Linux antes de eu aplicar. Acesso só por SSH.\n\nFerramenta em uso: [nftables, firewalld ou ufw]. Há Docker ou Podman na máquina: [sim ou não]. Função do servidor: [ex.: web e banco]. Quem precisa chegar em quê:\n[origem, porta, motivo, uma por linha]\n\nSaídas:\n```text\n[ss -tulpn]\n[ip -br a]\n[nft list ruleset, ou firewall-cmd --list-all, ou ufw status verbose]\n[regras novas que pretendo aplicar]\n```\n\nTarefa:\n1. Para cada serviço que está escutando, diga se fica acessível, para quem e por qual regra.\n2. Simule cinco pacotes: SSH novo da minha rede, resposta de uma consulta DNS, HTTPS da internet, banco vindo da internet e IPv6 para a porta 22. Diga em que regra cada um para.\n3. Aponte o que falta (loopback, conexões estabelecidas, ICMP e ICMPv6) e o que sobra.\n4. Escreva a versão corrigida com um comentário por regra.\n5. Dê o roteiro de aplicação com volta automática e a lista de testes feitos de outra máquina.\nRegras: não misture ferramentas. Não sugira desligar o firewall para testar. Diga o que muda se houver contêiner publicando porta.",
    },
    challenge:
      "Num servidor de laboratório com web, SSH e PostgreSQL, escreva a mesma política duas vezes: em `nftables`, num arquivo comentado, e em `firewalld` ou `ufw` numa segunda máquina. Web para todos, SSH só da sua rede, banco só de uma máquina, IPv4 e IPv6. Aplique por SSH com a volta automática armada e, numa das vezes, erre de propósito e deixe-a agir. Entregue os dois conjuntos de regras, a tabela de testes feita de fora (porta, origem, esperado, obtido, com `drop` e `reject` diferenciados), o registro da volta automática e a prova de que tudo continua valendo depois do reinício.",
    mastery: [
      "Acompanha um pacote pelas regras e diz em qual delas ele para.",
      "Aplica regra nova por SSH com volta automática e a cancela depois do teste.",
      "Prova, de outra máquina, o que está aberto e o que está fechado em IPv4 e IPv6.",
      "Explica por que uma regra sumiu depois do reload ou do reinício.",
    ],
    selfCheck: [
      {
        question:
          "`firewall-cmd --add-port=8080/tcp` funcionou, e no dia seguinte a porta estava fechada. Por quê?",
        answer:
          "A regra foi só para a memória. Um `--reload` ou o reinício voltou à configuração gravada. Depois de testar, use `firewall-cmd --runtime-to-permanent`, ou repita com `--permanent` e recarregue. O caminho inverso também engana: com `--permanent` sozinho, nada muda até o `--reload`.",
      },
      {
        question: "Por que `flush ruleset` num servidor com firewalld ou Docker é má ideia?",
        answer:
          "Ele apaga todas as tabelas, inclusive as que esses programas criaram. O Docker perde a rede dos contêineres, e o firewalld acha que suas regras continuam lá. Escolha um dono do firewall por máquina. Se for o `nft` direto, desligue o firewalld antes e trate as tabelas do Docker à parte.",
      },
      {
        question:
          "O PostgreSQL está num contêiner com a porta publicada, e `ufw deny 5432` não impede o acesso. Como?",
        answer:
          "O Docker redireciona a porta publicada antes de o pacote chegar à cadeia de entrada que o `ufw` controla. Publique só no loopback, com `-p 127.0.0.1:5432:5432`, use uma rede interna entre contêineres ou filtre na cadeia `DOCKER-USER`, que ele reserva para as suas regras quando usa iptables. Teste de outra máquina.",
      },
    ],
  }),

  defineTopic("lx-diagnostico-de-rede", {
    summary:
      "Um método para achar onde a conexão morre: enlace, endereço, rota, nome, porta, firewall ou programa, com um comando que prova cada etapa.",
    why: "Quando algo não conecta, cada equipe jura que o problema é da outra. Discussão assim acaba com prova: o pacote saiu, chegou, e a resposta não voltou. Recusada, tempo esgotado e sem rota são três mensagens que apontam lugares diferentes. Quem sabe o que cada uma diz e onde capturar resolve em minutos o que vira reunião.",
    subtopics: [
      {
        id: "lx-diagnostico-de-rede--metodo-por-camada",
        text: "Método: escreva quem, para onde, qual porta e desde quando, e suba uma camada por vez, do cabo ao programa. Mude uma coisa só entre testes, compare com uma máquina que funciona e teste das duas pontas",
      },
      {
        id: "lx-diagnostico-de-rede--enlace-e-placa",
        text: "Enlace: `ip -br link` com `UP` e `LOWER_UP`, `ethtool eth0` para link, velocidade e duplex, `ip -s link` para erros que crescem. Em máquina virtual, confira também em que rede a placa foi ligada",
      },
      {
        id: "lx-diagnostico-de-rede--alcance-com-ping-e-rota",
        text: "Alcance: `ping` no próprio gateway, depois num endereço externo, depois num nome, para separar rede local, rota e DNS. `Network is unreachable` é falta de rota na sua máquina. Ping sem resposta não prova que o host caiu: muito firewall descarta ICMP",
      },
      {
        id: "lx-diagnostico-de-rede--caminho-com-tracepath",
        text: "Caminho: `tracepath` sem root, `traceroute -T -p 443` para seguir o mesmo tipo de tráfego que falha e `mtr` para ver perda ao longo do tempo. Asterisco no meio com o destino respondendo é roteador que não responde a sonda, não é defeito",
      },
      {
        id: "lx-diagnostico-de-rede--quem-escuta-com-ss",
        text: "Quem escuta: `ss -tulpn` no servidor. Olhe o endereço local: `127.0.0.1:8000` só atende a própria máquina, `0.0.0.0:8000` ou `*:8000` atende todas. `ss -tn state established` lista conexões ativas",
      },
      {
        id: "lx-diagnostico-de-rede--recusada-contra-tempo-esgotado",
        text: "Ler a falha com `nc -zv host porta` e `curl -v`: `Connection refused` chegou ao destino e não há programa na porta (ou o firewall rejeitou); tempo esgotado é pacote perdido ou descartado; `No route to host` é vizinho que não respondeu ou firewall que recusou por ICMP",
      },
      {
        id: "lx-diagnostico-de-rede--capturar-com-tcpdump",
        text: "Prova final: `tcpdump -ni any host 10.0.0.5 and port 443` nas duas pontas. SYN que sai e não chega é o caminho; SYN que chega sem resposta é o firewall local; SYN com RST é porta fechada. `-w captura.pcap` guarda para abrir no Wireshark. Capture só o necessário",
      },
      {
        id: "lx-diagnostico-de-rede--mtu",
        text: "MTU: conecta, mas trava quando os dados crescem, comum em VPN. `ping -M do -s 1472 host` testa 1500 bytes sem fragmentar; se falhar, desça até passar e some 28. `tracepath` mostra o `pmtu`. A causa costuma ser ICMP bloqueado no caminho",
      },
    ],
    tools: [
      "`ping`, `tracepath`, `traceroute` e `mtr`",
      "`ss`, `nc` e `curl -v`",
      "`tcpdump` e Wireshark",
      "`ethtool` para a placa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Referência Debian: configuração e diagnóstico de rede",
        url: "https://www.debian.org/doc/manuals/debian-reference/ch05.pt.html",
        free: true,
        lang: "pt-BR",
        note: "Texto em português de Portugal.",
      },
      {
        kind: "documentacao",
        title: "Manual do tcpdump",
        url: "https://www.tcpdump.org/manpages/tcpdump.1.html",
        free: true,
        lang: "en",
        note: "Os exemplos ficam perto do fim da página.",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: ss",
        url: "https://man7.org/linux/man-pages/man8/ss.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: tracepath",
        url: "https://man7.org/linux/man-pages/man8/tracepath.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do curl",
        url: "https://curl.se/docs/manpage.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como parceira de hipótese: dê o resultado de cada camada e pergunte qual teste divide o problema ao meio. Ela pula etapas e cai no palpite de firewall ou DNS. Só aceite uma conclusão que cite a linha da saída que a sustenta. Antes de colar captura, retire endereço, nome e conteúdo de terceiros.",
      prompt:
        "Uma conexão falha na minha rede e quero achar o ponto exato, com prova.\n\nDe: [máquina e IP]. Para: [máquina, IP e porta]. Mensagem exata: [cole]. Desde quando e o que mudou: [dados]. Outra máquina consegue: [sim, qual, ou não].\n\nTestes já feitos:\n```text\n[ip -br a; ip route get DESTINO]\n[ping do gateway, do destino e por nome]\n[nc -zv DESTINO PORTA ou curl -v]\n[no servidor: ss -tlnp; regras de firewall]\n[tcpdump nas duas pontas, se houver]\n```\n\nTarefa:\n1. Diga que camadas os testes já provaram que funcionam e quais ninguém testou.\n2. Diga o que a mensagem de erro permite concluir e o que ela não permite.\n3. Proponha UM próximo teste, o que mais divide as hipóteses, e diga o que cada resultado possível significaria. Espere a minha resposta e repita.\n4. No fim, escreva a conclusão com a evidência, em cinco linhas, para eu mandar à equipe responsável.\nRegras: um teste por vez. Não sugira reiniciar nem desligar firewall como diagnóstico. Não afirme causa sem citar a linha que a mostra.",
    },
    challenge:
      "Peça a alguém, ou escreva um script, para plantar oito defeitos, um por vez, entre duas máquinas virtuais: interface desligada, máscara errada, rota padrão ausente, DNS errado, serviço parado, serviço só em `127.0.0.1`, regra `drop` e regra `reject`. Resolva cada um seguindo o mesmo roteiro escrito. Entregue o roteiro em uma página e uma tabela com: sintoma e mensagem exata, primeiro teste que apontou a camada, saída que provou a causa, correção e tempo gasto. Nos casos de `drop` e `reject`, anexe as linhas do `tcpdump` nas duas pontas e explique a diferença.",
    mastery: [
      "Separa conexão recusada, tempo esgotado e sem rota e diz onde procurar em cada caso.",
      "Prova com `tcpdump` nas duas pontas se o pacote saiu, chegou e foi respondido.",
      "Encontra serviço que só escuta no loopback sem mexer no firewall.",
      "Escreve a conclusão em poucas linhas, com a evidência, para outra equipe agir.",
    ],
    selfCheck: [
      {
        question: "`nc -zv servidor 5432` responde `Connection refused`. O que já está provado?",
        answer:
          "Que há caminho de ida e volta: alguém respondeu na hora. Nome, rota e enlace estão bons. Falta programa escutando naquele endereço e porta, ou um firewall rejeita de forma explícita. No servidor, `ss -tlnp` decide: se o banco aparece só em `127.0.0.1`, está explicado.",
      },
      {
        question: "O `ping` funciona e o site dá tempo esgotado. Faz sentido?",
        answer:
          "Faz. O `ping` usa ICMP e só prova que a máquina responde. A porta 443 pode estar descartada por firewall no caminho ou no servidor. Teste a porta com `nc` ou `curl -v` e capture no servidor: se o SYN não chega, o bloqueio está antes dele.",
      },
      {
        question:
          "Pela VPN, a página de login abre, mas a lista grande de pedidos fica carregando para sempre. Suspeita?",
        answer:
          "MTU. Pacote pequeno passa, pacote cheio não cabe no túnel e o aviso de ICMP é bloqueado, então ninguém reduz o tamanho. Confirme com `ping -M do` variando `-s` e com o `pmtu` do `tracepath`. Corrija o MTU do túnel ou libere o ICMP necessário.",
      },
    ],
  }),

  defineTopic("lx-roteamento-e-vpn", {
    summary:
      "Fazer uma máquina Linux encaminhar pacotes: NAT de saída e de entrada, VLAN, bridge, agregação de placas e uma VPN WireGuard entre redes e para pessoas.",
    why: "Laboratório, filial, nuvem e contêiner usam as mesmas peças: uma máquina que passa pacote de uma rede para outra. Quando elas estão claras, a rede do Docker deixa de ser mágica e a VPN deixa de ser tentativa. O defeito mais comum aqui é silencioso: o pacote vai, mas quem responde não sabe o caminho de volta.",
    subtopics: [
      {
        id: "lx-roteamento-e-vpn--encaminhamento-e-volta",
        text: "Encaminhar: `net.ipv4.ip_forward=1` e `net.ipv6.conf.all.forwarding=1`, gravados em `/etc/sysctl.d`, mais regras na cadeia `forward`. Rota estática com `ip route add 10.0.2.0/24 via 10.0.1.1` precisa existir também na volta, senão o pacote chega e a resposta se perde",
      },
      {
        id: "lx-roteamento-e-vpn--nat-de-saida",
        text: "NAT de saída: `masquerade` numa cadeia `postrouting` troca a origem pelo endereço da interface externa e resolve a volta sem mexer na rota de ninguém. Só a interface de fora deve mascarar. No firewalld, `--add-masquerade` na zona externa",
      },
      {
        id: "lx-roteamento-e-vpn--nat-de-entrada",
        text: "NAT de entrada: `dnat` em `prerouting` leva a porta 8080 de fora para uma máquina interna, e a cadeia `forward` ainda precisa permitir. Testar de dentro da mesma rede costuma falhar por causa do caminho de volta: teste de fora",
      },
      {
        id: "lx-roteamento-e-vpn--vlan",
        text: "VLAN: `ip link add link eth0 name eth0.10 type vlan id 10` cria uma interface que marca os quadros com o número 10. A porta do switch precisa aceitar a marcação (modo trunk). Cada VLAN é uma rede, e elas só conversam por um roteador",
      },
      {
        id: "lx-roteamento-e-vpn--bridge-e-bond",
        text: "Bridge e bond: a bridge é um switch por software, que liga máquinas virtuais e contêineres à rede física, e o endereço passa a ficar nela. O bond junta placas para continuar no ar se uma cair (`active-backup`) ou somar banda com apoio do switch (`802.3ad`)",
      },
      {
        id: "lx-roteamento-e-vpn--wireguard-ponto-a-ponto",
        text: "WireGuard entre dois pontos: cada lado tem um par de chaves (`umask 077`, `wg genkey`, `wg pubkey`) e um `/etc/wireguard/wg0.conf`. `AllowedIPs` é rota de saída e filtro de entrada ao mesmo tempo. Subir com `wg-quick up wg0` e conferir o último `handshake` em `wg show`",
      },
      {
        id: "lx-roteamento-e-vpn--wireguard-para-pessoas",
        text: "WireGuard para várias pessoas: um servidor com porta UDP aberta e encaminhamento ligado, uma chave e um `/32` por aparelho, `PersistentKeepalive = 25` para quem está atrás de NAT. No cliente, `AllowedIPs = 0.0.0.0/0` manda tudo pelo túnel. Remover um acesso é apagar o bloco `[Peer]`",
      },
    ],
    tools: [
      "`ip`, `bridge` e `sysctl`",
      "`nft` para o NAT",
      "`wg` e `wg-quick`, do pacote `wireguard-tools`",
      "`ip netns`, para montar redes inteiras numa máquina só",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "WireGuard: início rápido",
        url: "https://www.wireguard.com/quickstart/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: wg-quick",
        url: "https://man7.org/linux/man-pages/man8/wg-quick.8.html",
        free: true,
        lang: "en",
        note: "Traz exemplos completos de servidor e cliente.",
      },
      {
        kind: "documentacao",
        title: "Wiki do nftables: tradução de endereços (NAT)",
        url: "https://wiki.nftables.org/wiki-nftables/index.php/Performing_Network_Address_Translation_(NAT)",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kernel: opções de rede do sysctl",
        url: "https://docs.kernel.org/networking/ip-sysctl.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kernel: agregação de placas (bonding)",
        url: "https://docs.kernel.org/networking/bonding.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Desenhe a topologia em texto, com endereço de cada interface, antes de perguntar; sem desenho a IA inverte `AllowedIPs` entre os lados. Peça que ela descreva o pacote de ida e o de volta em cada salto. Gere as chaves você mesmo e nunca cole a privada: um marcador no lugar dela basta.",
      prompt:
        "Revise a minha topologia de rede em Linux e ache por que um lado não alcança o outro.\n\nTopologia (uma linha por interface):\n[máquina, interface, endereço/máscara, a que rede está ligada]\nObjetivo: [ex.: filial 10.0.2.0/24 acessar o servidor 10.0.1.20 pelo túnel].\nO que funciona e o que não funciona: [testes e mensagens].\n\nConfiguração, SEM chaves privadas:\n```text\n[ip route de cada máquina]\n[sysctl net.ipv4.ip_forward no roteador]\n[nft list ruleset do roteador]\n[wg0.conf dos dois lados, com PrivateKey = OMITIDA]\n[wg show, só handshake e transferência]\n```\n\nTarefa:\n1. Redesenhe a topologia e confirme comigo antes de continuar.\n2. Siga o pacote de ida, salto por salto, com origem e destino em cada trecho, inclusive depois do NAT.\n3. Faça o mesmo com a resposta e diga em que salto ela se perde.\n4. Explique o papel de AllowedIPs em cada lado, para este caso.\n5. Dê a menor correção possível e o teste que a confirma.\nRegras: não peça chave privada. Não resolva com masquerade o que é falta de rota sem me avisar da troca. Não proponha liberar todo o encaminhamento.",
    },
    challenge:
      "Monte uma rede com três espaços de rede (`ip netns`) numa máquina só: cliente, roteador e servidor, ligados por pares `veth`. Faça o cliente alcançar o servidor em três estágios e registre o resultado de cada um: sem encaminhamento, com encaminhamento e sem rota de volta, e com a volta resolvida, primeiro por rota e depois por `masquerade`. Em seguida, entre duas máquinas virtuais, suba um túnel WireGuard que dê acesso só a uma sub-rede interna. Entregue o desenho, os comandos, a saída de `tcpdump` que mostra a resposta perdida, os arquivos do WireGuard sem as chaves privadas e a prova de que o cliente não alcança o que ficou fora de `AllowedIPs`.",
    mastery: [
      "Segue ida e volta de um pacote por um roteador Linux e aponta onde a resposta se perde.",
      "Escolhe entre rota estática e NAT explicando o que cada um esconde.",
      "Sobe um túnel WireGuard, lê o `handshake` e revoga um acesso.",
      "Escreve `AllowedIPs` dos dois lados sem liberar mais do que o pedido.",
    ],
    selfCheck: [
      {
        question:
          "O encaminhamento está ligado, o pacote chega ao servidor e o cliente não recebe resposta. O que falta?",
        answer:
          "O caminho de volta. O servidor recebeu um pacote de `10.0.1.2`, não conhece essa rede e responde ao gateway padrão dele. Acrescente no servidor, ou no roteador dele, a rota para a rede do cliente. O `masquerade` também resolve, mas o servidor passa a ver todo mundo com o endereço do roteador.",
      },
      {
        question:
          "No servidor WireGuard, `AllowedIPs = 0.0.0.0/0` para cada pessoa funciona só para uma. Por quê?",
        answer:
          "Do lado do servidor, `AllowedIPs` diz quais endereços pertencem àquele par. A mesma faixa não pode pertencer a dois, então a última leva tudo. Use o `/32` de cada aparelho no servidor. O `0.0.0.0/0` faz sentido no cliente, quando ele quer mandar todo o tráfego pelo túnel.",
      },
      {
        question:
          "`wg show` não mostra `handshake`. O que investigar, e por que não há mensagem de erro?",
        answer:
          "O WireGuard não responde a pacote que não reconhece, então chave errada e porta fechada parecem iguais: silêncio. Confira se a chave pública de um lado é a do outro, se o UDP da porta chega (com `tcpdump`), se o endereço em `Endpoint` está certo e se o relógio de quem inicia não voltou no tempo, comum em placa sem bateria de relógio.",
      },
    ],
  }),
];
