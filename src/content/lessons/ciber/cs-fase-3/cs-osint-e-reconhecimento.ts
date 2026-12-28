import type { Lesson } from "@/domain/lesson";

const ACESSOS = `203.0.113.40 - - [02/Mar/2026:09:12:01 +0000] "GET / HTTP/1.1" 200 5120 "-" "Mozilla/5.0"
203.0.113.40 - - [02/Mar/2026:09:12:09 +0000] "GET /contato HTTP/1.1" 200 2210 "-" "Mozilla/5.0"
192.0.2.18 - - [02/Mar/2026:10:30:44 +0000] "GET /robots.txt HTTP/1.1" 200 61 "-" "BuscaExemplo/2.1"
192.0.2.18 - - [02/Mar/2026:10:30:46 +0000] "GET / HTTP/1.1" 200 5120 "-" "BuscaExemplo/2.1"
192.0.2.18 - - [02/Mar/2026:10:30:49 +0000] "GET /contato HTTP/1.1" 200 2210 "-" "BuscaExemplo/2.1"
198.51.100.77 - - [02/Mar/2026:14:02:10 +0000] "GET /robots.txt HTTP/1.1" 200 61 "-" "Mozilla/5.0"
198.51.100.77 - - [02/Mar/2026:14:02:31 +0000] "GET /planilhas-antigas/ HTTP/1.1" 404 162 "-" "Mozilla/5.0"
198.51.100.77 - - [02/Mar/2026:14:02:40 +0000] "GET /.git/HEAD HTTP/1.1" 404 162 "-" "Mozilla/5.0"
198.51.100.7 - - [02/Mar/2026:14:05:12 +0000] "GET /contato HTTP/1.1" 200 2210 "-" "Mozilla/5.0"
198.51.100.77 - - [02/Mar/2026:14:06:03 +0000] "GET /backup.zip HTTP/1.1" 404 162 "-" "Mozilla/5.0"
198.51.100.77 - - [02/Mar/2026:14:06:20 +0000] "GET /rh/organograma.csv HTTP/1.1" 200 1840 "-" "Mozilla/5.0"
203.0.113.52 - - [02/Mar/2026:15:20:00 +0000] "GET /antigo HTTP/1.1" 404 162 "-" "Mozilla/5.0"
203.0.113.52 - - [02/Mar/2026:15:20:04 +0000] "GET / HTTP/1.1" 200 5120 "-" "Mozilla/5.0"
`;

export const lesson: Lesson = {
  topicId: "cs-osint-e-reconhecimento",
  opening:
    "A cooperativa pediu para saber o que aparece dela na internet. Em quarenta minutos, sem encostar em nenhum servidor, você tem uma folha com a marca e a versão do firewall, o endereço do sistema de testes, o formato do e-mail de todos os funcionários e o nome da empresa que guarda as cópias. Nada foi invadido. Metade foi a própria cooperativa que publicou. De onde saiu cada linha?",
  goal: "No fim você define o que um levantamento pode coletar, acha servidores esquecidos em registros públicos de certificados, percebe no log quem está coletando, separa fato de palpite e fecha uma exposição, sem montar perfil de ninguém.",
  chapters: [
    {
      id: "a-pergunta-antes-da-busca",
      title: "A pergunta vem antes da busca",
      covers: ["cs-osint-e-reconhecimento--finalidade-e-limites"],
      blocks: [
        {
          k: "texto",
          text: "OSINT é a sigla em inglês para inteligência de fontes abertas: juntar informação pública para responder a uma pergunta. A última parte da frase é a que se esquece. Sem pergunta, a busca vira passeio, e o passeio sempre termina na vida de alguém.",
        },
        {
          k: "texto",
          text: 'Escreva a pergunta no alto da folha: "o que alguém de fora descobre sobre a nossa infraestrutura?". Ela serve de peneira. O nome de um servidor responde. O bairro onde a gerente mora não responde, mesmo que esteja a um clique.',
        },
        {
          k: "texto",
          text: 'Também não é só questão de educação. Dado pessoal público continua sendo dado pessoal. O art. 7º, § 3º, da LGPD diz que o tratamento de dado "cujo acesso é público deve considerar a finalidade, a boa-fé e o interesse público que justificaram sua disponibilização". O telefone de um funcionário foi publicado para clientes ligarem, e não para entrar na sua planilha. Colete o mínimo, guarde cifrado e combine o dia de apagar.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-que-entra-na-folha",
            title: "O que entra na folha?",
            level: "aquecimento",
            prompt:
              "A pergunta autorizada é: o que alguém de fora descobre sobre a infraestrutura da cooperativa? Você esbarrou em seis coisas. Marque todas as que entram no levantamento.",
            options: [
              {
                text: "O nome do servidor de testes, visto num registro público",
                correct: true,
                feedback: "Responde direto à pergunta e não fala de pessoa nenhuma.",
              },
              {
                text: "O perfil pessoal da gerente de TI, com fotos da família",
                correct: false,
                feedback:
                  "É dado pessoal sem relação com a pergunta. Nem anote: descartar também é parte do método.",
              },
              {
                text: "Que os e-mails seguem o formato nome.sobrenome",
                correct: true,
                feedback:
                  "O padrão interessa, porque facilita adivinhar contas. Registre o formato, sem a lista de pessoas.",
              },
              {
                text: "A lista com nome e celular de 40 funcionários",
                correct: false,
                feedback:
                  "O achado é que a lista está pública, com o endereço dela. Copiar os 40 nomes cria mais um lugar de onde eles podem vazar.",
              },
              {
                text: "A versão do firewall, citada numa vaga de emprego",
                correct: true,
                feedback: "Diz a quem ataca que aviso de falha procurar.",
              },
              {
                text: "Comentários de ex-funcionários sobre a chefia",
                correct: false,
                feedback:
                  "Público, curioso e inútil para esta pergunta. Se o contrato quiser imagem da empresa, é outro trabalho.",
              },
            ],
            hints: [
              "Leia cada item junto da pergunta. Se a resposta não melhora, ele fica de fora.",
              "Em dois itens, o que importa é o fato de estar público ou o padrão, e não os nomes.",
            ],
            explain:
              "O objeto do levantamento é a organização que autorizou. Quando uma pessoa aparece no caminho, guarde só o que muda a exposição da empresa. Se alguém pedir o resto, falta finalidade, e a resposta é não.",
          },
        },
      ],
    },
    {
      id: "quem-ve-voce-olhando",
      title: "Quem vê você olhando?",
      covers: [
        "cs-osint-e-reconhecimento--passivo-e-ativo",
        "cs-osint-e-reconhecimento--rastro-e-deteccao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Perguntar a um terceiro não toca no alvo. Você lê um registro de certificados, uma vaga num site de empregos, um resultado de busca, e a cooperativa não fica sabendo. Isso é coleta passiva. Quando você abre o site dela ou resolve um nome no servidor DNS dela, a máquina dela responde e anota. Isso já é coleta ativa, e pede autorização como qualquer outro teste.",
        },
        {
          k: "tabela",
          caption: "O mesmo dado, por dois caminhos",
          head: ["Quero saber", "Passivo", "Ativo"],
          rows: [
            [
              "Que nomes existem",
              "Registro público de certificados",
              "Testar nomes um a um no DNS do alvo",
            ],
            ["O que o site mostrava", "Cópia guardada por um arquivo da web", "Abrir a página"],
            ["Que programa atende", "Base de varreduras de terceiros", "Conectar na porta"],
          ],
        },
        {
          k: "texto",
          text: "Do lado de quem defende, essa diferença dói. O MITRE ATT&CK, catálogo de técnicas usadas em ataques, diz nas páginas de reconhecimento que é difícil impedir com prevenção a coleta feita fora da sua rede, e recomenda diminuir a quantidade e a sensibilidade do que está disponível. A parte ativa você enxerga. Um jeito barato é a isca: um endereço que não existe e que só aparece num lugar que visitante nenhum lê.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "robots.txt com uma isca",
          code: "User-agent: *\nDisallow: /planilhas-antigas/",
          notes: [
            {
              from: 2,
              text: "O arquivo pede aos buscadores que não visitem a pasta. Buscador sério obedece. Quem vai direto nela leu o arquivo procurando o que está escondido.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "quem-mordeu-a-isca",
            title: "Quem mordeu a isca?",
            level: "pratica",
            prompt:
              "`~/acesso.log` é o log do site da cooperativa num dia. A pasta `/planilhas-antigas/` não existe: ela é a isca, citada só no `robots.txt`. Descubra quem foi atrás dela e grave em `~/coleta.txt` três linhas:\n- `origem:` o endereço de quem pediu a isca;\n- `pedidos:` quantos pedidos esse endereço fez no dia, contando todos;\n- `levou:` o caminho que ele pediu e recebeu com código 200, fora o `robots.txt`.\nEm cada linha do log vêm o endereço, a data, o pedido entre aspas e o código da resposta.",
            setup: { files: { "/home/ana/acesso.log": ACESSOS } },
            goals: [
              {
                name: "A origem é quem pediu a isca",
                check:
                  "grep -qxE 'origem: *198\\.51\\.100\\.77 *' /home/ana/coleta.txt && [ \"$(grep -c '^origem:' /home/ana/coleta.txt)\" = 1 ]",
                hint: "`grep planilhas-antigas ~/acesso.log` mostra a linha. O endereço é o primeiro campo.",
              },
              {
                name: "A conta de pedidos é só desse endereço",
                check:
                  "grep -qxE 'pedidos: *5 *' /home/ana/coleta.txt && [ \"$(grep -c '^pedidos:' /home/ana/coleta.txt)\" = 1 ]",
                hint: "Há outro endereço que começa igual. Procure com um espaço no fim: `grep -c '^198.51.100.77 '`.",
              },
              {
                name: "O caminho que ele levou está anotado",
                check:
                  "grep -qxE 'levou: */rh/organograma\\.csv *' /home/ana/coleta.txt && [ \"$(grep -c '^levou:' /home/ana/coleta.txt)\" = 1 ]",
                hint: "Entre as linhas desse endereço, procure ` 200 ` depois do pedido. O `robots.txt` não conta.",
              },
            ],
            solution: [
              "grep planilhas-antigas ~/acesso.log",
              "grep -c '^198.51.100.77 ' ~/acesso.log",
              "grep '^198.51.100.77 ' ~/acesso.log | grep ' 200 '",
              "printf 'origem: 198.51.100.77\\npedidos: 5\\nlevou: /rh/organograma.csv\\n' > ~/coleta.txt",
            ],
            hints: [
              "Comece pela isca: `grep planilhas-antigas ~/acesso.log`.",
              "Com o endereço na mão, filtre as linhas dele, com um espaço depois do último número.",
              "`grep '^198.51.100.77 ' ~/acesso.log | grep ' 200 '` mostra o que ele recebeu de verdade.",
            ],
            explain:
              "Sem a isca, seriam cinco pedidos perdidos entre milhares. O buscador leu o mesmo arquivo e não entrou na pasta. A terceira linha é a mais urgente: um organograma estava aberto, e alguém já levou. A isca avisa; quem resolve é a correção.",
          },
        },
      ],
    },
    {
      id: "o-cartorio-dos-nomes",
      title: "O cartório dos nomes",
      covers: ["cs-osint-e-reconhecimento--dominios-e-certificados"],
      blocks: [
        {
          k: "texto",
          text: "Comece pelo domínio. O whois do Registro.br mostra quem registrou um nome terminado em `.br`, os contatos técnicos, os servidores DNS e as datas. Os registros DNS contam mais: o `MX` diz quem cuida do e-mail, e o `TXT` costuma listar serviços contratados, porque cada um pede uma linha ali para provar que o domínio é seu.",
        },
        {
          k: "texto",
          text: "A fonte mais rica foi criada para proteger. O Chrome e o Safari só aceitam o certificado de um site se ele estiver anotado em registros públicos, num sistema chamado Certificate Transparency. Assim o dono de um domínio percebe se alguém emitiu um certificado em nome dele. Nesses registros só se acrescenta: nada é apagado nem alterado. O efeito colateral é um cartório com todos os nomes que já tiveram certificado, inclusive o do sistema de testes que ficou de fora do inventário.",
        },
        {
          k: "terminal",
          title: "Pedaço de uma consulta, já em texto",
          lines: [
            { cmd: "cat registros.txt" },
            { out: "www.coopvila.example      vence 2026-05-01" },
            { out: "*.coopvila.example        vence 2026-04-11" },
            { out: "homologa.coopvila.example vence 2024-09-30" },
          ],
        },
        {
          k: "texto",
          text: "Leia com cuidado. O asterisco vale por qualquer nome, então a segunda linha esconde quais são. E a terceira, vencida em 2024, não prova que a máquina saiu do ar: só que ninguém renovou o certificado. É a que merece mais atenção.",
        },
        {
          k: "texto",
          text: "O registro dá o nome, e não a permissão. Antes de incluir `homologa` num teste, confirme com o cliente que a máquina é dele: muita empresa aponta um nome próprio para o serviço de um fornecedor. O contrário também acontece. O fornecedor é cancelado, o nome continua apontando para lá, e quem contratar aquele espaço passa a responder como se fosse a cooperativa. Nome que não serve mais sai do DNS.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "nomes-fora-do-inventario",
            title: "Nomes fora do inventário",
            level: "pratica",
            runtime: "python",
            prompt:
              "Escreva `esquecidos(registros, dominio, inventario)`. Cada registro tem `nomes`, um texto com um nome por linha, e `vence`, uma data. Devolva a lista dos nomes que são do domínio e não estão no inventário:\n- vale o próprio domínio e o que termina em ponto mais o domínio; `naocoopvila.example` é de outra pessoa;\n- maiúscula e minúscula são a mesma coisa, no registro e no inventário; devolva em minúsculas;\n- `*.` no começo sai, e sobra o resto do nome;\n- certificado vencido também conta;\n- em ordem alfabética, sem repetir.",
            starter: `def esquecidos(registros, dominio, inventario):
    nomes = []
    for r in registros:
        for nome in r["nomes"].split("\\n"):
            if dominio in nome and nome not in inventario:
                nomes.append(nome)
    return nomes


REGISTROS = [
    {"nomes": "www.coopvila.example\\nCoopVila.example", "vence": "2026-05-01"},
    {"nomes": "*.loja.coopvila.example", "vence": "2026-04-11"},
    {"nomes": "homologa.coopvila.example\\nwww.coopvila.example", "vence": "2024-09-30"},
    {"nomes": "naocoopvila.example", "vence": "2026-07-01"},
]
print(esquecidos(REGISTROS, "coopvila.example", {"www.coopvila.example", "coopvila.example"}))
`,
            solution: `def esquecidos(registros, dominio, inventario):
    dominio = dominio.lower()
    conhecidos = {nome.lower() for nome in inventario}
    achados = set()
    for r in registros:
        for nome in r["nomes"].splitlines():
            nome = nome.strip().lower().removeprefix("*.")
            if nome == dominio or nome.endswith("." + dominio):
                achados.add(nome)
    return sorted(achados - conhecidos)


REGISTROS = [
    {"nomes": "www.coopvila.example\\nCoopVila.example", "vence": "2026-05-01"},
    {"nomes": "*.loja.coopvila.example", "vence": "2026-04-11"},
    {"nomes": "homologa.coopvila.example\\nwww.coopvila.example", "vence": "2024-09-30"},
    {"nomes": "naocoopvila.example", "vence": "2026-07-01"},
]
print(esquecidos(REGISTROS, "coopvila.example", {"www.coopvila.example", "coopvila.example"}))
`,
            setup: `def _c(*nomes, vence="2026-05-01"):
    return {"nomes": "\\n".join(nomes), "vence": vence}
`,
            tests: [
              {
                name: "acha o que falta no inventário, mesmo com o certificado vencido",
                hint: "A data não decide nada aqui: a máquina pode continuar ligada.",
                expr: `list(esquecidos([_c("www.a.example"), _c("homologa.a.example", vence="2023-01-01")], "a.example", ["www.a.example"]))`,
                expect: "['homologa.a.example']",
              },
              {
                name: "domínio parecido é de outra pessoa",
                hint: "`in` acha o texto em qualquer lugar. Compare com igualdade ou com o fim, começando pelo ponto.",
                expr: `list(esquecidos([_c("naoa.example", "a.example.outra.example", "x.a.example")], "a.example", []))`,
                expect: "['x.a.example']",
              },
              {
                name: "o próprio domínio também conta",
                expr: `list(esquecidos([_c("a.example")], "a.example", []))`,
                expect: "['a.example']",
              },
              {
                name: "maiúsculas não criam nome novo, nem no inventário",
                hint: "Passe os três para minúsculas antes de comparar: registro, domínio e inventário.",
                expr: `[list(esquecidos([_c("API.A.example"), _c("Api.a.Example")], "a.example", [])), list(esquecidos([_c("api.a.example", "vpn.a.example")], "A.example", ["API.a.example"]))]`,
                expect: "[['api.a.example'], ['vpn.a.example']]",
              },
              {
                name: "o asterisco sai e o resto do nome fica",
                hint: "`removeprefix('*.')` tira só do começo.",
                expr: `list(esquecidos([_c("*.loja.a.example", "*.a.example")], "a.example", ["a.example"]))`,
                expect: "['loja.a.example']",
              },
              {
                name: "ordem alfabética, sem repetir",
                expr: `list(esquecidos([_c("vpn.a.example", "api.a.example"), _c("vpn.a.example", "mail.a.example")], "a.example", []))`,
                expect: "['api.a.example', 'mail.a.example', 'vpn.a.example']",
              },
            ],
            hints: [
              "Limpe cada nome antes de decidir: espaço, minúscula, asterisco. Depois compare.",
              "`nome == dominio or nome.endswith('.' + dominio)` separa o que é seu do que só parece.",
              "Junte num conjunto, tire os conhecidos com `-` e termine com `sorted`.",
            ],
            explain:
              "O exemplo devolve `homologa` e `loja`. Rode isso toda semana sobre o seu domínio e você tem um alarme: nome novo que ninguém reconhece é servidor criado por fora, ou certificado emitido por quem não devia. O teste do domínio parecido evita um erro sério num pentest, que é varrer a máquina de outra empresa.",
          },
        },
      ],
    },
    {
      id: "o-que-a-empresa-conta",
      title: "O que a própria empresa conta",
      covers: ["cs-osint-e-reconhecimento--pessoas-e-empresa"],
      blocks: [
        {
          k: "texto",
          text: 'A versão do firewall estava numa vaga: "experiência com firewall Muralha 7.2, em migração". Quem escreveu queria atrair o candidato certo. Quem ataca leu a marca, a versão e a palavra migração, que quer dizer duas configurações no ar e pouca gente olhando. A vaga funcionaria igual com "experiência com firewall de borda".',
        },
        {
          k: "texto",
          text: "Documento é o segundo vazamento. Um PDF ou uma foto carrega metadados, que são dados sobre o arquivo: nome da conta de quem salvou, programa e versão, às vezes o caminho da pasta na rede e o lugar da foto. O ExifTool lê e apaga esses campos. Um edital salvo pela conta `mlima` entrega o formato dos nomes de usuário, e assim o invasor já tem metade do login.",
        },
        {
          k: "texto",
          text: "Procure os documentos como um estranho procuraria: num buscador, restringindo a pesquisa ao domínio da empresa e a um tipo de arquivo. Aparecem planilhas de 2017 que ninguém lembra de ter publicado. O próprio buscador guarda um resumo do conteúdo, então tirar o arquivo do ar não basta: peça a remoção do resultado também.",
        },
        {
          k: "texto",
          text: "O organograma é o terceiro. Com ele se sabe quem aprova pagamento e quem é novo. A resposta não é esconder a empresa do mundo. É decidir, para cada informação, quem precisa dela: cliente precisa do telefone do setor, e raramente do nome e do celular de cada pessoa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "por-que-isso-interessa",
            title: "O que isso facilita?",
            level: "aquecimento",
            prompt:
              "Cinco coisas publicadas pela cooperativa. Ligue cada uma ao que ela facilita para quem ataca.",
            pairs: [
              {
                left: "Vaga que cita produto e número da versão",
                right: "Escolher o aviso de falha certo para ler",
              },
              {
                left: "PDF que guarda quem salvou: `mlima`",
                right: "Montar uma lista de logins prováveis",
              },
              {
                left: "Organograma com chefias e recém-chegados",
                right: "Inventar um pedido que parece vir da pessoa certa",
              },
              {
                left: "Nota sobre a festa no sítio, sexta, com todos",
                right: "Escolher a hora em que o alerta vai demorar",
              },
              {
                left: "Página de clientes satisfeitos do fornecedor de cópias",
                right: "Fingir ser uma empresa que já tem contrato",
              },
            ],
            hints: [
              "Pense no passo seguinte de quem lê: técnica, conta, conversa ou horário.",
              "Dois itens servem para enganar gente. Um usa a hierarquia; o outro, uma relação que já existe com outra empresa.",
            ],
            explain:
              "Nenhum desses itens é uma falha sozinho. Juntos, eles escrevem a primeira página de um golpe convincente. Por isso o levantamento interessa também a quem escreve vaga, edital e notícia: leve a eles o exemplo, e não uma proibição.",
          },
        },
      ],
    },
    {
      id: "o-segredo-no-historico",
      title: "O segredo que apagar não apaga",
      covers: ["cs-osint-e-reconhecimento--codigo-e-segredos"],
      blocks: [
        {
          k: "texto",
          text: "Um desenvolvedor publica o projeto e percebe a senha do banco num arquivo. Apaga, faz outro commit e respira. O Git guarda todas as versões: a senha continua no commit anterior, para quem quiser ler. Imagem de contêiner faz o mesmo, camada por camada. Apagar na última não tira das outras.",
        },
        {
          k: "texto",
          text: "Achou uma credencial num levantamento? Não teste. Usar a chave para ver se funciona é entrar no sistema com ela, e só cabe se as regras do trabalho disserem isso por escrito. Avise na hora, pelo contato combinado, sem copiar o valor inteiro na mensagem: basta onde está, de que tipo é e desde quando.",
        },
        {
          k: "texto",
          text: "Procure nos lugares em que o segredo costuma cair: arquivo de configuração copiado para o projeto, exemplo de uso com a chave de verdade, captura de tela num tutorial, registro de erro colado num fórum. Na sua organização, um verificador automático faz essa busca melhor que você, e no histórico inteiro.",
        },
        {
          k: "texto",
          text: "Do outro lado, a ordem importa. O GitHub recomenda revogar ou trocar o segredo antes de qualquer limpeza, porque segredo trocado não abre mais nada, e reescrever o histórico costuma ser dispensável depois disso. Cópias em clones, forks e páginas guardadas em cache ficam fora do seu alcance.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "a-chave-no-repositorio",
            title: "A chave no repositório",
            level: "pratica",
            prompt:
              "Um pesquisador avisa: há uma chave do serviço de armazenamento num repositório público da cooperativa, publicada há três semanas. Você responde pela conta. Ponha os passos na ordem que fecha o buraco mais cedo sem derrubar o sistema que usa a chave.",
            items: [
              "Descobrir que sistema usa a chave e o que ela permite",
              "Criar uma chave nova, com menos permissões, e pôr no sistema",
              "Revogar a chave antiga",
              "Procurar no registro do serviço quem a usou nas três semanas",
              "Tirar o segredo do código e buscar outros no histórico",
              "Agradecer e contar ao pesquisador que foi resolvido",
            ],
            hints: [
              "Se você revogar sem saber quem usa, o sistema cai. Se limpar o código primeiro, a chave continua valendo.",
              "Trocar vem antes de investigar, e investigar vem antes de arrumar o repositório.",
            ],
            explain:
              "Os três primeiros passos podem caber em dez minutos. Se você já vê uso estranho no registro, inverta: revogue na hora e aceite a queda. A chave ficou três semanas pública, então trate como vazada mesmo que o registro pareça limpo. Depois, um verificador de segredos no envio do código evita a próxima.",
          },
        },
      ],
    },
    {
      id: "fato-indicio-suposicao",
      title: "Fato, indício e suposição",
      covers: ["cs-osint-e-reconhecimento--validar-e-registrar"],
      blocks: [
        {
          k: "texto",
          text: "Página antiga, empresa com nome parecido, perfil falso, texto escrito por robô a partir de outro texto: a internet erra com muita segurança. Por isso cada linha da folha leva quatro campos: o que é, de onde veio, quando você viu e quanto confia. Guarde uma captura com o endereço e a hora, porque a página pode mudar amanhã.",
        },
        {
          k: "texto",
          text: "Cuidado especial com nome repetido. Há outra Cooperativa Vila, em outro estado, com outro servidor. Se você juntar as duas, o relatório acusa a pessoa errada, e o próximo passo do teste bate numa máquina sem autorização. Amarre cada item a algo que só a sua cooperativa tem: o domínio, o CNPJ, o endereço da sede.",
        },
        {
          k: "tabela",
          caption: "Três graus que cabem em qualquer levantamento",
          head: ["Grau", "O que sustenta", "Como escrever"],
          rows: [
            [
              "Fato",
              "Duas fontes independentes, ou o próprio dono confirma",
              '"O servidor existe"',
            ],
            ["Indício", "Uma fonte boa e recente", '"A vaga de março sugere"'],
            ["Suposição", "Dedução sua", '"Talvez usem o mesmo formato"'],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "tres-sites-uma-fonte",
            title: "Três sites, quantas fontes?",
            level: "pratica",
            prompt:
              "Três sites de notícias dizem que a cooperativa guarda as cópias na CofreSul. Os três textos têm a mesma frase, e um deles cita um comunicado de 2023 da CofreSul. Como entra na folha?",
            options: [
              {
                text: "Fato: três veículos diferentes publicaram a mesma informação",
                correct: false,
                feedback:
                  "A frase igual mostra que um copiou do outro. São três cópias de uma fonte só.",
              },
              {
                text: "Indício: uma fonte de 2023, repetida três vezes",
                correct: true,
                feedback:
                  "O comunicado é bom e tem idade. Falta algo independente e atual, como um contrato publicado ou a confirmação da cooperativa.",
              },
              {
                text: "Não entra: notícia de terceiro não serve como fonte de levantamento",
                correct: false,
                feedback:
                  "Serve, com o grau certo. Descartar tudo que não é oficial joga fora boa parte do que um atacante leria.",
              },
              {
                text: "Fato: a CofreSul é a parte interessada e não erraria o próprio cliente",
                correct: false,
                feedback:
                  "Ela não erraria em 2023. O contrato pode ter acabado, e empresa também anuncia parceria que não saiu.",
              },
            ],
            hints: [
              "De onde cada site tirou a frase? Conte as origens, e não as páginas.",
              "Quantos anos tem o comunicado?",
            ],
            explain:
              'Escreva assim: "indício, comunicado de 2023, repetido em três sites; confirmar com a cooperativa". Isso vale também para resposta de IA: ela resume várias páginas que podem ter a mesma origem, e às vezes liga duas empresas de nome parecido. Peça a fonte e abra a fonte.',
          },
        },
      ],
    },
    {
      id: "encolher-o-que-aparece",
      title: "Encolher o que aparece",
      covers: ["cs-osint-e-reconhecimento--reduzir-a-exposicao"],
      blocks: [
        {
          k: "texto",
          text: "A folha só vale se cada linha virar uma ação com dono e data. As opções são poucas: remover, restringir, trocar, mudar o processo ou aceitar por escrito. O sistema de testes vai para trás da VPN. A vaga é reescrita, e o modelo de vaga também. O edital sai sem metadados. O que não dá para apagar, como o nome num registro de certificados, muda de figura quando a máquina deixa de responder.",
        },
        {
          k: "texto",
          text: "Monitore o que volta a aparecer: certificado novo no seu domínio e domínio parecido com o seu, registrado por outra pessoa. E facilite a vida de quem quer avisar. O `security.txt`, definido na RFC 9116, fica em `/.well-known/security.txt` e diz por onde relatar uma falha. Dois campos são obrigatórios: `Contact` e `Expires`, a data em que a informação deixa de valer. A norma recomenda menos de um ano. Um arquivo vencido, com e-mail que ninguém lê, é pior que nenhum.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "security.txt de outra organização",
          code: "Contact: mailto:security@example.com\nExpires: 2026-06-30T23:59:00Z\nPreferred-Languages: pt, en",
          notes: [
            { from: 1, text: "E-mail leva `mailto:` na frente. Telefone leva `tel:`." },
            {
              from: 2,
              text: "Data, a letra `T`, a hora e `Z`, que quer dizer UTC. Só uma vez no arquivo.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O arquivo não é um convite para testar",
          text: "A própria RFC avisa que a presença ou a ausência do `security.txt` não dá nem nega permissão de teste. A permissão, se existir, está na política de divulgação da empresa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "feche-e-avise",
            title: "Feche o que vazou e abra um canal",
            level: "pratica",
            prompt:
              "Este é o servidor do site da cooperativa, com `nginx`. O site mora em `/var/www/html`, e hoje é 10 de março de 2026.\n- O organograma, `rh/organograma.csv`, deixa de abrir pela web. Ele vai para `/srv/rh/organograma.csv`, sem perder o conteúdo, e contas comuns, como `visita`, não leem.\n- O `robots.txt` para de anunciar a pasta `/rh/`, e a isca `/planilhas-antigas/` continua lá.\n- `/.well-known/security.txt` passa a existir, com `Contact` para `mailto:seguranca@coopvila.example` e `Expires` no futuro, a menos de um ano de hoje.\n- A página inicial continua no ar.\nConfira tudo com `curl localhost/...`. Num site de verdade, a RFC pede HTTPS.",
            setup: {
              users: [{ name: "visita" }],
              services: [{ name: "nginx", active: true, enabled: true }],
              files: {
                "/var/www/html/index.html": "<h1>Cooperativa Vila</h1>\n",
                "/var/www/html/robots.txt":
                  "User-agent: *\nDisallow: /rh/\nDisallow: /planilhas-antigas/\n",
                "/var/www/html/rh/organograma.csv":
                  "setor;ramal\ndiretoria;201\nfinanceiro;210\ntecnologia;230\n",
              },
            },
            goals: [
              {
                name: "O organograma não abre mais pela web",
                check:
                  "[ \"$(curl -so /dev/null -w '%{http_code}' localhost/rh/organograma.csv)\" != 200 ] && ! grep -rql 'financeiro;210' /var/www/html",
                hint: "Tire o arquivo de dentro de `/var/www/html`. Mudar o nome dele ali não resolve: continua público, só que com outro endereço.",
              },
              {
                name: "Ele está guardado, inteiro, e só para quem pode",
                check:
                  '[ "$(cat /srv/rh/organograma.csv)" = "$(printf \'setor;ramal\\ndiretoria;201\\nfinanceiro;210\\ntecnologia;230\')" ] && ! runuser -u visita -- test -r /srv/rh/organograma.csv && ! runuser -u www-data -- test -r /srv/rh/organograma.csv',
                hint: "`sudo mkdir -p /srv/rh`, depois `sudo mv`. O arquivo nasceu legível para todos: ajuste com `sudo chmod 640` ou feche a pasta.",
              },
              {
                name: "O `robots.txt` guarda a isca e não fala mais do `/rh/`",
                check:
                  "t=$(curl -fs localhost/robots.txt) && printf '%s\\n' \"$t\" | grep -q '^Disallow: */planilhas-antigas/' && printf '%s\\n' \"$t\" | grep -qi '^User-agent:' && ! printf '%s\\n' \"$t\" | grep -qi '/rh'",
                hint: "`sudo nano /var/www/html/robots.txt` e apague só a linha do `/rh/`.",
              },
              {
                name: "O `security.txt` traz o contato",
                check:
                  "curl -fs localhost/.well-known/security.txt | tr -d '\\r' | grep -qiE '^contact: *mailto:seguranca@coopvila\\.example *$'",
                hint: "O caminho é `/var/www/html/.well-known/security.txt`, com o ponto no nome da pasta. A linha começa com `Contact:`.",
              },
              {
                name: "A validade está no futuro, a menos de um ano",
                check:
                  "t=$(curl -fs localhost/.well-known/security.txt | tr -d '\\r' | grep -i '^expires:') && [ \"$(printf '%s\\n' \"$t\" | wc -l)\" = 1 ] && v=$(printf '%s' \"$t\" | sed 's/^[^:]*: *//; s/ *$//') && printf '%s' \"$v\" | grep -qiE '^[0-9]{4}-[0-9]{2}-[0-9]{2}t[0-9]{2}:[0-9]{2}:[0-9]{2}(\\.[0-9]+)?(z|[+-][0-9]{2}:[0-9]{2})$' && s=$(date -d \"$v\" +%s) && [ $s -gt $(date +%s) ] && [ $s -lt $(date -d '+1 year' +%s) ]",
                hint: "Use o formato do exemplo, `2026-06-30T23:59:00Z`, com uma data entre amanhã e março de 2027. Só uma linha `Expires`.",
              },
              {
                name: "A página inicial continua no ar",
                check: "curl -fs localhost/ | grep -q 'Cooperativa Vila'",
                hint: "O `nginx` parou ou o `index.html` saiu do lugar. Veja `systemctl status nginx`.",
              },
            ],
            solution: [
              "sudo mkdir -p /srv/rh",
              "sudo mv /var/www/html/rh/organograma.csv /srv/rh/",
              "sudo chmod 640 /srv/rh/organograma.csv",
              "sudo rmdir /var/www/html/rh",
              "sudo sed -i '/rh/d' /var/www/html/robots.txt",
              "sudo mkdir -p /var/www/html/.well-known",
              "printf 'Contact: mailto:seguranca@coopvila.example\\nExpires: 2026-12-31T23:59:00Z\\n' | sudo tee /var/www/html/.well-known/security.txt",
              "curl localhost/.well-known/security.txt",
              "curl -I localhost/rh/organograma.csv",
            ],
            hints: [
              "São três arquivos: um sai da pasta do site, um perde uma linha e um nasce.",
              "O `mv` leva junto a permissão antiga, que deixa todos lerem. Confira com `ls -l /srv/rh`.",
              "Para criar: `sudo mkdir -p /var/www/html/.well-known` e depois `sudo nano /var/www/html/.well-known/security.txt`.",
            ],
            explain:
              "O `robots.txt` pedia aos buscadores que não olhassem a pasta e, com isso, contava a todo mundo que ela existia. Quem protege é o servidor, e não o pedido. O organograma já foi levado uma vez, então trate como conhecido: avise o RH e espere ligações com pretexto bom.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "revise-o-levantamento",
    title: "Revise o levantamento antes de entregar",
    level: "desafio",
    prompt:
      "Um colega fez o levantamento da cooperativa e pede a sua revisão. As duas primeiras linhas trazem a pergunta e as regras do trabalho. Marque os itens que não podem ir para o relatório do jeito que estão, porque:\n- não respondem à pergunta e tratam da vida de alguém;\n- não dá para conferir de onde vieram;\n- dizem confiança alta sem cumprir a regra dela;\n- só foram obtidos saindo do que estava autorizado.",
    lang: "texto",
    code: `PERGUNTA: o que alguém de fora descobre sobre a infraestrutura da cooperativa?
REGRAS: só coleta passiva; confiança alta pede duas fontes independentes
homologa.coopvila.example existe | registro de certificados e base histórica de DNS | 02/03 | alta
firewall Muralha 7.2, em migração | vaga publicada, com captura | 02/03 | média
VPN aceita só usuário e senha | alguém comentou num fórum | sem data | média
senha inicial é cooperativa mais o ano | entrei no webmail e confirmei | 02/03 | alta
e-mails no formato nome.sobrenome | edital 14 e página de contato | 02/03 | alta
filha da gerente de TI estuda no Colégio Sol | rede social | 02/03 | média
cópias ficam na CofreSul | notícia A e notícia B, que cita a A | 02/03 | alta
servidor de arquivos antigo ainda em uso | vaga de 08/2022, com captura | 02/03 | baixa`,
    lines: [5, 6, 8, 9],
    hints: [
      "Leia uma coluna por vez. Primeiro o assunto, depois a fonte, depois a confiança.",
      "Duas fontes que dizem a mesma coisa são independentes? E o que a pessoa precisou fazer para confirmar a senha?",
      "São quatro linhas, uma para cada motivo da lista.",
    ],
    explain:
      "Cada uma tem um destino diferente. O fórum volta para a busca, com endereço e data. A CofreSul desce para indício. A linha da filha é apagada, inclusive do rascunho. E a do webmail é a mais séria: entrar com a senha saiu do combinado, então o cliente precisa saber hoje, por você. A última linha pode ficar: é velha, diz que é velha e a confiança acompanha.",
  },
  recap: [
    "Escreva a pergunta antes de buscar. O que não responde a ela não entra, ainda mais se for dado de alguém.",
    "Passivo é perguntar a terceiros. Abrir a página ou consultar o DNS do alvo já deixa rastro e pede autorização.",
    "Registro de certificados guarda os nomes esquecidos. Compare com o inventário e desconfie do vencido.",
    "Credencial achada não se testa: avise. Quem é dono troca primeiro e limpa depois.",
    "Item, fonte, data e confiança. Três páginas que copiam uma são uma fonte.",
    "Cada exposição vira ação com dono, e um `security.txt` em dia abre o canal para o próximo aviso.",
  ],
};
