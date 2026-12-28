import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DV_FASE_05: Topic[] = [
  defineTopic("dv-configuracao-por-ambiente", {
    summary:
      "Separar o que muda entre `teste`, `homologacao` e `producao`, escrever só a diferença, conferir o resultado com um esquema antes de publicar e fazer o serviço recusar a partida, com frase clara, quando algo está errado.",
    why: "São quatro serviços em três ambientes: doze configurações parecidas, cada uma com uma linha diferente que alguém precisa lembrar. Um nome digitado errado não dá erro nenhum; o serviço ignora a linha e usa o padrão. Um endereço de homologação copiado para produção tem formato perfeito e manda o passageiro para a fila errada. Esses erros são baratos quando aparecem na revisão e caros quando aparecem na véspera do feriado.",
    subtopics: [
      {
        id: "dv-configuracao-por-ambiente--o-que-muda-e-o-que-nao-muda",
        text: "Lista do que muda: endereço dos vizinhos, credencial, limite, nível de registro. Não muda: a imagem, o caminho que o pedido percorre e a regra de preço. Um `se ambiente for producao` dentro do código cria um trecho que só roda onde ninguém ensaiou",
      },
      {
        id: "dv-configuracao-por-ambiente--padrao-no-codigo",
        text: "Padrão no código, valor no ambiente: dê padrão ao que é seguro errar (tempo de espera, nível de registro) e nenhum ao que não é. Endereço do banco sem valor deve impedir a partida; com padrão `localhost`, o serviço sobe e falha no primeiro passageiro",
      },
      {
        id: "dv-configuracao-por-ambiente--so-a-diferenca-em-arquivo",
        text: "Um `comum.yaml` com o que vale para todos e um arquivo por ambiente só com a diferença. Combine a regra de junção e escreva-a: a chave do ambiente vence, e lista é trocada inteira, não somada. Gere sempre o arquivo final, porque é ele que se confere",
      },
      {
        id: "dv-configuracao-por-ambiente--esquema-que-recusa-antes",
        text: "Esquema em JSON Schema com tipo, faixa e chaves obrigatórias. Com `additionalProperties` em `false`, `NIVEL_REGISTO` (faltou uma letra) é recusado; sem isso, passa calado e o padrão vale. Rode `check-jsonschema --schemafile esquema.json producao.final.json` no `conferir.sh` do serviço",
      },
      {
        id: "dv-configuracao-por-ambiente--endereco-certo-no-lugar-errado",
        text: "Formato certo, ambiente errado: `http://fila.homologacao:8081` é um endereço válido dentro de produção. Escreva a regra com `if` e `then` no esquema: se `AMBIENTE` é `producao`, o endereço não pode citar outro ambiente. A rede fechada da fase 8 é a segunda barreira",
      },
      {
        id: "dv-configuracao-por-ambiente--cair-na-partida-com-frase-clara",
        text: "O serviço confere tudo antes de abrir a porta, mostra todos os problemas de uma vez e sai com código de erro. A frase traz o nome da chave, o que se esperava e o que veio; se a chave é segredo, diz só que está vazia ou torta, sem mostrar o valor",
      },
      {
        id: "dv-configuracao-por-ambiente--diferenca-na-revisao",
        text: "A revisão mostra a diferença entre os arquivos finais, e não só a linha editada: mudar `comum.yaml` altera os três ambientes de uma vez. Guarde também a comparação entre `homologacao` e `producao`; cada diferença precisa de um motivo escrito ao lado",
      },
      {
        id: "dv-configuracao-por-ambiente--recarregar-sem-reiniciar",
        text: "Recarregar sem reiniciar pede três cuidados: ler e conferir a nova antes de trocar, manter a antiga se a nova estiver torta e informar qual está valendo. Se o programa não faz isso, reinicie uma cópia por vez; é mais simples e o resultado é o mesmo",
      },
      {
        id: "dv-configuracao-por-ambiente--quem-mudou-e-quando",
        text: "Quem mudou e quando sai do histórico do Git, desde que ninguém edite no servidor. Faça o serviço registrar na partida um resumo da configuração sem os segredos (`sha256sum` do arquivo final): se o resumo em execução difere do que está no repositório, alguém mexeu por fora",
      },
    ],
    tools: [
      "Um arquivo comum e um por ambiente, em YAML",
      "JSON Schema, com `check-jsonschema` no pipeline",
      "`diff` entre os arquivos finais",
      "`sha256sum` do arquivo final, registrado na partida",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Doze fatores: configuração",
        url: "https://12factor.net/pt_br/config",
        free: true,
        lang: "pt-BR",
        note: "Leia como princípio: o texto manda guardar em variável de ambiente, e a prática de hoje também usa arquivo montado.",
      },
      {
        kind: "documentacao",
        title: "JSON Schema: primeiros passos",
        url: "https://json-schema.org/learn/getting-started-step-by-step",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "check-jsonschema: conferir arquivos na linha de comando",
        url: "https://github.com/python-jsonschema/check-jsonschema",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "SRE Workbook: desenho de configuração",
        url: "https://sre.google/workbook/configuration-design/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA o esquema a partir do arquivo que você já tem e gaste seu tempo tentando enganá-lo: chave com letra trocada, número entre aspas, endereço de outro ambiente. O que passar é regra que falta. Não cole valor secreto na conversa; troque por uma palavra qualquer antes.",
      prompt:
        "Tenho [quantos] serviços em três ambientes e quero parar de descobrir configuração errada depois de publicar.\n\nArquivo comum:\n[cole, com todo valor secreto trocado pela palavra OCULTO]\nDiferenças de cada ambiente:\n[cole os três trechos]\nComo o serviço lê isso hoje: [variável de ambiente, arquivo montado].\n\nFaça nesta ordem:\n1. Classifique cada chave: igual em todos, diferente por ambiente, segredo, ou suspeita (diferente sem motivo aparente).\n2. Escreva um JSON Schema que recuse chave desconhecida, tipo errado e valor fora da faixa. Se não souber a faixa, pergunte em vez de inventar.\n3. Escreva a regra que impede um ambiente de apontar para outro.\n4. Dê oito arquivos errados, um defeito em cada, e diga qual linha do esquema pega cada um. Se algum passar, mostre qual.\n5. Escreva a frase de erro que o serviço deve mostrar na partida para cada defeito, sem revelar segredo.\n\nNão mude nome de chave. Marque com [conferir] tudo o que dependa da versão do conferidor.",
    },
    challenge:
      "Pegue `bilhete` e `fila` com três ambientes. Escreva `comum.yaml`, os três arquivos de diferença, um programa curto que gera os finais e o esquema. Depois plante seis defeitos, um por vez: chave com letra trocada, número entre aspas, porta fora da faixa, endereço obrigatório ausente, endereço de homologação em produção e nível de registro detalhado em produção. Entregue uma tabela com o defeito, quem pegou (esquema, partida do serviço ou ninguém) e a frase mostrada. Pelo menos cinco devem cair antes de o serviço subir; o que escapar vira regra nova.",
    mastery: [
      "Separa o que muda por ambiente do que é do pacote, com um motivo por linha.",
      "Escreve um esquema que recusa chave desconhecida e endereço de outro ambiente.",
      "Faz o serviço sair com erro na partida e com uma frase que outra pessoa entende.",
      "Mostra na revisão a diferença entre os arquivos finais, e não só a linha editada.",
    ],
    selfCheck: [
      {
        question:
          "O esquema passou, o serviço subiu e mesmo assim o tempo de espera não mudou. O que olhar primeiro?",
        answer:
          "O nome da chave. Se o esquema não proíbe chaves desconhecidas, `ESPERA_MAXIMO_S` é aceita, ninguém a lê e o padrão do código continua valendo. Confira o arquivo final, não o que você editou, e ligue `additionalProperties` em `false`. Se o nome estiver certo, compare o resumo da configuração que o serviço registrou na partida: ele pode estar rodando com a anterior.",
      },
      {
        question:
          "Por que não dar um valor padrão para o endereço do banco e evitar que o serviço caia?",
        answer:
          "Porque cair na partida é o melhor momento para falhar: a versão antiga ainda atende e a publicação para ali. Com um padrão, o serviço sobe, se declara vivo e quebra no primeiro pedido, ou, pior, conversa com o banco errado. Padrão serve para o que é seguro errar, como nível de registro.",
      },
      {
        question: "Variável de ambiente ou arquivo?",
        answer:
          "Os dois servem para o que não é segredo. A variável é simples e todo programa lê, mas só muda reiniciando e fica visível para quem inspeciona o processo ou o contêiner. O arquivo comporta estrutura, aceita permissão própria e pode ser relido. O que decide a qualidade é outra coisa: ter um resultado final conferido por esquema antes de publicar.",
      },
    ],
  }),
  defineTopic("dv-segredo-cifrado", {
    summary:
      "Guardar o segredo no mesmo repositório do código, cifrado com SOPS e age: valor escondido, nome da chave visível na revisão, uma lista de leitores por ambiente, cópia da chave e um portão que recusa o que ficou em claro.",
    why: "A senha que circula por mensagem não tem dono, versão nem revisão. Cifrar no repositório resolve isso e cria perguntas novas: quem está na lista, o que acontece quando alguém sai, onde está a cópia da chave. As respostas intuitivas costumam estar erradas. Tirar a pessoa da lista parece encerrar o assunto, e no ensaio deste tópico quem saiu ainda leu o segredo novo.",
    subtopics: [
      {
        id: "dv-segredo-cifrado--base64-nao-e-cifra",
        text: "Base64 é só outra forma de escrever: `base64 -d` desfaz sem chave nenhuma. É assim que o objeto Secret do Kubernetes aparece num arquivo, e por isso ele não vai para o Git do jeito que está. Cifra é o que só abre com uma chave que está em outro lugar",
      },
      {
        id: "dv-segredo-cifrado--cifrar-so-o-valor",
        text: "`sops encrypt -i segredos/producao/bilhete.yaml` cifra os valores e deixa os nomes legíveis; a revisão mostra que `provedor` mudou, sem mostrar para quê. Cifre tudo por padrão. Escolher por nome, com `--encrypted-regex '^(senha|token)$'`, deixa `tokenProvedor` em claro sem avisar",
      },
      {
        id: "dv-segredo-cifrado--uma-lista-por-ambiente",
        text: "O `.sops.yaml` liga pasta e leitores: uma regra para `segredos/teste/`, outra para `segredos/producao/`. Quem desenvolve abre o de teste; produção abre com a chave do pipeline e a de duas pessoas. `age-keygen` cria o par: a metade pública entra na lista, a privada nunca sai de onde nasceu",
      },
      {
        id: "dv-segredo-cifrado--cifrar-nao-prova-autoria",
        text: "A lista é pública, então qualquer pessoa cifra um valor novo sem conseguir ler o antigo. Um pedido de mudança pode trocar a chave do provedor de pagamento por outra, ou incluir um leitor no `.sops.yaml`. Proteja as duas coisas com dono de pasta e aprovação, e leia a diferença aberta antes de aceitar",
      },
      {
        id: "dv-segredo-cifrado--alguem-saiu-da-lista",
        text: "Alguém saiu: `sops updatekeys` tira a pessoa da lista, mas mantém a chave de dados do arquivo. Com o cabeçalho antigo, que está no histórico, ela abriu até o valor trocado depois. `sops rotate` gera chave nova; e o segredo que ela já leu só deixa de valer trocado na origem",
      },
      {
        id: "dv-segredo-cifrado--copia-da-chave",
        text: "A chave de cifrar também precisa de cópia: com um leitor só, notebook perdido é segredo perdido. Tenha dois leitores por ambiente e um par de recuperação guardado fora da rede, em lugar trancado. Abra um arquivo com ele a cada semestre; cópia que nunca abriu nada é palpite",
      },
      {
        id: "dv-segredo-cifrado--abrir-sem-gravar",
        text: "No pipeline, `sops exec-env arquivo.yaml 'comando'` entrega os valores como variáveis e não escreve no disco (só aceita chaves simples, sem aninhar); `exec-file` entrega por um canal que some depois da leitura. Os valores ainda ficam visíveis para quem inspeciona o processo e para comando que imprime o ambiente",
      },
      {
        id: "dv-segredo-cifrado--barrar-antes-do-envio",
        text: "Barre antes do envio: o gancho `gitleaks git --pre-commit --staged` acha chave de formato conhecido, e a proteção de envio do GitHub faz o mesmo do outro lado. Nenhum dos dois reconhece com segurança uma senha comum. Complete com uma conferência que não pede chave: em `segredos/`, toda linha com valor, antes e depois do bloco `sops`, precisa trazer `ENC[` (só valor vazio fica às claras). Abrir com `sops decrypt`, só no trabalho do pipeline que tem a chave daquele ambiente: na máquina de quem não lê produção, isso recusaria o arquivo certo",
      },
      {
        id: "dv-segredo-cifrado--prove-o-portao",
        text: "Prove o portão com uma chave descartável. Em dezembro de 2026, o Gitleaks 8.30 não tinha regra para a chave pós-quântica que o age 1.4 cria por padrão, e só achava algumas, pela regra genérica: escreva uma regra para `AGE-SECRET-KEY-PQ-1` e teste com várias chaves. E o `diff.sops.textconv` da configuração do Git, bom para ler a diferença, fez o Gitleaks parar no arquivo em claro, não varrer nada e responder que estava tudo limpo; use a leitura aberta só num comando à parte",
      },
    ],
    tools: [
      "SOPS, com `.sops.yaml` no repositório",
      "age e `age-keygen`",
      "Gitleaks como gancho local e no pipeline",
      "Proteção de envio do GitHub",
      "`git show :arquivo`, para conferir o que está preparado e não o que está na pasta",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "SOPS: documentação",
        url: "https://getsops.io/docs/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "age: cifrar arquivos com chaves curtas e explícitas",
        url: "https://github.com/FiloSottile/age",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub: proteção de envio",
        url: "https://docs.github.com/en/code-security/concepts/secret-security/push-protection",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: Secret, com os avisos de uso",
        url: "https://kubernetes.io/docs/concepts/configuration/secret/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Gitleaks: procurar segredo em repositório",
        url: "https://github.com/gitleaks/gitleaks",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar a sua lista de leitores e os ganchos, nunca para ver um valor. O melhor pedido é de ataque: descreva quem tem acesso a quê e peça os caminhos que sobram para cada pessoa. Depois execute cada caminho com chaves de mentira; a resposta só vale se o comando confirmar.",
      prompt:
        "Vou descrever como guardamos segredos cifrados no repositório. Aponte quem ainda consegue ler ou trocar algo que não deveria.\n\nFerramentas: SOPS com age. Regras do `.sops.yaml`, só com nomes no lugar das chaves públicas:\n[cole]\nQuem pode aceitar mudança em cada pasta: [descreva]\nOnde está cada chave privada, sem a chave: [descreva]\nO que o gancho e o pipeline conferem: [descreva]\n\nPara cada personagem abaixo, escreva o que ela lê, o que ela consegue trocar sem ler e o comando que eu rodo com chaves descartáveis para confirmar:\n1. pessoa que saiu na semana passada e guardou uma cópia do repositório;\n2. colega que só tem acesso ao ambiente de teste;\n3. alguém de fora que abre um pedido de mudança;\n4. quem consegue editar o arquivo do pipeline.\n\nRegras: não peça nem aceite valor secreto. Separe o que é da ferramenta do que é da nossa regra de aprovação. Se um comportamento depender da versão do SOPS, diga e proponha a prova.\nTermine com três correções, da mais barata para a mais cara.",
    },
    challenge:
      "Crie três pares de chave de mentira (você, colega e esteira), cifre um arquivo de produção para os três e guarde no Git. Depois tire o colega só com `updatekeys`, troque um valor e tente abrir o novo arquivo como ele, juntando os valores novos ao bloco `sops` antigo e usando `sops decrypt --ignore-mac`: a soma de controle não fecha, e quem ataca a ignora. Repita depois de `rotate`. Monte o gancho e prove que ele recusa: chave privada em claro, arquivo não cifrado dentro de `segredos/` e uma linha em claro acrescentada a um arquivo cifrado. Entregue os comandos, o que cada tentativa mostrou e uma página “quem abre o quê”. Só valores inventados.",
    mastery: [
      "Explica por que base64 não protege e o que a revisão enxerga num arquivo do SOPS.",
      "Faz a saída de uma pessoa em três passos: lista, chave de dados nova e segredo trocado na origem.",
      "Prova, com chave descartável, que o portão recusa o que deveria.",
      "Abre um arquivo com a chave de recuperação e mostra o registro do ensaio.",
    ],
    selfCheck: [
      {
        question: "`sops filestatus` diz que o arquivo está cifrado. Posso aceitar a mudança?",
        answer:
          "Não só por isso. Ele olha se há o bloco de controle do SOPS, e não cada valor. No ensaio, um arquivo com uma linha em claro acrescentada à mão ainda respondeu `encrypted: true`. Sem chave, pega quem procura valor sem `ENC[`. Com ela, `sops decrypt` também recusou, porque o valor não estava no formato cifrado e a soma de controle não fecharia.",
      },
      {
        question: "O repositório é privado. Por que cifrar?",
        answer:
          "Porque privado quer dizer legível por todos os que têm cópia: quem saiu, a máquina que faz a construção, o notebook perdido, o serviço ligado ao repositório. O histórico também guarda tudo o que já passou por ali. Cifrado, o acesso ao código deixa de ser acesso ao banco de produção.",
      },
      {
        question: "Achamos uma senha em claro num envio de ontem. Basta apagar o arquivo e cifrar?",
        answer:
          "Não. Ela está no histórico e em toda cópia feita desde então, e deve ser tratada como conhecida. Troque primeiro na origem, veja no registro se alguém a usou e só depois cifre a nova. Limpar o histórico vem por último e não substitui a troca.",
      },
    ],
  }),
  defineTopic("dv-cofre-de-segredos", {
    summary:
      "Tirar o segredo do arquivo e pôr atrás de um serviço que pergunta quem é, entrega por pouco tempo e anota a leitura: OpenBao com permissão por caminho, senha de banco que nasce na hora, cofre fechado depois do reinício e cópia ensaiada.",
    why: "O arquivo cifrado não responde a três perguntas: quem leu a senha ontem, até quando ela vale e como tirar o acesso de um serviço só. O cofre responde, e cobra por isso. Ele vira uma peça da qual os quatro serviços dependem, que acorda trancada depois de um reinício e que, mal copiada, perde tudo de uma vez. Este tópico serve tanto para montar um quanto para decidir que ainda não é hora.",
    subtopics: [
      {
        id: "dv-cofre-de-segredos--quando-o-arquivo-deixa-de-bastar",
        text: "Sinais de que o arquivo cifrado não basta: precisa saber quem leu, a senha tem de vencer sozinha, ou trocar uma chave exige publicar quatro serviços. Sem nenhum deles, o cofre é um serviço crítico a mais para atualizar, copiar e atender de madrugada",
      },
      {
        id: "dv-cofre-de-segredos--provar-quem-e",
        text: "Provar quem é sem outra senha: o cofre aceita um documento assinado por quem já conhece o programa, como o cluster ou o pipeline, e confere emissor, serviço e destino. Se o serviço precisa guardar uma senha para chegar ao cofre, você só mudou o segredo de lugar",
      },
      {
        id: "dv-cofre-de-segredos--permissao-por-caminho",
        text: "A política lista caminhos e ações, e o resto é negado. `bilhete` recebe `read` em `database/creds/bilhete-leitura` e nada mais. Prove com a própria credencial dele: a leitura prevista funciona, e a configuração do banco, a lista de segredos e o caminho de `fila` devolvem `permission denied`",
      },
      {
        id: "dv-cofre-de-segredos--senha-que-nasce-na-hora",
        text: "Senha de banco criada na hora: o cofre cria um usuário no PostgreSQL com prazo e o remove no fim. O serviço renova até o prazo máximo, depois pede outro. Dê ao cofre um usuário só dele no banco, com `CREATEROLE` e o papel de leitura concedido `WITH ADMIN OPTION`, e troque a senha desse usuário com `bao write -f database/rotate-root/...`: ninguém mais a vê, nem quem configurou. Com o administrador geral ali, você se tranca para fora",
      },
      {
        id: "dv-cofre-de-segredos--a-conexao-que-ficou-aberta",
        text: "No ensaio com PostgreSQL 17, a conexão aberta sobreviveu ao fim do prazo, mas perdeu a permissão: a consulta passou a responder `permission denied for table`. A reserva de conexões do serviço precisa descartar cada uma antes do prazo máximo, senão o erro chega ao passageiro",
      },
      {
        id: "dv-cofre-de-segredos--ate-o-servico-sem-ele-saber",
        text: "Para o código não conhecer o cofre, um programa auxiliar busca e escreve um arquivo em memória, ou um operador como o External Secrets copia para um Secret do cluster. O segundo é cômodo e tem preço: a cópia vale para quem lê Secrets ali, e a revogação só chega na próxima atualização",
      },
      {
        id: "dv-cofre-de-segredos--registro-de-quem-leu",
        text: "O registro guarda quem, qual caminho, quando e de onde, com o valor trocado por um resumo. Ligue dois destinos, com blocos `audit` no arquivo de configuração (o comando `bao audit enable` vem recusado de fábrica): se nenhum consegue gravar, o OpenBao deixa de atender, de propósito. Mande uma cópia para fora da máquina, e alerte para leitura fora do comum, como um caminho que ninguém lê",
      },
      {
        id: "dv-cofre-de-segredos--fechado-depois-do-reinicio",
        text: "Depois de reiniciar, o cofre volta fechado e responde erro 503 até juntar as partes da chave (duas de três, por exemplo, com pessoas diferentes). Dá para abrir sozinho com uma chave guardada em outro serviço, e então aquele serviço passa a ser o ponto que decide. Nunca guarde todas as partes na máquina do cofre",
      },
      {
        id: "dv-cofre-de-segredos--cofre-fora-do-ar-e-copia",
        text: "Cofre fora do ar: quem já tem credencial segue até o prazo vencer, e quem sobe agora não sobe. Escolha o prazo maior que o tempo que você leva para reabrir. Copie com `bao operator raft snapshot save` e ensaie a volta: numa instância nova ela pede `-force`, e só abre com as partes da chave do cofre original",
      },
    ],
    tools: [
      "OpenBao, com armazenamento próprio (raft)",
      "PostgreSQL em contêiner, para a senha com prazo",
      "`bao policy`, `bao lease` e o bloco `audit` da configuração",
      "External Secrets, quando os serviços vivem no cluster",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenBao: o que é",
        url: "https://openbao.org/docs/what-is-openbao/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenBao: prazo, renovação e revogação",
        url: "https://openbao.org/docs/concepts/lease/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenBao: credencial de banco criada na hora",
        url: "https://openbao.org/docs/secrets/databases/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenBao: registro de leitura e o que acontece quando ele trava",
        url: "https://openbao.org/docs/audit/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "External Secrets: visão geral",
        url: "https://external-secrets.io/latest/introduction/overview/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Antes de instalar, peça à IA que defenda não ter cofre, com os seus números de serviços e pessoas. Se a defesa convencer, fique no arquivo cifrado. Decidido o cofre, use-a para ler políticas em voz alta e procurar permissão larga; confirme cada frase com a credencial do próprio serviço.",
      prompt:
        "Ajude a revisar as permissões de um cofre OpenBao antes de eu ligar os serviços nele.\n\nServiços e o que cada um precisa ler:\n[liste: serviço, caminho, para quê]\nPolíticas atuais:\n[cole os arquivos de política]\nComo cada serviço prova quem é: [cluster, pipeline, outro]\nPrazo padrão e máximo de cada credencial: [preencha]\n\nQuero:\n1. Uma frase por regra, começando com o nome do serviço: “bilhete pode…”.\n2. As regras largas demais: asterisco no caminho, `sudo`, `list` sem necessidade, escrita onde só há leitura.\n3. Para cada serviço, dois comandos que devem funcionar e três que devem ser negados, para eu rodar com a credencial dele.\n4. O que para, e depois de quanto tempo, se o cofre ficar fechado por [minutos].\n5. O que um invasor com o token de [serviço] alcança antes e depois de eu revogar.\n\nNão invente nome de caminho. Se uma opção mudar entre versões, escreva “conferir na documentação do OpenBao” ao lado.",
    },
    challenge:
      "Suba um OpenBao só na sua máquina, em `127.0.0.1`, com três partes de chave e duas para abrir. Ligue o registro, configure o PostgreSQL de estudo e crie uma credencial de leitura com prazo de um minuto e máximo de dois. Com a credencial do `bilhete`, prove uma leitura permitida e três negadas. Deixe uma consulta repetindo até o prazo vencer e anote o erro. Reinicie o cofre, mostre quem para e quem continua, abra, tire uma cópia e restaure em outra instância. Entregue os comandos, a linha do registro que mostra a leitura e uma decisão de meia página: usar ou não nos quatro serviços.",
    mastery: [
      "Diz o que o cofre resolve que o arquivo cifrado não resolve, e o que ele passa a exigir.",
      "Prova uma permissão mínima com leituras permitidas e negadas.",
      "Prevê o que acontece com cada serviço quando o prazo vence e quando o cofre fecha.",
      "Restaura uma cópia e explica de quais chaves ela depende.",
    ],
    selfCheck: [
      {
        question:
          "O serviço recebe uma senha com prazo de uma hora. O que ele precisa saber fazer?",
        answer:
          "Renovar antes do fim, pedir outra quando chegar ao prazo máximo e trocar as conexões abertas pelas novas. O terceiro ponto é o esquecido: a conexão antiga pode continuar de pé e passar a receber recusa a cada consulta. Um programa auxiliar resolve as duas primeiras partes; a reserva de conexões é do serviço.",
      },
      {
        question: "Revoguei a credencial no cofre. O acesso acabou?",
        answer:
          "Acabou para aquela credencial, se o cofre conseguiu falar com o banco; revogação que falha fica em fila e precisa ser acompanhada. Continua valendo o que foi copiado para fora: dado já lido, usuário criado durante o acesso e segredo comum guardado como texto, que o cofre entrega mas não sabe trocar.",
      },
      {
        question:
          "Dá para guardar as três partes da chave no mesmo gerenciador de senhas da equipe?",
        answer:
          "Dá, e então elas valem como uma parte só: quem abre aquele gerenciador abre o cofre. A divisão serve para exigir duas pessoas ou dois lugares. Distribua, escreva quem tem cada uma, e troque as partes quando alguém sair.",
      },
    ],
  }),
  defineTopic("dv-trocar-segredo-no-ar", {
    summary:
      "Trocar uma senha com os serviços atendendo, na ordem criar, distribuir, conferir e revogar, e ter um segundo caminho, mais bruto e já ensaiado, para o dia em que ela vazou.",
    why: "Muita senha antiga continua valendo porque ninguém sabe o que para se ela mudar. Isso vira problema no pior dia: a chave apareceu num repositório público e a equipe discute quem usa em vez de revogar. Quem troca com calma uma vez por trimestre descobre o serviço esquecido num dia comum, e no dia ruim só repete o caminho mais depressa.",
    subtopics: [
      {
        id: "dv-trocar-segredo-no-ar--duas-validas-ao-mesmo-tempo",
        text: "Trocar no lugar sempre abre um buraco entre mudar no banco e mudar no serviço. No ensaio, dois segundos bastaram para derrubar pedidos, e o programa que só lia a senha na partida não voltou mais. Com duas válidas ao mesmo tempo, o mesmo ensaio terminou sem nenhuma falha",
      },
      {
        id: "dv-trocar-segredo-no-ar--dois-acessos-um-dono",
        text: "No PostgreSQL, faça dois acessos, `bilhete_a` e `bilhete_b`, membros de um papel sem entrada, `bilhete_app`, que é o dono de tudo. `ALTER ROLE bilhete_a SET ROLE bilhete_app` faz a tabela criada por um pertencer ao papel comum; sem isso, o acesso novo não mexe no que o velho criou",
      },
      {
        id: "dv-trocar-segredo-no-ar--a-ordem-que-nao-derruba",
        text: "A ordem é criar a nova, entregar a todos, conferir que todos usam e só então revogar a velha. Cada passo tem volta até o último. Quem inverte os dois últimos descobre o serviço esquecido pelo alarme",
      },
      {
        id: "dv-trocar-segredo-no-ar--quem-so-le-na-partida",
        text: "Serviço que só lê na partida precisa ser reiniciado, uma cópia por vez, depois da entrega. Anote para cada um: relê sozinho, relê com sinal ou reinicia. Tarefa que roda uma vez por semana é a que falta na lista: ela não falha hoje, falha no domingo",
      },
      {
        id: "dv-trocar-segredo-no-ar--conferir-quem-ainda-usa",
        text: "Confira pelo outro lado: `pg_stat_activity` mostra quem está ligado agora com o acesso velho, e o registro do banco, com `log_connections` ligado, mostra quem entrou no período. Espere um ciclo inteiro das tarefas com horário antes de dizer que ninguém usa",
      },
      {
        id: "dv-trocar-segredo-no-ar--sessao-aberta-sobrevive",
        text: "Tirar a entrada não derruba quem já entrou: depois de `NOLOGIN` e sem senha, a sessão aberta continuou consultando até `pg_terminate_backend`. Vale para token de sessão e conexão longa em geral. Revogar é impedir a entrada nova e encerrar a atual",
      },
      {
        id: "dv-trocar-segredo-no-ar--calendario-que-e-ensaio",
        text: "Marque a troca no calendário como ensaio: outra pessoa executa, com o papel na mão, e anota onde travou. O ganho maior não é a senha nova; é manter curta a lista de quem usa e conhecido o tempo que leva",
      },
      {
        id: "dv-trocar-segredo-no-ar--vazou-revogue-primeiro",
        text: "Vazou: vale como usada. Se já há a segunda, entregue e revogue em minutos; se não há, revogue e aceite a parada, conforme o que a chave abre. Depois meça pelo registro o que foi feito com ela",
      },
      {
        id: "dv-trocar-segredo-no-ar--o-que-aquela-chave-abria",
        text: "Liste tudo o que aquela chave abria e o que pode ter sido criado com ela: outro usuário, outra chave, um robô com acesso. Revogar só a original deixa a porta que o invasor fez para si. Guarde o tempo entre o aviso e a revogação como medida; é ele que o próximo ensaio tenta baixar",
      },
    ],
    tools: [
      "PostgreSQL com dois acessos e um papel dono",
      "`pg_stat_activity` e `log_connections`",
      "SOPS ou o cofre, para distribuir",
      "Uma ficha por segredo: dono, quem usa, como relê, última troca",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GitHub: o que fazer com um segredo vazado",
        url: "https://docs.github.com/en/code-security/tutorials/remediate-leaked-secrets/remediating-a-leaked-secret",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: guia de gestão de segredos",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: papel como membro de outro papel",
        url: "https://www.postgresql.org/docs/current/role-membership.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenBao: credencial de banco, fixa ou criada na hora",
        url: "https://openbao.org/docs/secrets/databases/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê à IA a ficha do segredo e peça o roteiro da troca com a volta de cada passo. Em seguida mude uma condição (um serviço que só lê na partida, uma tarefa semanal, um parceiro externo) e veja se o roteiro muda de ordem. Se não mudar, ele é genérico. No dia do vazamento, nunca cole a chave na conversa.",
      prompt:
        "Monte o roteiro para trocar um segredo sem parar os serviços. Depois monte o roteiro de emergência para o mesmo segredo.\n\nO segredo (sem o valor): [o que é, o que ele abre]\nQuem usa: [serviço, como lê: relê sozinho, relê com sinal, só na partida]\nTarefas com horário que usam: [nome e frequência]\nDá para ter dois válidos ao mesmo tempo? [sim, não, não sei]\nComo vejo quem usou: [registro, painel, nada]\n\nTroca calma: tabela com passo, comando ou ação, como sei que deu certo, como volto. O passo de revogar só aparece depois de uma prova de que ninguém mais usa; diga qual prova e por quanto tempo observar.\nEmergência: mesma tabela, com relógio. Diga o que para se eu revogar já, o que encerrar além da senha (sessão, token derivado) e o que procurar que possa ter sido criado com ela.\n\nNo fim, escreva cinco perguntas que eu ainda não respondi e que mudariam a ordem. Não suponha que limpar o histórico do Git resolve.",
    },
    challenge:
      "O PostgreSQL de estudo aceita qualquer senha. Antes de tudo, num contêiner só para este tópico, troque `trust` por `scram-sha-256` nas linhas `host` do `pg_hba.conf` (`show hba_file` diz onde ele está), recarregue com `select pg_reload_conf()` e confira, entrando com `-h 127.0.0.1`, que a senha errada é recusada; sem o `-h`, a linha `local` ainda deixa entrar. Ponha dois programas consultando o banco sem parar: um relê o arquivo de credencial a cada conexão, o outro só na partida. Primeiro troque a senha no lugar e conte as falhas de cada um. Depois monte os dois acessos com o papel dono, siga a ordem e conte de novo: a meta é zero. Por último, simule o vazamento com cronômetro: do aviso até o acesso velho não entrar e a sessão aberta dele cair. Entregue as contagens, a ficha do segredo e o tempo da emergência. A senha é inventada e o banco só escuta em `127.0.0.1`.",
    mastery: [
      "Troca um segredo com dois programas no ar e mostra a contagem de falhas.",
      "Prova, pelo lado do banco, que ninguém usa o acesso velho antes de revogar.",
      "Encerra também a sessão aberta e confere o que pode ter sido criado com a chave.",
      "Diz em quantos minutos a equipe revoga cada segredo importante, com a data do último ensaio.",
    ],
    selfCheck: [
      {
        question:
          "Criei a nova, publiquei nos quatro serviços e nada quebrou. Posso revogar a velha?",
        answer:
          "Ainda não. Nada quebrou porque a velha ainda vale, e quem ficou para trás continua funcionando com ela. Olhe do lado de quem recebe: há sessão ou entrada com o acesso antigo? Espere passar pelo menos um ciclo da tarefa menos frequente. Só depois retire a entrada, observe e apague.",
      },
      {
        question: "Por que limpar o histórico do Git fica por último?",
        answer:
          "Porque não devolve o segredo. Alguém já pode ter copiado o repositório, a busca de robôs em repositório público é rápida e as cópias dos colegas continuam com o histórico velho. Enquanto a chave valer, ela abre. Revogada, o que resta no histórico é texto sem uso, e a limpeza vira arrumação que pode esperar.",
      },
      {
        question: "O fornecedor só permite uma chave por conta. Como trocar sem parar?",
        answer:
          "Sem duas válidas, sempre há um intervalo. Encurte-o: deixe tudo pronto, faça o serviço reler a chave sem reiniciar, escolha a hora de menor uso e tenha uma resposta decente para o pedido que cair no meio, como guardar e tentar de novo. Escreva a duração medida e leve a falta de uma segunda chave para a conversa com o fornecedor.",
      },
    ],
  }),
  defineTopic("dv-inventario-do-pacote", {
    summary:
      "Gerar a lista do que foi dentro da imagem, guardá-la presa ao pacote e tratar cada aviso de falha com quatro perguntas, para consertar primeiro o que alguém de fora alcança.",
    why: "Na primeira varredura de uma imagem comum aparecem centenas de avisos. A equipe se assusta, liga o bloqueio, a publicação trava e uma semana depois alguém desliga tudo. O inventário serve para o contrário: saber em segundos em quais dos quatro serviços está a biblioteca que saiu no aviso de hoje e separar o que se resolve agora do que se aceita com data.",
    subtopics: [
      {
        id: "dv-inventario-do-pacote--lista-do-que-foi-dentro",
        text: "`syft scan registry:localhost:5001/balsa/bilhete:1.5.0 -o cyclonedx-json=bilhete.cdx.json` lê a imagem e escreve um inventário no formato CycloneDX: pacote do sistema, biblioteca da linguagem, versão. O nome comum é SBOM, a lista de materiais do programa",
      },
      {
        id: "dv-inventario-do-pacote--presa-ao-resumo",
        text: "Guarde a lista ligada ao resumo (`sha256:...`) da imagem, nunca à etiqueta, que muda de dono. Gere na mesma rodada que construiu. Meses depois, a lista antiga ainda responde a pergunta nova sem precisar da imagem",
      },
      {
        id: "dv-inventario-do-pacote--quatro-perguntas-por-aviso",
        text: "Quatro perguntas para cada aviso: o pacote está mesmo na imagem? o programa usa aquela parte? alguém de fora consegue chegar até ela? existe versão corrigida? Falha grave num utilitário que ninguém chama perde para falha média na porta de entrada",
      },
      {
        id: "dv-inventario-do-pacote--ordem-pela-exposicao",
        text: "Ordene pela exposição e pelo uso real em ataques. O Grype traz a chance estimada de exploração (EPSS) e marca o que está no catálogo da CISA de falhas já exploradas. A nota sozinha mede o estrago possível, não a chance de acontecer com você",
      },
      {
        id: "dv-inventario-do-pacote--excecao-com-motivo-e-data",
        text: "Exceção é uma linha no `.grype.yaml` com a falha, o pacote e `reason` contendo motivo, dono e data de revisão. A ferramenta não vence a exceção por você: faça o `conferir.sh` recusar a data passada. Ignorar uma gravidade inteira não é exceção, é desligar",
      },
      {
        id: "dv-inventario-do-pacote--renovar-a-base",
        text: "Renovar a base conserta dezenas de uma vez. Na medida de dezembro de 2026, uma imagem oficial do Python antiga tinha 561 avisos, 292 com conserto; a etiqueta atual, 228, só 10 com conserto. Bloqueie pelo que tem conserto (`--only-fixed --fail-on high`) e reconstrua com data marcada mesmo sem mudança no código",
      },
      {
        id: "dv-inventario-do-pacote--em-que-servicos-esta",
        text: "Saiu um aviso às nove da manhã: em que serviços está o `jinja2`? Com os inventários numa pasta, um `jq` responde com serviço e versão, sem abrir imagem. Procure no que está no ar, pelo resumo em execução, e não no que está no ramo principal",
      },
      {
        id: "dv-inventario-do-pacote--o-que-o-inventario-nao-ve",
        text: "O inventário enxerga o que deixou registro. Um programa copiado para dentro sem gerenciador de pacotes não apareceu; e, apagados os registros de instalação, a lista caiu de 95 para 5 pacotes com o `jinja2` ainda na imagem. Lista curta demais é sinal para investigar, não para comemorar",
      },
      {
        id: "dv-inventario-do-pacote--a-ferramenta-tambem-e-dependencia",
        text: "A ferramenta de varredura roda com acesso ao pacote e às vezes ao segredo do pipeline. Em março de 2026, o projeto Trivy teve publicações adulteradas (aviso GHSA-69fq-xp46-6x23). Trave a versão pela soma, rode sem credencial de publicação e atualize como qualquer dependência",
      },
    ],
    tools: [
      "Syft, para gerar o inventário",
      "Grype, com `.grype.yaml` versionado",
      "`jq`, para procurar nos inventários guardados",
      "Catálogo de falhas exploradas da CISA",
    ],
    resources: [
      {
        kind: "ferramenta",
        title: "Syft: inventário de imagem e de pasta",
        url: "https://github.com/anchore/syft",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Grype: comparar o inventário com avisos de falha",
        url: "https://github.com/anchore/grype",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "CycloneDX: visão geral do formato",
        url: "https://cyclonedx.org/specification/overview/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CISA: catálogo de falhas exploradas",
        url: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Aviso oficial sobre as publicações adulteradas do Trivy",
        url: "https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA ajuda a traduzir um aviso para o seu caso: que função é afetada, por onde a entrada chega. Ela não sabe o que está na sua imagem nem quais falhas saíram ontem. Leve o trecho do inventário e o texto do aviso oficial, e peça a pergunta que falta responder em vez de um veredito.",
      prompt:
        "Recebi avisos de falha numa imagem e preciso decidir o que fazer hoje, esta semana e depois.\n\nO serviço: [o que faz, quem consegue chamá-lo, se recebe arquivo ou texto de fora]\nComo roda: [usuário, rede, o que ele alcança]\nAvisos, um por linha, com pacote, versão, gravidade, se há versão corrigida e se está no catálogo de exploradas:\n[cole até quinze linhas da saída da ferramenta]\n\nPara cada um, responda em colunas: presente na imagem? | o programa usa? | alcançável de fora? | tem conserto? | decisão | o que falta saber.\nRegras:\n1. Se a informação não estiver acima, escreva “não sei” e diga onde eu descubro. Não deduza uso pelo nome do pacote.\n2. Agrupe os que somem com a mesma renovação de base.\n3. Para o que ficar aceito, escreva a linha de exceção com motivo, dono e data; no máximo noventa dias.\n4. Não cite número de falha que não esteja na minha lista.\n\nFeche com a frase que eu diria a quem perguntar “estamos expostos?”.",
    },
    challenge:
      "Gere o inventário de três imagens dos serviços da balsa e de uma base antiga da mesma família. Compare quantos avisos há e quantos têm conserto. Escolha dez, responda às quatro perguntas e registre uma exceção com motivo e data. Depois finja o aviso das nove da manhã: peça a alguém o nome de uma biblioteca, sorteada do inventário, e cronometre até dizer em quais serviços e versões ela está. Por fim, apague os registros de pacote numa cópia da imagem e mostre o que sumiu da lista. Reserve disco: a base de avisos do Grype ocupou cerca de 4 GB aqui em dezembro de 2026.",
    mastery: [
      "Localiza uma biblioteca em todos os serviços em menos de cinco minutos, com versão.",
      "Ordena dez avisos por exposição e defende a ordem sem citar só a nota.",
      "Escreve exceção com motivo, dono e data, e mostra o que acontece quando ela vence.",
      "Aponta duas coisas que o inventário da própria imagem não mostra.",
    ],
    selfCheck: [
      {
        question: "A varredura apontou 228 avisos e só dez têm conserto. O pipeline deve barrar?",
        answer:
          "Barre pelo que se pode resolver: grave, com versão corrigida, de preferência no que está exposto. Barrar por aviso sem conserto para a entrega sem dar saída, e a equipe aprende a pular o portão. Os outros ficam registrados, com revisão marcada, e uma base menor diminui a lista de vez.",
      },
      {
        question: "Por que não basta varrer o repositório de código?",
        answer:
          "Porque a imagem leva mais do que o código pede: o sistema da base, bibliotecas que vieram com outras, ferramentas de construção esquecidas. O repositório também mostra o desejo, e não o que foi construído na terça. Varra os dois, mas decida sobre o que está no ar pelo inventário da imagem que está no ar.",
      },
      {
        question: "O inventário assinado garante que a imagem é segura?",
        answer:
          "Garante que a lista não mudou desde a assinatura e quem a assinou. Não garante que a lista esteja completa nem que o conteúdo seja bom. Um programa baixado sem gerenciador pode não aparecer, e um pacote legítimo pode ter falha ainda não descoberta. O valor dele é responder depressa quando o aviso chegar.",
      },
    ],
  }),
  defineTopic("dv-origem-provada", {
    summary:
      "Assinar o pacote no pipeline, anexar quem construiu e de que código, e fazer o destino recusar o que não confere: adulterado, sem assinatura ou assinado por quem não devia.",
    why: "O registro de imagens aceita o que lhe mandarem. Se alguém com acesso de escrita empurra outra coisa com a etiqueta `1.5.0`, os servidores baixam sem estranhar. Assinar muda isso só quando alguém confere, e conferir mal dá falsa calma: uma regra que aceita qualquer identidade aprova o pacote do invasor com a mesma mensagem verde.",
    subtopics: [
      {
        id: "dv-origem-provada--tres-perguntas",
        text: "Três perguntas sobre um pacote: quem construiu, de que código (repositório e envio) e em que máquina. A assinatura responde à primeira; o atestado de origem, às outras duas. Nenhum dos dois diz se o código é bom",
      },
      {
        id: "dv-origem-provada--assinatura-sem-chave",
        text: "No pipeline, `cosign sign` funciona sem chave guardada: o pipeline prova a identidade, recebe um certificado de minutos e a assinatura entra num registro público. Quem confere vê qual repositório e qual arquivo de fluxo assinaram. O registro é público: nome de projeto privado aparece ali",
      },
      {
        id: "dv-origem-provada--assinar-o-resumo",
        text: "Assine o resumo, nunca a etiqueta: `cosign sign balsa/bilhete@sha256:...`. Entre construir e assinar, a etiqueta pode ter mudado de dono, e você assinaria o pacote de outra pessoa. O manifesto que vai ao cluster também aponta para o resumo conferido",
      },
      {
        id: "dv-origem-provada--atestado-e-o-que-ele-nao-diz",
        text: "O atestado de origem é uma declaração assinada: este resumo saiu deste fluxo, deste envio, neste horário. O GitHub gera com a ação `actions/attest` e confere com `gh attestation verify`. Ele não diz que a revisão foi feita, que os testes passaram nem que o código não tem armadilha",
      },
      {
        id: "dv-origem-provada--niveis-do-slsa",
        text: "O SLSA mede o caminho de construção: nível 1, a origem existe; nível 2, é assinada por um serviço hospedado; nível 3, a construção é isolada e o próprio fluxo não falsifica a origem. Use como lista do que falta, não como selo. Assinar no notebook não passa do primeiro",
      },
      {
        id: "dv-origem-provada--conferir-identidade-exata",
        text: "Confira com a identidade inteira: `--certificate-identity` com repositório, arquivo e ramo, e `--certificate-oidc-issuer` com o emissor. No ensaio, a mesma imagem passou com `.*` nos dois campos, o que aceita qualquer pessoa do mundo com conta. Expressão larga é o mesmo que não conferir",
      },
      {
        id: "dv-origem-provada--recusar-na-porta",
        text: "Conferir só no pipeline deixa a porta do cluster aberta para quem publica por fora. A recusa mora na entrada: um controlador confere assinatura e identidade antes de criar a cópia (fase 8). Prove com três pacotes: o seu, um adulterado e um construído no notebook",
      },
      {
        id: "dv-origem-provada--velho-assinado-continua-valido",
        text: "O que fica aberto: a versão antiga, com falha conhecida, continua com assinatura válida. No ensaio, apontei a etiqueta `1.6.0` para a imagem assinada da 1.5.0 e a conferência aprovou. Assinatura prova origem, não novidade; a versão permitida vem do repositório do desejo, revisada",
      },
      {
        id: "dv-origem-provada--sem-internet",
        text: "Sem internet, a conferência ainda funciona se a prova vier junto do pacote e as raízes de confiança já estiverem na máquina. Chave própria serve para rede fechada, e vira mais um segredo para guardar e trocar. Atenção: mesmo com ela, o cosign 3 publica no registro aberto por padrão; para estudar em silêncio, crie uma configuração vazia com `cosign signing-config create --out local.json`, assine com `--signing-config local.json` e confira com `--rekor-threshold=0`",
      },
    ],
    tools: [
      "cosign, para assinar e conferir",
      "`gh attestation verify`, para atestado gerado no GitHub",
      "Registro local em `localhost:5001`, para adulterar sem medo",
      "`docker buildx imagetools inspect`, para ler o resumo de uma etiqueta",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "SLSA 1.2: níveis e requisitos",
        url: "https://slsa.dev/spec/v1.2/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Sigstore: visão geral da assinatura",
        url: "https://docs.sigstore.dev/cosign/signing/overview/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Sigstore: conferir assinatura e atestado",
        url: "https://docs.sigstore.dev/cosign/verifying/verify/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub: atestado de origem, e o que ele não garante",
        url: "https://docs.github.com/en/actions/concepts/security/artifact-attestations",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que faça o papel de quem quer pôr um pacote seu no lugar do verdadeiro, conhecendo a sua regra de conferência. Cada caminho que ela propuser vira um teste no registro local. Desconfie de opção de linha de comando que ela citar: o cosign mudou várias entre versões, e `cosign verify --help` decide.",
      prompt:
        "Esta é a minha conferência de origem. Tente passar por ela no papel, para eu repetir num registro local.\n\nOnde construo e assino: [pipeline, repositório, arquivo do fluxo, ramo]\nComando de conferência, inteiro:\n[cole]\nOnde ele roda: [pipeline, entrada do cluster, só à mão]\nQuem escreve no registro de imagens: [liste]\nQuem edita o arquivo do fluxo: [liste]\n\nPara cada tentativa, diga se a conferência atual recusa e por quê:\na) outra imagem com a mesma etiqueta;\nb) imagem antiga assinada, com etiqueta nova;\nc) imagem assinada por outro repositório meu;\nd) imagem assinada a partir de um ramo de teste do mesmo repositório;\ne) assinatura feita por uma conta pessoal;\nf) alguém que muda o próprio fluxo que assina.\n\nDepois reescreva o comando com a menor identidade que ainda funciona e diga o que continua possível mesmo assim. Se não tiver certeza de uma opção do cosign, marque para eu conferir na ajuda do programa.",
    },
    challenge:
      "Num registro local, construa `bilhete` 1.5.0, assine o resumo com um par de chaves de estudo, sem enviar nada ao registro público, e confira. Faça quatro tentativas: empurre outra imagem com a mesma etiqueta; aponte uma etiqueta nova para a antiga assinada; confira com a chave pública errada; copie a imagem para o nome `balsa/fila` sem levar a assinatura. Anote o que cada conferência respondeu e explique a que passou. Depois confira, sem conta nenhuma, a assinatura de um programa aberto que você já usa, com a identidade exata publicada pelo projeto, e repita com a identidade trocada. Entregue os comandos, as saídas e a regra final em uma frase.",
    mastery: [
      "Responde às três perguntas de origem sobre um pacote que não construiu.",
      "Mostra um pacote adulterado sendo recusado, com a mensagem.",
      "Explica por que uma versão antiga assinada passa e onde isso se resolve.",
      "Escreve a conferência com identidade exata e diz o que ela não cobre.",
    ],
    selfCheck: [
      {
        question: "A imagem está assinada. Falta alguma coisa?",
        answer:
          "Falta alguém conferir, no lugar que decide, com a identidade certa. Sem conferência na entrada, a assinatura é enfeite. E, mesmo conferida, ela diz de onde veio, não se presta: código ruim aprovado na revisão sai assinado do mesmo jeito.",
      },
      {
        question: "Por que o pacote antigo, com a falha que já corrigimos, passa na conferência?",
        answer:
          "Porque ele veio mesmo do seu pipeline, e a assinatura não vence quando sai uma versão melhor. A proteção contra voltar no tempo está em outro lugar: o resumo permitido fica no repositório, com revisão, e o inventário avisa que aquela versão tem falha conhecida. Quem confia só na assinatura aceita o próprio passado.",
      },
      {
        question: "Chave própria ou identidade do pipeline?",
        answer:
          "A identidade do pipeline tira um segredo da sua mão e mostra qual fluxo assinou; em troca, depende de um serviço de fora e deixa rastro público. Chave própria funciona em rede fechada, mas precisa ser guardada, copiada, trocada e protegida de quem administra o pipeline. Em projeto aberto, a primeira é o começo natural.",
      },
    ],
  }),
];
