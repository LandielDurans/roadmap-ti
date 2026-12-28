import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DV_FASE_04: Topic[] = [
  defineTopic("dv-um-pacote-para-todos", {
    summary:
      "Construir uma vez, dar ao pacote uma identidade que não mente e levar exatamente ele do teste à produção, mudando só a configuração e o ponteiro de cada ambiente.",
    why: "O pacote passou no teste, a equipe aprovou e, na hora de publicar, o pipeline construiu outro a partir do mesmo código. Parece o mesmo, e pode não ser: uma biblioteca saiu de manhã, a base mudou, a máquina era outra. O que foi testado não é o que foi ao ar, e ninguém sabe disso até dar errado. Construir uma vez acaba com essa dúvida e ainda deixa publicar e voltar atrás em segundos, porque não há nada a construir na hora do aperto.",
    subtopics: [
      {
        id: "dv-um-pacote-para-todos--tres-construcoes",
        text: "Prove antes de acreditar. Clone o repositório em três pastas novas (`git clone ~/balsa c1`, e assim por diante), com um segundo entre uma e outra, feche o pacote do `bilhete` em cada uma e compare o `sha256sum`: saem três números, porque o pacote guarda a hora em que cada arquivo nasceu na pasta. Repetir o `tar` na mesma pasta dá sempre o mesmo, e engana. Em geral a diferença é inofensiva; o problema é que, olhando de fora, ela é igual à diferença perigosa. Quem promove sem reconstruir não precisa distinguir as duas",
      },
      {
        id: "dv-um-pacote-para-todos--identidade-e-resumo",
        text: "`bilhete-1.5.0` é um nome, e nome pode ser dado a dois conteúdos. O resumo (`sha256:...`) é calculado do próprio conteúdo: mudou um byte, mudou ele. Use a versão para conversar e o resumo para decidir. Na ficha do pacote guarde os dois, com o commit, a hora da construção e o endereço da rodada do pipeline que o fez",
      },
      {
        id: "dv-um-pacote-para-todos--promover-e-ponteiro",
        text: "Promover não copia nem reconstrói: é escrever, na lista do ambiente, qual resumo deve estar lá. Um arquivo por ambiente resolve: `ambientes/homologacao/bilhete.txt` com uma linha. Vai de `teste` a `homologacao`, e daí a `producao`, sempre com o mesmo resumo. Voltar é desfazer o commit da última promoção com `git revert`: o resumo anterior volta sem passar de novo pela homologação, porque já esteve no ar. Se o pipeline de produção contém um passo de construção, algo está errado",
      },
      {
        id: "dv-um-pacote-para-todos--do-pacote-ou-do-ambiente",
        text: "Vai no pacote o que é igual em todo lugar: código, bibliotecas, tela, mudança de banco. Fica fora o que varia: endereço do banco, senha, limite, nível de registro. O teste é simples: dá para publicar este pacote num ambiente novo sem reconstruir? Cuidado com a página que grava o endereço da API na construção: são três pacotes disfarçados de um",
      },
      {
        id: "dv-um-pacote-para-todos--rastro",
        text: "Cada promoção deixa uma linha: quem, quando, de onde para onde, qual resumo e com que prova (testes, aprovação, tempo em homologação). Se a promoção é um commit no arquivo do ambiente, o Git já guarda quase tudo isso: `git log -1 --before='2026-06-05 15:00' -- ambientes/producao/bilhete.txt` acha a promoção que valia naquela hora. A pergunta que o rastro precisa responder sem reunião: o que estava em produção às 15h de sexta, e quem decidiu?",
      },
      {
        id: "dv-um-pacote-para-todos--pacote-tem-prazo",
        text: "Pacote pronto envelhece. Sete semanas depois, o código é o mesmo, mas uma biblioteca dentro dele ganhou falha conhecida, e o banco já mudou. Defina um prazo entre construir e publicar, por exemplo quatorze dias. Passou? Construa um novo e refaça o caminho. E examine de novo, toda noite, o que está no ar: a falha nova aparece sem ninguém mexer em nada",
      },
      {
        id: "dv-um-pacote-para-todos--conserto-urgente",
        text: "No conserto urgente, a tentação é construir direto em produção. O caminho continua igual, só mais curto: construir uma vez, testar o essencial, promover o mesmo resumo por todos os ambientes, com menos espera em cada um. Se o caminho normal é lento demais para uma urgência, o conserto é no caminho, porque o atalho vira costume",
      },
      {
        id: "dv-um-pacote-para-todos--sem-conteiner",
        text: "A regra não depende de contêiner. O `.tar.gz` da primeira fase, com o arquivo `SOMAS`, já é um pacote promovível: guarde-o num lugar onde ninguém sobrescreve, confira a soma ao baixar e troque o ponteiro no servidor. Vale igual para pacote do sistema, aplicativo do cais e arquivo de site. O que muda é o depósito, e não a ideia",
      },
    ],
    tools: [
      "`sha256sum` para a identidade",
      "Um arquivo por ambiente, no Git, com o resumo que deve estar lá",
      "Depósito que não deixa sobrescrever versão",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "The Twelve-Factor App: construa, lance, execute",
        url: "https://12factor.net/pt_br/build-release-run",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: engenharia de lançamento",
        url: "https://sre.google/sre-book/release-engineering/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "OCI: descritor e resumo de conteúdo",
        url: "https://github.com/opencontainers/image-spec/blob/main/descriptor.md",
        free: true,
        lang: "en",
        note: "O que o resumo de uma imagem garante, na especificação.",
      },
    ],
    ai: {
      strategy:
        "Mostre ao assistente o pipeline inteiro e peça que ele siga o pacote, passo a passo, procurando onde nasce um segundo. É uma leitura mecânica que ele faz bem. Confira você mesmo com os resumos: o que vale é o número medido em cada ambiente, e não a conclusão dele.",
      prompt:
        "Verifique se o que eu testo é o que eu publico. Não quero elogio ao pipeline; quero o ponto em que aparece um segundo pacote.\n\nPipeline, do commit à produção:\n```\n[cole os passos, sem segredos]\n```\nResumos que eu medi do mesmo número de versão:\nteste: [sha256]\nhomologação: [sha256]\nprodução: [sha256]\nO que muda entre ambientes: [lista: endereço do banco, limite, texto, etc.]\n\n1. Siga o pacote passo a passo e marque cada lugar em que algo é construído, baixado de novo ou alterado.\n2. Compare com os resumos. Se forem iguais, diga que não há prova de reconstrução; se não, aponte o passo mais provável e como confirmar.\n3. Para cada item que muda entre ambientes, diga se está dentro ou fora do pacote e o que acontece ao criar um ambiente novo.\n4. Escreva a versão corrigida, com um único passo de construção e a promoção por resumo.\n5. Que registro fica de quem promoveu? Se nenhum, proponha o menor que responda “o que estava no ar às 15h de sexta”.\n\nNão presuma ferramenta que eu não citei.",
    },
    challenge:
      "Construa três vezes o pacote do `bilhete` do mesmo commit, cada vez num clone novo, e anote os três resumos. Depois monte uma promoção de verdade, sem contêiner: uma pasta de depósito que recusa sobrescrever, três pastas que fazem papel de ambiente, um arquivo de ponteiro por ambiente no Git e um script `promover.sh VERSAO DE PARA` que confere o resumo, recusa pular a homologação e registra quem fez. Promova a 1.5.0 até `producao`, volte à 1.4.0 e tente trocar o conteúdo da 1.5.0 no depósito. Entregue os resumos, o histórico dos ponteiros, a tentativa de troca recusada e a resposta, tirada só do Git, para “o que estava em produção às 15h?”.",
    mastery: [
      "Mostra, com resumos, se o pacote testado é o publicado.",
      "Promove e volta sem nenhum passo de construção.",
      "Separa o que é do pacote do que é do ambiente e justifica cada item.",
      "Responde o que estava no ar em certa hora só com o registro.",
    ],
    selfCheck: [
      {
        question: "O código é o mesmo commit. Por que reconstruir para produção é arriscado?",
        answer:
          "Porque o commit não descreve tudo o que entra no pacote. A base pode ter sido atualizada, uma biblioteca sem versão travada pode ter mudado, a ferramenta de construção pode ser outra. O resultado novo nunca passou pelos testes; quem passou foi o anterior. Promover o mesmo resumo elimina a pergunta. Construir de forma repetível ajuda a investigar, mas não substitui a promoção.",
      },
      {
        question: "Um pacote aprovado ficou dois meses esperando. Publica?",
        answer:
          "Não sem reexaminar. O conteúdo é o mesmo, mas o mundo em volta mudou: falha descoberta numa biblioteca, banco com outra estrutura, serviço vizinho em outra versão. Os testes de dois meses atrás valiam contra aquele mundo. Com um prazo combinado, a resposta sai sem discussão: passou, constrói-se de novo a partir do tronco atual e refaz-se o caminho.",
      },
    ],
  }),

  defineTopic("dv-conteiner-sem-misterio", {
    summary:
      "Pôr o serviço da primeira fase num contêiner e anotar o que mudou e o que continua igual: processo, arquivo, porta, memória, usuário e o jeito certo de parar.",
    why: "Contêiner costuma ser apresentado como uma máquina pequena, e essa imagem cobra caro depois: a pessoa entra nele para consertar, perde tudo ao recriar, publica uma porta para a rede inteira sem saber e não entende por que a parada leva dez segundos. Ele é um processo comum da sua máquina, com uma visão limitada dela. Quem segura essa ideia prevê o que vai acontecer; quem não segura decora comandos.",
    subtopics: [
      {
        id: "dv-conteiner-sem-misterio--processo-com-visao-limitada",
        text: "Suba o `bilhete` em contêiner e, em outro terminal do Linux, rode `ps -ef | grep app.py`: o processo está lá, na lista da sua máquina. Compare `uname -r` dentro e fora: o núcleo do sistema é o mesmo. O que muda é o que ele enxerga: outros arquivos, outra rede, outra lista de processos. Fora do Linux há uma máquina virtual no meio, e o `ps` não o mostra",
      },
      {
        id: "dv-conteiner-sem-misterio--imagem-e-copia",
        text: "Imagem é o modelo, parado e somente leitura: o programa com tudo de que precisa. Contêiner é uma cópia em execução. De uma imagem saem dez contêineres; alterar um não muda os outros nem ela. `docker images` lista modelos, `docker ps` lista os que rodam e `docker ps -a` inclui os parados, que ainda ocupam disco",
      },
      {
        id: "dv-conteiner-sem-misterio--o-que-some",
        text: "Grave um arquivo em `/tmp` dentro do contêiner. Pare e inicie: ele continua lá. Remova e crie outro: sumiu. Parar não apaga, recriar apaga, e publicar versão nova é recriar. O que precisa ficar vai para um volume, uma pasta guardada fora da camada do contêiner: `-v dados:/dados`. Registro de atividade sai na tela, e não em arquivo interno",
      },
      {
        id: "dv-conteiner-sem-misterio--porta-publicada",
        text: "`-p 8080:8080` abre a porta em todos os endereços da máquina, para a rede inteira, e pode passar por fora do seu firewall. `-p 127.0.0.1:8080:8080` abre só para você. Confira com `docker port`. O erro oposto: o programa escuta em `127.0.0.1` dentro do contêiner, que é o próprio contêiner, e ninguém de fora o alcança. Lá dentro, escute em `0.0.0.0`",
      },
      {
        id: "dv-conteiner-sem-misterio--memoria-e-137",
        text: "Sem limite declarado, um contêiner pode consumir a memória da máquina toda. Com `-m 64m`, passou do limite, o sistema mata o processo. O código de saída é 137, ou 128 mais 9, o número do sinal que não dá para recusar. Mas 137 também aparece quando alguém força a parada: `docker inspect -f '{{.State.OOMKilled}}' NOME` diz se foi a memória",
      },
      {
        id: "dv-conteiner-sem-misterio--parar-bem",
        text: '`docker stop` manda um pedido de encerramento (SIGTERM), espera dez segundos e mata. Se o programa ignora o pedido, toda publicação custa dez segundos e corta quem está no meio de uma compra. Trate o sinal: pare de aceitar, termine o que começou, saia. E escreva o comando em lista, `CMD ["python3", "app.py"]`; em texto corrido, um shell pode ficar no meio e não repassar o pedido',
      },
      {
        id: "dv-conteiner-sem-misterio--usuario-sem-poder",
        text: "Se a imagem não diz nada, o programa roda como administrador dentro do contêiner, e uma falha nele começa com vantagem. Ponha `USER 10001` no fim da receita e veja com `docker exec NOME id`. O que ele precisar gravar vai para um volume ou para `/tmp`; o resto do disco pode ser só leitura, com `--read-only`. Se quebrar, você descobriu uma gravação que não conhecia",
      },
      {
        id: "dv-conteiner-sem-misterio--entrar-para-olhar",
        text: "`docker exec -it NOME sh` abre um terminal lá dentro, ótimo para olhar: que configuração chegou, que nome a rede resolve, que arquivo existe. Não conserte ali. O conserto some na próxima publicação e, até lá, o que roda não corresponde a nenhuma imagem. Achou a causa? Mude a receita, construa e publique. O Podman aceita quase os mesmos comandos, sem serviço central",
      },
    ],
    tools: [
      "Docker Engine no Linux ou no WSL",
      "Podman, como alternativa de comandos parecidos",
      "`docker logs`, `docker inspect` e `docker port` para olhar sem entrar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Docker: o que é um contêiner",
        url: "https://docs.docker.com/learn/content/what-is-a-container/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker: rodar contêineres",
        url: "https://docs.docker.com/engine/containers/run/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker: publicar portas e para quem elas abrem",
        url: "https://docs.docker.com/engine/network/port-publishing/",
        free: true,
        lang: "en",
        note: "Leia o aviso sobre endereço antes de publicar a primeira porta.",
      },
      {
        kind: "documentacao",
        title: "Docker: limites de memória e processador",
        url: "https://docs.docker.com/engine/containers/resource_constraints/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Podman: documentação",
        url: "https://docs.podman.io/en/latest/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Antes de perguntar, escreva a sua previsão do que vai acontecer e peça ao assistente que discorde. Previsão errada ensina mais que explicação pronta. Quando ele sugerir entrar no contêiner para arrumar algo, devolva a pergunta: onde isso muda na receita?",
      prompt:
        "Estou aprendendo contêineres prevendo e testando. Corrija a minha previsão, sem me dar aula completa.\n\nExperimento: [ex.: gravei /tmp/recado, parei, iniciei, removi e criei de novo]\nComandos exatos, na ordem:\n```\n[cole]\n```\nO que eu previ em cada passo e por quê: [escreva]\nO que aconteceu:\n```\n[cole a saída, incluindo o código de saída]\n```\nSistema: [Linux, WSL ou Docker Desktop]\n\n1. Diga em que passo a minha previsão falhou e qual ideia minha estava errada, em uma frase.\n2. Explique com o que existe na máquina: processo, arquivo, rede. Evite a comparação com máquina virtual.\n3. Proponha um experimento de até três comandos que separe a minha ideia antiga da correta.\n4. Diga o que mudaria no Docker Desktop, se algo mudar.\n5. Se a saída tiver código 137 ou 143, liste as causas possíveis e o comando que distingue cada uma.\n\nNão proponha alterar nada dentro do contêiner em execução como solução.",
    },
    challenge:
      "Pegue o `bilhete` da primeira fase, troque por um programa pequeno que trate SIGTERM (o assistente pode escrever, você lê) e ponha-o num contêiner. Preencha uma tabela de duas colunas, no servidor e no contêiner, para: onde está o processo, quem é o dono, onde ficam os arquivos, quem o reinicia, onde aparece o registro, como se troca a versão. Depois provoque e explique quatro situações: arquivo que some ao recriar, porta aberta para a rede e em seguida só para você, saída 137 por memória, e parada de dez segundos virando parada de menos de um. Entregue a tabela, os comandos com as saídas e, em cada situação, a sua previsão escrita antes.",
    mastery: [
      "Mostra o processo do contêiner na lista da máquina e explica o que ele não enxerga.",
      "Prevê o que sobrevive a parar, a recriar e a trocar a imagem.",
      "Publica uma porta só para a própria máquina e prova.",
      "Distingue 137 por memória de 137 por parada forçada.",
    ],
    selfCheck: [
      {
        question:
          "O contêiner responde de dentro, mas não pelo navegador, e a porta está publicada. O que olhar?",
        answer:
          "Em que endereço o programa escuta. Se for `127.0.0.1`, ele atende só quem está dentro do próprio contêiner; a porta publicada chega pela rede e encontra ninguém. Faça-o escutar em `0.0.0.0` lá dentro e limite do lado de fora, publicando em `127.0.0.1`. Se já escuta certo, confira com `docker port` se a porta interna do mapeamento é a mesma do programa.",
      },
      {
        question: "Por que não consertar dentro do contêiner, se resolve agora?",
        answer:
          "Porque o conserto não está na receita. Na próxima publicação, ou quando a máquina reiniciar e recriar o contêiner, o defeito volta, e talvez ninguém lembre do que foi feito. Enquanto isso, o que roda não corresponde a nenhum pacote, e quem investigar será enganado. Use a entrada para descobrir a causa; o conserto vai para o código, passa pelo pipeline e sai como versão nova.",
      },
    ],
  }),

  defineTopic("dv-imagem-enxuta", {
    summary:
      "Ler uma imagem camada por camada e reduzi-la com motivo: ordem que aproveita o que não mudou, construção separada da execução, nada de segredo e nada que só servia para construir.",
    why: "A primeira receita funciona e pesa mais de um gigabyte, com compilador, teste e talvez a chave que alguém copiou “só para instalar”. O tamanho é a parte visível; o que preocupa é cada programa a mais ser uma falha a corrigir e cada arquivo apagado continuar lá dentro. Copiar receita da internet não ensina a decidir. Ler as camadas ensina, e o mesmo método serve para Python, Go e Node.js.",
    subtopics: [
      {
        id: "dv-imagem-enxuta--ler-camadas",
        text: "`docker history IMAGEM` mostra uma linha por instrução, com o tamanho de cada uma. Leia de baixo para cima: a base, o que ela traz, o que você pôs. Antes de cortar, responda de onde vem o peso. Nos testes deste tópico (Docker 29, coluna DISK USAGE), trocar `python:3.14` por `python:3.14-slim` e tirar as ferramentas de teste levou o `bilhete` de 1,66 GB para 193 MB, e o grosso veio da base. O seu número será outro: compare antes e depois na mesma máquina",
      },
      {
        id: "dv-imagem-enxuta--ordem-que-aproveita",
        text: "Cada instrução vira camada, e o Docker reaproveita as que não mudaram; na primeira que muda, refaz dali para baixo. Por isso copie antes a lista de bibliotecas, instale, e só depois copie o código. Com `COPY . .` no começo, uma vírgula no programa reinstala tudo. Confira a palavra `CACHED` na saída ao construir pela segunda vez",
      },
      {
        id: "dv-imagem-enxuta--construir-e-rodar-separados",
        text: "Uma receita pode ter várias etapas: a primeira, com compilador, gera o programa; a última começa de uma base limpa e copia só o resultado com `COPY --from=construcao`. A `fila`, em Go, cabe numa imagem vazia (`FROM scratch`) e ficou com 13,5 MB. Em Python e Node.js o ganho é menor, porque a linguagem precisa ir junto, mas compilador e testes ficam para trás",
      },
      {
        id: "dv-imagem-enxuta--apagado-que-continua",
        text: "Copiar um arquivo numa instrução e apagá-lo na seguinte não o tira da imagem: a camada de cima só o esconde. Prove: `docker save`, desempacote e procure nas camadas. O arquivo está lá, inteiro, e o tamanho não caiu. Para não ficar, ele não pode entrar: use `.dockerignore`, etapa separada, ou baixe, use e apague na mesma instrução",
      },
      {
        id: "dv-imagem-enxuta--segredo-na-construcao",
        text: "Chave para baixar biblioteca privada não vai em `ARG` nem em `ENV`: os dois aparecem em `docker history --no-trunc`, para quem tiver a imagem. Use `RUN --mount=type=secret,id=ficha`, que entrega o arquivo em `/run/secrets/ficha` só durante aquele comando e não grava nada. Se a chave já entrou numa imagem enviada, troque a chave: apagar a imagem não alcança as cópias",
      },
      {
        id: "dv-imagem-enxuta--base-pequena-e-o-preco",
        text: "Base menor tem menos programas para corrigir. O preço: em `scratch` não há shell, e `docker exec NOME sh` falha com “executable file not found”; não há certificados nem fuso horário, e quem precisa deles copia. A base alpine usa outra biblioteca de sistema, e isso pode quebrar pacote pronto de Python. Escolha pela dificuldade de operar, e não pelo recorde de tamanho",
      },
      {
        id: "dv-imagem-enxuta--conferir-a-receita",
        text: "`docker build --check .` lê a receita e avisa sem construir: comando em texto corrido que atrapalha a parada, nome de etapa repetido, segredo em `ARG`, quando o nome denuncia, como `API_TOKEN`. Sai com 1 quando há aviso, então cabe no pipeline. Ele não sabe se a imagem funciona. Depois dele, suba o contêiner, peça `/saude` e confira o usuário com `id`",
      },
      {
        id: "dv-imagem-enxuta--parar-de-cortar",
        text: "Anote antes e depois: tamanho, tempo da primeira construção, tempo ao mudar uma linha, quantidade de programas. O tamanho pesa quando a imagem é baixada, então importa mais em máquina nova e rede lenta. De 1,6 GB para 200 MB muda a vida; de 60 para 55, não. Pare quando o corte seguinte dificultar investigar um problema às três da manhã",
      },
    ],
    tools: [
      "BuildKit, o construtor do Docker, com `docker build --check`",
      "`docker history` e `docker save` para ler camadas",
      "`.dockerignore` em cada serviço",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Docker: boas práticas de construção",
        url: "https://docs.docker.com/build/building/best-practices/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker: construção em várias etapas",
        url: "https://docs.docker.com/build/building/multi-stage/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker: segredos durante a construção",
        url: "https://docs.docker.com/build/building/secrets/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker: conferir a receita sem construir",
        url: "https://docs.docker.com/build/checks/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que explique a imagem que você tem, linha a linha do `docker history`, antes de reescrever. Ele adora trocar tudo pela menor base possível. Aceite uma mudança por vez, com a medida depois de cada uma e o serviço respondendo.",
      prompt:
        "Quero reduzir esta imagem entendendo cada corte. Uma mudança por vez, com medida.\n\nReceita atual:\n```dockerfile\n[cole, sem segredo]\n```\nSaída de `docker history`:\n```\n[cole]\n```\nLinguagem e bibliotecas com parte compilada: [liste]\nO que preciso ter dentro para investigar problema: [ex.: shell, cliente do banco]\nTempo de construção ao mudar uma linha do código: [s]\n\n1. Agrupe as camadas em base, bibliotecas, código e sobra, com o tamanho de cada grupo.\n2. Liste até cinco mudanças, da que mais reduz para a que menos reduz. Para cada uma: redução esperada, risco e como eu provo que o serviço continua funcionando.\n3. Diga se alguma camada guarda arquivo apagado depois, ou valor passado por ARG ou ENV que não devia estar ali. Mostre o comando que comprova.\n4. Reescreva a receita só com a primeira mudança. Espere a minha medida antes da próxima.\n5. Diga em que ponto você pararia de cortar e por quê.\n\nNão troque a base por outra família de sistema sem avisar o que pode quebrar.",
    },
    challenge:
      "Faça a pior receita que funcione para `bilhete` (Python), `fila` (Go) e `aviso` (Node.js): base completa, `COPY . .` no início, um arquivo de 30 MB copiado e depois apagado, e a chave falsa `ficha-de-mentira` em `ARG`. Prove o estrago: ache o arquivo apagado e a chave dentro da imagem. Depois melhore uma coisa por vez, medindo tamanho e tempo ao mudar uma linha. No fim, cada serviço roda com usuário comum, responde `/saude`, para em menos de dois segundos e passa em `docker build --check`. Entregue a tabela antes e depois dos três, as duas provas, o que você perdeu na imagem sem shell e o corte que decidiu não fazer.",
    mastery: [
      "Explica de onde vem o peso de uma imagem lendo as camadas.",
      "Ordena a receita para que mudar uma linha não reinstale bibliotecas.",
      "Encontra um arquivo apagado e um segredo dentro de uma imagem.",
      "Justifica a base escolhida pelo que se perde ao operar.",
    ],
    selfCheck: [
      {
        question: "Apaguei a chave na linha seguinte da receita. Por que ela ainda vaza?",
        answer:
          "Porque cada instrução gera uma camada separada, e a imagem leva todas. A segunda só anota que o arquivo não deve aparecer; a primeira continua com ele. Quem recebe a imagem pode desempacotar as camadas e ler. A saída é a chave nunca entrar: montagem de segredo durante a construção. E, se a imagem já saiu da sua máquina, trate a chave como perdida e troque-a.",
      },
      {
        question: "Vale trocar a base para ganhar 40 MB e perder o shell?",
        answer:
          "Depende de como você investiga. Se o registro e as medidas respondem às perguntas, a falta do shell custa pouco e tira ferramentas de quem invadir. Se a equipe ainda resolve problema entrando no contêiner, a perda aparece no pior dia. Dá para testar: passe uma semana sem abrir shell em produção e anote quando fez falta. Tamanho sozinho não decide.",
      },
    ],
  }),

  defineTopic("dv-construir-igual", {
    summary:
      "Fazer a construção de hoje e a de daqui a seis meses darem o mesmo pacote: versões travadas, base por resumo, data controlada e um caminho para receber novidade sem susto.",
    why: "Ninguém mudou o código e a construção de hoje falhou, ou pior, passou e saiu diferente. A receita dizia “a versão mais nova”, e a mais nova mudou durante a noite. Travar tudo resolve e cria outro problema: seis meses parado, com falhas conhecidas dentro. O equilíbrio é travar sempre e atualizar por escolha, com um robô que propõe, um teste que decide e alguns dias de espera, porque versão adulterada costuma ser descoberta depois de publicada.",
    subtopics: [
      {
        id: "dv-construir-igual--onde-entra-a-novidade",
        text: "Procure na receita tudo que busca algo de fora sem dizer exatamente o quê: `FROM python:3.14-slim`, `pip install fastapi`, `apt-get install curl`, um `curl` que baixa a última versão de uma ferramenta, a máquina `ubuntu-latest` do pipeline. Cada um é uma porta por onde a construção muda sem commit. Faça a lista antes de fechar a primeira",
      },
      {
        id: "dv-construir-igual--arquivo-de-trava",
        text: "O arquivo de trava registra a versão exata e o resumo de cada biblioteca, inclusive as que vieram de carona: `package-lock.json` no Node.js, `go.sum` no Go, `uv.lock` ou `requirements.txt` com resumos no Python. Ele vai para o Git. E use o comando que respeita a trava: `npm ci`, e não `npm install`; `pip install --require-hashes`. Se a trava e a lista discordam, a construção deve falhar",
      },
      {
        id: "dv-construir-igual--base-por-resumo",
        text: "`python:3.14-slim` é um nome cujo conteúdo muda a cada correção. Escreva também o resumo, `FROM python:3.14-slim@sha256:...`: quem decide é ele, e o nome fica para gente ler. O custo aparece no dia seguinte, porque a correção de segurança da base deixa de chegar sozinha. Só trave a base se algo ou alguém for renovar esse resumo, com data marcada",
      },
      {
        id: "dv-construir-igual--data-dentro-do-pacote",
        text: "Mesmo com tudo travado, dois `tar` do mesmo commit, em clones diferentes, dão resumos diferentes, porque guardam a hora dos arquivos, o dono, a permissão e a ordem de leitura do disco. Controle os quatro: `tar --sort=name --mtime=@1700000000 --owner=0 --group=0 --numeric-owner --mode='u+rwX,go+rX,go-w'` e, na compressão, `gzip -n`. Use a hora do commit, `git log -1 --format=%ct`, para a data ter sentido",
      },
      {
        id: "dv-construir-igual--imagem-repetivel",
        text: "Em imagem, passe `SOURCE_DATE_EPOCH` como argumento e peça ao construtor `rewrite-timestamp=true` na saída. Acrescente `--provenance=false`: o construtor anexa uma ficha com a hora da construção, e ela sozinha muda o resumo do conjunto. Nos testes deste tópico (Docker 29), três construções comuns deram três resumos; com as três opções, duas seguidas deram o mesmo. Se ainda diferir, abra as duas e compare camada a camada: costuma ser arquivo de cache, registro de instalação ou número sorteado",
      },
      {
        id: "dv-construir-igual--robo-e-teste",
        text: "Um robô como o Renovate ou o Dependabot lê as travas e abre um pedido por atualização. O teste decide, e aqui se paga a qualidade dele: se ninguém confia no resultado, os pedidos se acumulam. Junte correções pequenas num pedido semanal, deixe versão grande separada e limite quantos ficam abertos. Pedido de robô esquecido há meses equivale a não ter robô",
      },
      {
        id: "dv-construir-igual--quarentena",
        text: "Espere alguns dias antes de adotar uma versão recém-publicada: `minimumReleaseAge` no Renovate, `min-release-age` no npm. Pacote adulterado costuma ser percebido e retirado cedo, e a espera deixa você fora do susto. A exceção é a correção de uma falha que já está sendo explorada: aí a espera é o risco. Escreva quem libera a exceção e olhe o que mudou antes de aceitar",
      },
      {
        id: "dv-construir-igual--copia-interna",
        text: "Se o depósito público cair ou apagar uma versão, você consegue construir? Uma cópia interna (um intermediário que guarda o que já foi baixado) responde que sim e acelera o pipeline. Ela tem limite: guarda também o que veio adulterado, e precisa de limpeza e de cópia de segurança. Teste desligando a internet da construção: o que falhar é o que ainda vem de fora",
      },
    ],
    tools: [
      "Arquivo de trava de cada linguagem, sempre no Git",
      "Renovate ou Dependabot, com espera configurada",
      "`docker buildx imagetools inspect`, para ler o resumo da base",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Reproducible Builds: documentação",
        url: "https://reproducible-builds.org/docs/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker: construção repetível no pipeline",
        url: "https://docs.docker.com/build/ci/github-actions/reproducible-builds/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Renovate: idade mínima de uma versão",
        url: "https://docs.renovatebot.com/key-concepts/minimum-release-age/",
        free: true,
        lang: "en",
        note: "Mostra também o que acontece com a correção de segurança.",
      },
    ],
    ai: {
      strategy:
        "O assistente conhece as opções de cada ferramenta para travar versão, mas sugere números que ele lembra. Nunca copie dele uma versão ou um resumo: peça o comando que os lê da fonte. Use-o para achar as portas abertas na receita, que é leitura paciente.",
      prompt:
        "Procure por onde esta construção pode mudar sem que ninguém mude o código.\n\nReceita:\n```\n[cole o Dockerfile ou o script]\n```\nPipeline:\n```yaml\n[cole os passos de construção]\n```\nArquivos de trava que existem: [liste]\nResumos de duas construções do mesmo commit: [a] e [b]\n\n1. Tabela: linha | o que busca de fora | o que hoje decide a versão | o que aconteceria se saísse versão nova esta noite.\n2. Para cada linha aberta, escreva como travar e o comando que me mostra a versão ou o resumo atual. Não preencha números: deixe [LER COM O COMANDO].\n3. Diga quem passaria a renovar cada trava e com que frequência. Trava sem dono, aponte.\n4. Se os dois resumos diferem, liste as causas prováveis nesta receita e como comparar os dois pacotes por dentro.\n5. Escreva a regra de espera para versões novas em duas frases: a comum e a exceção para falha em exploração, com quem libera.\n\nNão proponha travar o que eu não consigo atualizar depois.",
    },
    challenge:
      "Construa o pacote `.tar.gz` do `bilhete` em dois clones novos, feitos com um segundo de intervalo, e mostre os resumos diferentes; ajuste até ficarem iguais. Faça o mesmo com a imagem, usando o resumo da base e `SOURCE_DATE_EPOCH`. Depois simule a novidade da noite: ponha uma biblioteca sem versão numa receita e com trava em outra, e explique o que cada uma instalaria daqui a um mês. Configure um robô num repositório de teste, com espera de sete dias e um pedido semanal. Entregue os quatro pares de resumos, a lista de portas abertas com o que você fechou, o arquivo do robô e a regra de exceção para uma falha já explorada.",
    mastery: [
      "Lista tudo o que a receita busca de fora sem versão exata.",
      "Constrói duas vezes com o mesmo resumo, ou explica o que ainda difere.",
      "Mantém um caminho de atualização para cada coisa travada.",
      "Decide entre esperar e atualizar já, com o motivo escrito.",
    ],
    selfCheck: [
      {
        question: "Travar tudo não deixa o sistema cheio de falhas conhecidas?",
        answer:
          "Deixa, se for só travar. A trava garante que nada muda sem um commit; ela não diz que nada deve mudar. Por isso vem junto com o robô que propõe atualização, o teste que a confere e o exame periódico do que está no ar. Sem trava, você também não está seguro: apenas não sabe qual versão tem, o que é pior no dia em que uma delas for adulterada.",
      },
      {
        question: "Duas construções deram resumos diferentes. Há algo errado?",
        answer:
          "Pode não haver: a hora gravada nos arquivos já basta. O problema é não saber. Fixe data, ordem e dono, trave as versões e compare de novo. Se ficar igual, você passa a poder provar que um pacote saiu daquele código. Se continuar diferente, abra os dois: o que sobrar é a parte da construção que você ainda não controla, e vale descobrir qual é.",
      },
    ],
  }),

  defineTopic("dv-registro-de-imagens", {
    summary:
      "Guardar e buscar imagens sabendo o que o nome promete: etiqueta que muda, resumo que não muda, um nome para dois processadores, quem pode enviar e uma faxina que não derruba o que está no ar.",
    why: "O registro parece um depósito sem segredos até três dias ruins. No primeiro, duas máquinas com a “mesma” versão se comportam diferente, porque alguém sobrescreveu a etiqueta. No segundo, a imagem feita num notebook novo não abre no servidor. No terceiro, a limpeza apaga justamente a que estava em produção, e ninguém percebe até a primeira máquina reiniciar. Um registro na sua máquina deixa provocar os três sem prejuízo.",
    subtopics: [
      {
        id: "dv-registro-de-imagens--nome-completo",
        text: "`localhost:5001/balsa/bilhete:1.4.0` diz onde está (`localhost:5001`), de quem é e o que é (`balsa/bilhete`) e qual (`1.4.0`). Sem o endereço, o Docker supõe o Docker Hub; sem a etiqueta, supõe `latest`. Para enviar, dê o nome completo com `docker tag` e use `docker push`. Um nome escrito pela metade é a causa comum de buscar a imagem de um estranho",
      },
      {
        id: "dv-registro-de-imagens--registro-local",
        text: "Suba um registro para estudar: `docker run -d --name registro -p 127.0.0.1:5001:5000 registry:3`. Ele não tem senha, por isso fica só na sua máquina. `curl localhost:5001/v2/_catalog` lista o que há, e `.../v2/balsa/bilhete/tags/list` lista as etiquetas. É um serviço comum por trás, com pedidos e respostas que você consegue ver",
      },
      {
        id: "dv-registro-de-imagens--etiqueta-muda",
        text: "Envie o `bilhete:1.4.0`, anote o resumo com `docker buildx imagetools inspect`, mude uma linha, construa e envie com a mesma etiqueta. O registro aceita, e o resumo muda. Quem já tinha a imagem segue com a antiga; quem buscar agora recebe a nova. Proíba sobrescrever etiqueta de versão, se o seu registro oferecer isso, e, para publicar, use o resumo",
      },
      {
        id: "dv-registro-de-imagens--latest",
        text: "`latest` não significa a mais nova: é a etiqueta usada quando ninguém escreve outra. Se você envia só `1.6.0`, `latest` continua onde estava. Em produção ela esconde duas respostas: qual versão está no ar, e para qual voltar. Serve para experimentar na própria máquina; na lista de um ambiente, não",
      },
      {
        id: "dv-registro-de-imagens--dois-processadores",
        text: "Notebook com processador ARM e servidor x86 não rodam o mesmo programa: o erro é `exec format error`. Uma etiqueta pode apontar para um índice com uma imagem de cada, e o Docker escolhe a certa: `docker buildx build --platform linux/amd64,linux/arm64 --push`. Em Go, compile para o outro sem imitá-lo, com `--platform=$BUILDPLATFORM` na etapa de construção; onde se imita o processador, demora mais. Se o Docker responder `Multi-platform build is not supported`, a sua instalação guarda imagens do modo antigo: crie um construtor com `docker buildx create --name dois --driver-opt network=host` e acrescente `--builder dois` ao comando",
      },
      {
        id: "dv-registro-de-imagens--promover-sem-reconstruir",
        text: "`docker buildx imagetools create -t .../bilhete:producao .../bilhete:1.5.0` cria outra etiqueta para o mesmo conteúdo, sem baixar nem construir. Confira que o resumo é igual nas duas. Se produção usa outro registro, copie entre eles e confira de novo. O ambiente guarda o resumo; a etiqueta `producao` serve para uma pessoa se localizar",
      },
      {
        id: "dv-registro-de-imagens--limite-e-copia",
        text: "O Docker Hub limita buscas por conta e, sem entrar em conta, por endereço de rede: um escritório inteiro divide a mesma cota, e o pipeline para com o código 429. Entre com uma conta, e mantenha uma cópia local do que você usa. O `registry` faz esse papel de intermediário. O limite muda: consulte a página oficial antes de contar com um número",
      },
      {
        id: "dv-registro-de-imagens--quem-envia-e-faxina",
        text: "Só o pipeline envia; pessoas e servidores só buscam. Na faxina, a regra “apagar o que tem mais de 30 dias” derruba o serviço que não muda há 40. Monte primeiro a lista do que está no ar e das últimas versões para voltar, e exclua o resto, mostrando antes o que sairia. No `registry`, apagar pelo resumo leva todas as etiquetas dele, e o espaço só volta com a coleta de lixo",
      },
    ],
    tools: [
      "`registry:3`, da CNCF Distribution, num contêiner local",
      "`docker buildx imagetools` para ler e promover",
      "`curl`, para ver as respostas do registro",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "CNCF Distribution: o registro aberto",
        url: "https://distribution.github.io/distribution/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "OCI: como um registro distribui imagens",
        url: "https://github.com/opencontainers/distribution-spec/blob/main/spec.md",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker: imagem para mais de um processador",
        url: "https://docs.docker.com/build/building/multi-platform/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker Hub: uso e limites de busca",
        url: "https://docs.docker.com/docker-hub/usage/pulls/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Regra de faxina escrita por assistente merece desconfiança: ele raciocina por data, e o que protege a produção é a lista do que está em uso. Peça primeiro a versão que só mostra, rode contra um registro de estudo e tente fazê-la apagar o que não devia.",
      prompt:
        "Escreva comigo uma faxina de registro que nunca apague o que está em uso. Começamos por um registro local de estudo.\n\nRegistro: [ex.: registry:3 em localhost:5001]\nEtiquetas e resumos por serviço:\n```\n[cole]\n```\nO que está em cada ambiente, por resumo:\nteste: [...]\nhomologacao: [...]\nproducao: [...]\nVersões que preciso manter para voltar: [n]\n\n1. Antes de código: escreva a regra em até cinco frases, na ordem em que se aplicam. O que está em uso vem primeiro.\n2. Aponte na minha lista etiquetas diferentes com o mesmo resumo e o que acontece com as outras se uma for apagada.\n3. Escreva o script que só MOSTRA o que sairia e por quê, com uma linha por item. Se a lista de uso vier vazia ou a consulta falhar, ele para com erro e não apaga nada.\n4. Dê quatro casos em que uma regra só por data erraria.\n5. Depois que eu confirmar a lista, a versão que apaga, com limite de itens por rodada.\n\nDiga como recupero o espaço em disco e se o registro precisa parar para isso.",
    },
    challenge:
      "No registro local, provoque os três dias ruins. Primeiro: envie duas imagens diferentes com a etiqueta `1.4.0` e mostre que quem já tinha a antiga segue com ela. Segundo: envie a `fila` só para um processador diferente do seu e tente rodar; depois publique para os dois com um nome só. Terceiro: escreva uma faxina por data que apague a imagem de “produção” e prove o estrago buscando-a de novo; reescreva-a com a lista do que está em uso e uma saída que só mostra. No fim, promova a 1.5.0 sem reconstruir. Entregue os resumos de cada etapa, a saída dos erros, as duas versões da faxina e o que ela faz quando a lista de uso vem vazia.",
    mastery: [
      "Lê o nome completo de uma imagem e diz de onde ela virá.",
      "Mostra uma etiqueta apontando para dois conteúdos em momentos diferentes.",
      "Publica um nome que serve para dois processadores.",
      "Limpa o registro sem apagar o que está no ar, e prova.",
    ],
    selfCheck: [
      {
        question:
          "Duas máquinas dizem rodar `bilhete:1.4.0` e se comportam diferente. Como investigar?",
        answer:
          "Compare o resumo, e não a etiqueta: `docker inspect` mostra de qual imagem cada contêiner nasceu. Se diferem, alguém enviou outro conteúdo com o mesmo nome entre uma busca e outra. O conserto imediato é pôr as duas no mesmo resumo; o duradouro é impedir a sobrescrita e fazer a lista do ambiente guardar o resumo. Se são iguais, olhe a configuração de cada máquina.",
      },
      {
        question: "A produção está rodando. Que mal faz apagar a imagem dela do registro?",
        answer:
          "Nenhum na hora, e é isso que engana. O contêiner em execução já tem a imagem na máquina. O problema chega quando uma máquina reinicia limpa, entra uma nova ou alguém precisa voltar àquela versão: a busca falha e não há o que rodar. Por isso a faxina parte da lista do que está em uso e das versões guardadas para a volta, e a data só decide sobre o que sobrar.",
      },
    ],
  }),

  defineTopic("dv-conjunto-na-sua-maquina", {
    summary:
      "Subir os serviços da empresa, o banco e as mensagens com um comando, na sua máquina: nomes no lugar de endereços, espera de verdade, dado inventado e clareza sobre o que isso não imita.",
    why: "Uma pessoa nova na equipe leva dias para ter o sistema rodando, seguindo um roteiro que envelheceu. E quem já tem, tem cada um o seu. Um arquivo no repositório resolve as duas coisas, desde que suba do zero num computador limpo. O perigo vem depois: o conjunto funciona tão bem que alguém passa a acreditar que a produção é igual. Ele serve para desenvolver e testar a conversa entre serviços, e o que ele não mostra precisa estar escrito.",
    subtopics: [
      {
        id: "dv-conjunto-na-sua-maquina--um-arquivo",
        text: "O `compose.yaml`, na raiz do repositório, lista cada serviço: de onde vem a imagem (`build:` ou `image:`), configuração, portas e do que depende. O nosso tem `bilhete`, `fila`, `embarque`, `aviso`, `banco` (PostgreSQL) e `mensagens` (Valkey, que leva recados entre serviços). `docker compose up -d --wait` sobe e só volta quando está pronto; `docker compose config -q` confere o arquivo antes",
      },
      {
        id: "dv-conjunto-na-sua-maquina--nome-no-lugar-de-endereco",
        text: "Cada serviço alcança o outro pelo nome: de dentro do `bilhete`, o endereço é `http://fila:8081`. Usar `localhost` ali dá conexão recusada, porque `localhost` é o próprio contêiner. A porta também é a de dentro. Publicar porta só interessa ao que você abre no navegador, sempre com `127.0.0.1:` na frente; banco e mensagens não precisam de nenhuma",
      },
      {
        id: "dv-conjunto-na-sua-maquina--pronto-e-nao-ligado",
        text: "`depends_on` sozinho espera o contêiner ligar, não ficar pronto: declare um `healthcheck`, um teste que o Docker repete, e use `condition: service_healthy`. Isso só ajuda na partida. Com tudo no ar, rode `docker compose stop banco`, tente comprar, rode `docker compose start banco` e tente de novo, sem reiniciar o `bilhete`. Faça igual com a `fila`. Em produção eles caem fora de ordem, e cada serviço precisa voltar a tentar sozinho",
      },
      {
        id: "dv-conjunto-na-sua-maquina--dado-inventado",
        text: "Arquivos `.sql` montados em `/docker-entrypoint-initdb.d` rodam quando o banco nasce vazio, e só aí. Acrescentou uma viagem e nada mudou? O volume já existia. `docker compose down -v` apaga os volumes deste projeto e a semente roda de novo; confira a pasta antes, porque apaga mesmo. Dado inventado sempre: cópia de produção em notebook é vazamento esperando a hora",
      },
      {
        id: "dv-conjunto-na-sua-maquina--perfis",
        text: "Nem todo dia se mexe em tudo. Com `profiles: [avisos]`, o `aviso` só sobe quando pedido: `docker compose --profile avisos up -d`. Deixe sem perfil o mínimo que faz uma compra funcionar. Se outro serviço depende do que tem perfil, o arranjo falha ou puxa mais do que você queria: teste cada combinação que você promete no README",
      },
      {
        id: "dv-conjunto-na-sua-maquina--mudar-sem-reconstruir",
        text: "`docker compose watch` acompanha as pastas. Com `sync+restart`, copia o arquivo alterado para dentro e reinicia; com `rebuild`, constrói de novo quando muda a lista de bibliotecas. Alterar uma linha e ver o resultado leva segundos. Lembre que o contêiner ficou diferente da imagem: antes de enviar, rode `docker compose up -d --build`",
      },
      {
        id: "dv-conjunto-na-sua-maquina--diferenca-escrita",
        text: "Escreva no README o que este conjunto não imita: uma cópia de cada serviço em vez de várias, rede sem falha nem demora, banco sem senha e com vinte linhas, nenhuma publicação gradual, nenhum limite de verdade. Ao lado de cada item, diga onde aquilo é testado. Item sem resposta é um risco aberto, e a lista serve para enxergá-lo",
      },
      {
        id: "dv-conjunto-na-sua-maquina--memoria-e-pipeline",
        text: "Meça com `docker stats --no-stream`: os seis em repouso, nos testes deste tópico (Docker 29), somaram menos de 100 MB; um serviço em Java ou um banco com carga muda a conta. Ponha `mem_limit` nos seus. O mesmo arquivo serve ao pipeline: sobe com `--wait`, roda o teste de uma compra inteira, guarda `docker compose logs` se falhar e derruba tudo no fim, sempre",
      },
    ],
    tools: [
      "Docker Compose, com `up --wait`, perfis e `watch`",
      "`postgres` e `valkey/valkey`, imagens oficiais",
      "`docker stats`, para saber quanto o conjunto consome",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Docker Compose: documentação",
        url: "https://docs.docker.com/compose/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Compose: ordem de partida e estar pronto",
        url: "https://docs.docker.com/compose/how-tos/startup-order/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Compose: perfis",
        url: "https://docs.docker.com/compose/how-tos/profiles/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Compose: acompanhar mudanças no código",
        url: "https://docs.docker.com/compose/how-tos/file-watch/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escrever o primeiro `compose.yaml` é tarefa boa para o assistente. O que ele costuma errar é espera, porta aberta para a rede e senha escrita no arquivo. Confira esses três e teste do zero: derrube tudo com os volumes e suba de novo, como faria alguém que chegou hoje.",
      prompt:
        "Revise o meu conjunto local como quem acabou de chegar à equipe e só tem o repositório.\n\n`compose.yaml`:\n```yaml\n[cole, sem segredo]\n```\nTrecho do README que explica como subir:\n[cole]\nSaída de `docker compose up -d --wait` numa máquina limpa:\n```\n[cole]\n```\nMemória da máquina: [GB]. Memória medida por serviço: [cole do docker stats]\n\n1. Simule a primeira subida: em que passo eu travaria, com que mensagem, e o que falta no README.\n2. Para cada dependência, diga se o arquivo espera estar pronto ou só ligado, e o que o serviço faz se o banco cair depois.\n3. Liste as portas publicadas e quem as alcança. Aponte as desnecessárias.\n4. Diga que dado nasce junto, quando ele deixa de ser recriado e como volto ao estado inicial.\n5. Tabela “isto não é a produção”: diferença | defeito que ela esconde | onde seria testado.\n\nNão acrescente serviço novo. Se algo no arquivo estiver sobrando, diga.",
    },
    challenge:
      "Escreva o `compose.yaml` dos quatro serviços com banco e mensagens, dado inventado e dois perfis. Teste como quem chegou hoje: clone em outra pasta, siga só o README e cronometre até a primeira resposta. Depois provoque quatro falhas e anote a mensagem de cada uma: `localhost` no lugar do nome, banco sem espera, porta já ocupada e semente alterada que não aparece. Use `watch` para mudar uma linha e meça o tempo. Por fim, rode o conjunto no pipeline com um teste que atravesse dois serviços e guarde o registro quando falhar. Entregue o arquivo, o tempo, as quatro mensagens, a memória medida e a tabela do que o conjunto não imita.",
    mastery: [
      "Sobe o conjunto do zero numa pasta limpa, só com o README.",
      "Faz um serviço esperar o banco estar pronto e tentar de novo quando ele cai.",
      "Explica por que a semente não rodou e volta ao estado inicial.",
      "Escreve o que o conjunto não imita e onde cada item é testado.",
    ],
    selfCheck: [
      {
        question:
          "O `bilhete` não alcança a `fila`, embora ela responda no navegador. O que verificar?",
        answer:
          "O endereço configurado. No navegador você usa a porta publicada na sua máquina, em `localhost`. De dentro do `bilhete`, `localhost` é ele mesmo; o endereço certo é o nome do serviço com a porta interna, `http://fila:8081`. Teste de dentro, com `docker compose exec bilhete` e um pedido. Se o nome não resolver, a `fila` está parada ou em outro projeto do Compose.",
      },
      {
        question: "O teste passa no conjunto local. Por que não basta para publicar?",
        answer:
          "Porque o conjunto prova que os serviços se entendem, em condições fáceis: uma cópia de cada, rede perfeita, poucos dados, tudo na mesma versão. Ele não mostra duas versões no ar ao mesmo tempo, demora na rede, falta de memória com carga nem permissão que falta em produção. A tabela do que não é imitado diz onde cada uma dessas coisas será testada, ou admite que não será.",
      },
    ],
  }),
];
