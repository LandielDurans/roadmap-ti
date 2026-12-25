import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FE_FASE_09: Topic[] = [
  defineTopic("fe-conteudo-com-ia", {
    summary:
      "Produzir artigo, carrossel, vídeo, newsletter ou página que valha o tempo de quem lê, usando IA como entrevistadora, pesquisadora assistida e revisora. A pergunta, a posição, a prova e a palavra final continuam suas.",
    why: "Escrever ficou barato, e por isso texto correto e vazio está em toda parte. O que ainda é raro é alguém dizer algo que aprendeu fazendo, com prova e com jeito próprio. Quem pede um post pronto à IA recebe a média do que já existe; quem traz a pergunta de uma pessoa real, um caso vivido e fontes abertas usa a mesma ferramenta para pensar melhor. Este processo serve ao conteúdo do seu portfólio, ao do produto em que você trabalha e ao das redes.",
    subtopics: [
      {
        id: "fe-conteudo-com-ia--pauta-de-pergunta-real",
        text: "Pauta que nasce de pergunta real: suporte, comentários, conversas, busca interna, dúvida que você teve. Escreva quem pergunta, o que tenta fazer e para quê; sem uma pessoa e uma tarefa, ainda é só um tema",
      },
      {
        id: "fe-conteudo-com-ia--ponto-de-vista",
        text: "Ponto de vista em uma frase da qual alguém possa discordar, apoiada em algo que só você tem: teste feito, erro cometido, número medido, bastidor. Se outra pessoa assinaria o texto sem mudar uma palavra, falta você",
      },
      {
        id: "fe-conteudo-com-ia--pesquisa-com-fonte",
        text: "Pesquisa com fonte conferida: uma tabela com afirmação, endereço, trecho exato, data e situação (confirmada, incerta, cortada). Resumo de IA aponta caminhos, não prova nada; você abre a página original e lê o trecho",
      },
      {
        id: "fe-conteudo-com-ia--voz-propria",
        text: "Voz própria em amostras e regras: cinco a oito textos seus, o que se observa neles (tamanho de frase, vocabulário, humor, como você explica), o que você nunca diz e dois pares de antes e depois. Teste em um assunto novo",
      },
      {
        id: "fe-conteudo-com-ia--formato-por-canal",
        text: "Formato por canal: a mesma ideia vira peças diferentes, não a mesma peça cortada. Artigo sustenta o argumento, carrossel leva um passo por tela, vídeo mostra, newsletter conversa. Uma promessa por peça",
      },
      {
        id: "fe-conteudo-com-ia--roteiro-e-abertura",
        text: "Roteiro em blocos: abertura com a situação ou o resultado, o que está em jogo, demonstração, limite e próximo passo. A abertura só promete o que a peça entrega. Leia em voz alta e planeje legenda desde o começo",
      },
      {
        id: "fe-conteudo-com-ia--revisao-em-passadas",
        text: "Revisão em passadas, um objetivo por vez: verdade (cada afirmação na tabela), estrutura (o leitor segue?), voz, corte e leitura final em voz alta. Pedir para melhorar tudo de uma vez alisa o texto e apaga a autoria",
      },
      {
        id: "fe-conteudo-com-ia--cortar-o-generico",
        text: 'Cortar o genérico: abertura que serviria a qualquer assunto, trio de adjetivos, oposição do tipo não é isso, é aquilo, conclusão que repete, promessa vaga. Troque por nome, número, exemplo ou limite; se não houver, apague. Exemplo: "acessibilidade é essencial no mundo digital" vira "larguei o mouse por uma hora e não consegui pagar a minha própria conta"',
      },
      {
        id: "fe-conteudo-com-ia--transparencia",
        text: "Transparência: diga como usou IA quando isso muda a confiança de quem lê, e siga a regra da plataforma e do lugar; na União Europeia, desde agosto de 2026, o AI Act exige rotular deepfakes e texto de interesse público gerado por IA, salvo texto com revisão humana e responsabilidade editorial. Content Credentials registram a origem da mídia, não provam que ela é verdadeira",
      },
      {
        id: "fe-conteudo-com-ia--direitos-e-imagem",
        text: "Direitos: fora de exceções como a citação, usar obra alheia pede autorização, e foto leva o nome do autor (Lei 9.610). Rosto e voz de alguém pedem consentimento. A mesma lei define autor como pessoa física, então a proteção de imagem gerada por IA é incerta",
      },
      {
        id: "fe-conteudo-com-ia--depois-de-publicar",
        text: "Depois de publicar: anote o que as pessoas fizeram, perguntaram ou entenderam errado, e não só quantas viram. Corrija erro de fato na própria peça, com data e o que mudou, e leve a dúvida repetida para a próxima pauta",
      },
    ],
    tools: [
      "Projeto no Claude com amostras de voz, regras e público",
      "Planilha de fontes com trecho e data de consulta",
      "Editor de texto simples para o rascunho, com histórico de versões",
      "Canva ou Figma para as peças visuais, com seu sistema visual",
      "Gravador do celular para ditar ideias e ouvir o roteiro",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google: criar conteúdo útil, confiável e feito para pessoas",
        url: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content?hl=pt-br",
        free: true,
        lang: "pt-BR",
        note: "As perguntas de autoavaliação servem para qualquer canal.",
      },
      {
        kind: "norma",
        title: "Política Nacional de Linguagem Simples, Lei 15.263/2025",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15263.htm",
        free: true,
        lang: "pt-BR",
        note: "Obriga a administração pública; o artigo 5º é uma boa lista de técnicas para todos.",
      },
      {
        kind: "norma",
        title: "Lei de Direitos Autorais, Lei 9.610/1998",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l9610.htm",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Comissão Europeia: transparência de conteúdo gerado por IA",
        url: "https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content",
        free: true,
        lang: "en",
        note: "Regra da União Europeia; confira também a lei do seu país e da plataforma.",
      },
      {
        kind: "documentacao",
        title: "C2PA: como funcionam as Content Credentials",
        url: "https://spec.c2pa.org/specifications/specifications/2.4/explainer/Explainer.html",
        free: true,
        lang: "en",
        note: "Registro de origem de mídia; não atesta que o conteúdo é verdadeiro.",
      },
    ],
    ai: {
      strategy:
        "Fale antes de pedir texto: dite cinco minutos sobre o assunto e deixe a IA entrevistar você. Use-a depois em papéis separados, um por conversa: quem pergunta, quem procura contradição, quem edita. Ela nunca é a fonte de um fato nem a autora da opinião. E não gaste energia tentando enganar detector: o resultado varia muito de uma ferramenta para outra e não prova autoria sozinho, e o que o leitor cobra é utilidade, verdade e honestidade.",
      prompt:
        "Você é minha editora. Seu trabalho é tirar de mim o que só eu sei e depois me ajudar a organizar, sem escrever no meu lugar antes da hora.\n\nQuem vai ler: [pessoa, momento, o que já sabe]. Pergunta real que originou a pauta: [copie a frase de quem perguntou]. Canal e formato: [artigo, carrossel de N telas, vídeo de N segundos, newsletter]. O que quero que a pessoa consiga fazer depois: [ação].\n\nMinhas anotações: [cole o ditado ou os tópicos].\nFontes já abertas por mim: [afirmação | endereço | trecho exato | data].\nAmostras da minha voz: [cole de 2 a 4 trechos]. Nunca uso: [palavras e construções].\n\nEtapa 1. Faça até 6 perguntas, uma por vez, para achar o caso concreto, a prova, a discordância e o limite do que eu sei. Espere cada resposta.\nEtapa 2. Proponha 3 teses de uma frase, realmente diferentes, e diga quem discordaria de cada uma e por quê. Eu escolho.\nEtapa 3. Monte o roteiro em blocos: o que cada bloco faz pelo leitor, qual prova usa e o que fica de fora.\nEtapa 4. Só depois do meu ok, escreva o rascunho com as minhas respostas e a minha voz.\nEtapa 5. Entregue a lista de checagem: cada afirmação factual com a fonte da tabela, ou `sem fonte`.\n\nRegras: não invente experiência, número, citação nem fonte; o que faltar vira pergunta. Prefira cortar a enfeitar. Marque com `genérico` toda frase que caberia em um texto de outro assunto. Não opine sobre alcance ou viralização.",
    },
    challenge:
      "Colete dez perguntas reais do seu público ou da sua área e escolha uma. Escreva a tese, monte a tabela de fontes com o trecho lido por você e produza duas peças para canais diferentes a partir da mesma ideia. Guarde o rascunho, a versão de cada passada de revisão e o que foi cortado. Peça a duas pessoas do público que digam, sem ajuda, o que entenderam e o que fariam agora. Entregue as peças publicadas, a tabela, os cortes e a nota de uso de IA.",
    mastery: [
      "Parte de uma pergunta feita por alguém e mostra de onde ela veio.",
      "Defende uma tese que admite discordância e aponta a própria prova.",
      "Aponta o trecho da fonte original para cada afirmação factual publicada.",
      "Corta frases genéricas e explica o que colocou no lugar ou por que apagou.",
      "Declara o uso de IA e a origem das imagens de forma clara para quem lê.",
    ],
    selfCheck: [
      {
        question: "Pedi à IA um texto na minha voz e saiu uma imitação caricata. O que corrigir?",
        answer:
          "Provavelmente você deu adjetivos (descontraído, direto) ou uma amostra só, e o modelo exagerou o traço mais visível. Dê vários textos de situações diferentes, regras observáveis, como a forma de abrir e o tamanho das frases, e pares de antes e depois em que você corrigiu um texto. Depois teste em um assunto que não está nas amostras. E confira o conteúdo: voz sem experiência própria por baixo sempre soa falsa.",
      },
      {
        question: "A IA trouxe uma estatística ótima com link. Posso usar?",
        answer:
          "Só depois de abrir o link e achar o número no texto. Três coisas costumam dar errado: a página não existe, existe e não diz aquilo, ou diz com uma condição que sumiu no caminho, como país, ano ou tamanho da amostra. Procure o estudo original, não a matéria que o cita. Se não encontrar, corte ou escreva a ideia sem o número.",
      },
      {
        question: "Vale a pena passar o texto por uma ferramenta que o faça parecer humano?",
        answer:
          "Não. Trocar palavras para confundir um classificador não ajuda quem lê e pode mudar o sentido. Também não garante nada: em testes publicados, houve detector que resistiu a esse truque e detector que acusou texto humano, sobretudo de quem não tem o inglês como língua materna. O problema de um texto genérico é não ter nada a dizer, e isso se resolve com caso, prova e corte. Se o contexto pede declarar o uso de IA, esconder troca um defeito de estilo por um problema de confiança.",
      },
    ],
  }),

  defineTopic("fe-critica-de-design", {
    summary:
      "Transformar opinião sobre tela em decisão: descrever o que se vê, ligar ao objetivo, pedir evidência, separar gosto de problema e registrar o que foi decidido. Vale para a sua tela, a do colega e a que a IA acabou de gerar.",
    why: "Sem método, a conversa sobre design vira disputa: ganha quem fala mais alto ou tem o cargo maior, e a tela termina como uma soma de preferências. Quem apresenta se defende, quem comenta distribui soluções e ninguém lembra qual era o problema. Um roteiro simples devolve o assunto à pessoa que vai usar a tela. E com a IA gerando dez versões por hora, saber criticar passou a ser a parte do trabalho que decide a qualidade.",
    subtopics: [
      {
        id: "fe-critica-de-design--descrever-antes-de-julgar",
        text: "Descrever antes de julgar: o que atrai o olho primeiro, em que ordem se lê, quantas ações competem, o que parece clicável. Sem adjetivo. Se quem fez a tela esperava outra ordem, o primeiro achado já apareceu",
      },
      {
        id: "fe-critica-de-design--ligar-ao-objetivo",
        text: "Ligar ao objetivo: quem usa, em que momento, para fazer o quê, com qual restrição. O comentário útil tem três partes: vejo isto, isso dificulta aquilo para tal pessoa, por este motivo",
      },
      {
        id: "fe-critica-de-design--pedir-evidencia",
        text: "Pedir evidência e dizer a força dela: tarefa observada com pessoas, dado de uso, heurística, convenção da plataforma, opinião. As mais fracas entram na conversa com o nome certo. Critério WCAG A ou AA fica fora dessa balança: é requisito, e dado favorável não o dispensa",
      },
      {
        id: "fe-critica-de-design--gosto-ou-problema",
        text: "Separar gosto de problema: se ninguém erraria, demoraria mais, desistiria nem entenderia errado a marca, é preferência. Diga `preferência minha` e deixe com quem é dono da decisão",
      },
      {
        id: "fe-critica-de-design--conduzir-a-sessao",
        text: "Conduzir a sessão: objetivo e fase do trabalho na abertura, pedido específico de quem apresenta, silêncio para olhar, uma rodada por vez, alguém registrando. Em esboço se discute direção; em tela final, acabamento",
      },
      {
        id: "fe-critica-de-design--receber-sem-se-defender",
        text: "Receber sem se defender: repetir com as próprias palavras, perguntar o que a pessoa viu e separar o problema da solução sugerida. Botão maior pode querer dizer que ninguém entendeu qual é o próximo passo",
      },
      {
        id: "fe-critica-de-design--decidir-e-registrar",
        text: "Decidir e registrar: cada ponto termina como aceito, recusado com motivo ou a testar, com responsável e gravidade. O registro evita rediscutir a mesma cor no mês seguinte e vira material de portfólio",
      },
      {
        id: "fe-critica-de-design--ia-como-critica",
        text: "IA como crítica: mostre a captura sem contar a intenção e peça a descrição; depois dê o objetivo e peça o problema mais grave. Ela tende a elogiar e a listar o óbvio, e não substitui ver alguém usando",
      },
    ],
    tools: [
      "Comentários fixados na tela, no Figma ou na prévia publicada",
      "Modelo de registro: ponto, evidência, gravidade, decisão, responsável",
      "Cronômetro para manter a rodada curta",
      "Captura em tamanho real de celular, não só no monitor grande",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Nielsen Norman Group: como conduzir uma crítica de design",
        url: "https://www.nngroup.com/articles/design-critiques/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Nielsen Norman Group: as 10 heurísticas de usabilidade",
        url: "https://www.nngroup.com/articles/ten-usability-heuristics/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT 6.831: notas de aula de projeto de interfaces",
        url: "https://ocw.mit.edu/courses/6-831-user-interface-design-and-implementation-spring-2011/pages/lecture-notes/",
        free: true,
        lang: "en",
        note: "A aula 23 trata de avaliação heurística.",
      },
      {
        kind: "documentacao",
        title: "Figma: comentários em arquivos e protótipos",
        url: "https://help.figma.com/hc/en-us/articles/360041068574-Add-comments-to-files",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva a sua crítica antes de abrir a da IA, senão a dela vira a sua. Depois compare: o que ela viu e você não, o que ela inventou, o que é regra repetida sem ligação com a tarefa. Peça sempre a região da tela e a pessoa prejudicada. Quando ela concordar rápido demais, mande defender a versão que você descartou.",
      prompt:
        "Você participa de uma crítica de design. Vou enviar uma captura de tela em tamanho real de [celular ou computador].\n\nRodada 1, sem contexto: descreva o que a tela parece ser, a ordem em que o olho percorre os elementos, qual parece ser a ação principal e o que parece clicável. Não avalie nada. Pare e espere.\n\nRodada 2, com contexto. Pessoa: [quem]. Momento: [onde está e quanta atenção tem]. Tarefa: [o que veio fazer]. Restrição: [marca, técnica, prazo]. Fase: [esboço, direção definida ou acabamento].\n1. Compare a sua leitura da rodada 1 com a tarefa e mostre onde elas se separam.\n2. Traga no máximo 4 problemas, do mais grave ao menos grave. Para cada um: região da tela, o que acontece com a pessoa, tipo de evidência (critério WCAG com número, heurística com nome, convenção, suposição) e como verificar em 10 minutos.\n3. Liste à parte o que é preferência sua.\n4. Diga o que está funcionando e não deve ser mexido, com o motivo.\n\nRodada 3: defenda a tela atual contra o seu problema mais grave, com o melhor argumento possível. Depois diga se mudou de ideia.\n\nRegras: não redesenhe; não use elogio de abertura; não cite pesquisa ou dado que você não possa apontar; se a imagem não permitir concluir, diga o que falta ver.",
    },
    challenge:
      "Conduza uma crítica de 30 minutos com duas ou três pessoas sobre uma tela sua que ainda pode mudar. Prepare uma página com pessoa, tarefa, restrição, fase e a pergunta que você quer responder. Comece por uma rodada só de descrição, registre cada ponto com a evidência e feche com aceito, recusado ou testar. Aplique as mudanças e verifique uma delas com alguém tentando a tarefa. Entregue o registro, a tela antes e depois e um ponto que você recusou, com o motivo.",
    mastery: [
      "Descreve uma tela por dois minutos sem usar nenhum adjetivo de valor.",
      "Formula um problema com observação, pessoa afetada e motivo.",
      "Nomeia o tipo de evidência por trás de cada comentário, inclusive o próprio gosto.",
      "Registra a decisão com motivo e encontra esse registro semanas depois.",
    ],
    selfCheck: [
      {
        question: 'Alguém diz: "não gostei desse azul". O que você faz com esse comentário?',
        answer:
          "Investiga antes de aceitar ou descartar. Pergunte o que a pessoa esperava ver e o que o azul atrapalha: pode ser falta de contraste, confusão com link, semelhança com um concorrente ou só gosto. Se aparecer um efeito na tarefa ou na marca, vira um ponto com evidência. Se não aparecer, fica registrado como preferência, e a decisão é de quem responde pela identidade visual.",
      },
      {
        question:
          "Por que descrever a tela antes de avaliar, se todo mundo está vendo a mesma coisa?",
        answer:
          "Porque não está. Cada pessoa olha uma região primeiro e supõe uma ação principal diferente. A descrição revela isso em minutos e sem ofender ninguém. Quando duas pessoas descrevem ordens diferentes, a hierarquia tem um problema que nenhuma discussão de gosto teria mostrado. Também dá a quem fez a tela a chance de comparar a intenção com o que chegou.",
      },
      {
        question: "Quem decide quando a crítica termina sem acordo?",
        answer:
          "Quem é responsável pela tela ou pelo resultado, e isso deve estar combinado antes. A crítica informa, não vota. Se o ponto é importante e a evidência é fraca dos dois lados, o melhor encaminhamento é um teste curto, com critério escrito antes. O que não pode acontecer é a decisão ficar no ar e a tela mudar depois sem que ninguém saiba por quê.",
      },
    ],
  }),

  defineTopic("fe-portfolio", {
    summary:
      "Montar um portfólio em que cada caso mostra como você pensa: o problema, a restrição, as opções descartadas, a decisão e o que aconteceu depois. O próprio site também é avaliado, em segundos e no celular.",
    why: "Quem avalia vê muitos portfólios parecidos: os mesmos projetos de curso, as mesmas telas em moldura de celular, a mesma lista de tecnologias. Uma imagem bonita ficou fácil de gerar e já não prova nada. O que distingue uma pessoa é o raciocínio visível: por que esta solução e não a outra, o que deu errado, o que ela faria diferente. Um caso honesto com um problema pequeno vale mais que dez miniaturas sem explicação.",
    subtopics: [
      {
        id: "fe-portfolio--escolher-os-casos",
        text: "Escolher de dois a quatro casos pela vaga que você quer, não pela ordem em que foram feitos. Cada um prova uma coisa diferente: um fluxo difícil, um sistema de componentes, uma interface com IA, uma melhoria medida",
      },
      {
        id: "fe-portfolio--estrutura-do-caso",
        text: "Estrutura do caso: situação e pessoa afetada, seu papel, restrições, opções consideradas, decisão, resultado e o que você mudaria hoje. A decisão ocupa mais espaço que a lista de ferramentas",
      },
      {
        id: "fe-portfolio--mostrar-a-escolha",
        text: "Mostrar a escolha: versão descartada ao lado da final, com uma legenda curta dizendo o motivo. Esboço, crítica recebida e teste que mudou o rumo contam mais que uma galeria da versão pronta",
      },
      {
        id: "fe-portfolio--resultado-honesto",
        text: "Resultado honesto: número com método, período e limite. Sem acesso a dados, use evidência que você consegue produzir: tarefa concluída por mais pessoas, erro eliminado, métrica de desempenho antes e depois",
      },
      {
        id: "fe-portfolio--autoria-e-uso-de-ia",
        text: "Autoria: separe o que você fez, o que a equipe fez e o que a IA gerou, e conte como você dirigiu e verificou. Atribuir a si o trabalho dos outros cai na primeira pergunta de entrevista",
      },
      {
        id: "fe-portfolio--o-site-tambem-e-caso",
        text: "O site também é caso: abre rápido no celular, funciona com teclado, respeita quem reduz movimento, tem título e cartão de compartilhamento próprios e nenhum link quebrado. Animação que atrasa a leitura joga contra",
      },
      {
        id: "fe-portfolio--leitura-em-duas-velocidades",
        text: "Leitura em duas velocidades: na primeira tela, quem você é, que tipo de problema resolve e como falar com você; em cada caso, um resumo de cinco linhas e, abaixo, a história completa para quem quiser",
      },
      {
        id: "fe-portfolio--codigo-demonstracao-e-sigilo",
        text: "Código, demonstração e sigilo: projeto no ar com dados fictícios, repositório com README e decisões, e nada de tela, número ou código de cliente sem autorização. Na dúvida, redesenhe o problema sem os dados",
      },
    ],
    tools: [
      "Next.js ou gerador estático, com hospedagem de site estático",
      "GitHub com README de perfil e repositórios fixados",
      "Modelo de caso em uma página, preenchido antes de desenhar",
      "Gravação curta de tela, com legenda, para mostrar interação",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: encontrar trabalho, com orientações de portfólio",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Soft_skills/Finding_a_job",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub: README do perfil",
        url: "https://docs.github.com/pt/account-and-profile/how-tos/profile-customization/managing-your-profile-readme",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "GitHub Pages: publicar um site a partir do repositório",
        url: "https://docs.github.com/pt/pages",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "GitHub: sobre arquivos README",
        url: "https://docs.github.com/pt/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que entreviste você sobre o projeto até a decisão aparecer; a primeira versão que escrevemos quase sempre conta o que foi feito e esconde o porquê. Depois use-a como avaliadora apressada: um minuto para ler e dizer o que entendeu. Recuse frase que você não conseguiria sustentar em voz alta.",
      prompt:
        "Você avalia portfólios de front-end para uma vaga de [tipo de vaga] e tem pouco tempo. Este é o meu caso:\n\n```text\n[cole o texto do caso, com a descrição de cada imagem]\n```\n\nEtapa 1, leitura de um minuto: diga em três linhas qual era o problema, o que eu decidi e o que mudou. Se não conseguir responder a alguma, escreva `não encontrei`.\n\nEtapa 2, entrevista: faça até 7 perguntas, uma por vez, para achar o que falta. Insista em: opção descartada, restrição real, discordância, erro, como sei que melhorou, qual foi a minha parte, o que a IA fez.\n\nEtapa 3: reorganize o caso com as minhas respostas nesta ordem: resumo de cinco linhas, situação, restrições, opções, decisão, resultado, o que eu mudaria. Indique que imagem prova cada trecho.\n\nEtapa 4: aponte as frases que qualquer pessoa candidata poderia escrever e sugira cortar ou trocar por um fato que eu contei.\n\nRegras: não invente número, cargo, cliente nem resultado; não aumente a minha participação; se eu não tiver medição, proponha uma verificação que eu consiga fazer esta semana. Marque com `sigilo?` qualquer dado que pareça ser de cliente.",
    },
    challenge:
      "Escreva um caso completo antes de abrir qualquer editor visual. Publique o portfólio com pelo menos dois casos e peça a três pessoas, uma delas da área, que olhem por um minuto e contem o que você faz e que decisão tomou. Corrija o que elas não souberam dizer e repita com outras duas. Entregue o endereço, as anotações das duas rodadas, o relatório de desempenho no celular e a verificação do site feita só com teclado.",
    mastery: [
      "Conta cada caso em um minuto e em dez, sem mudar os fatos.",
      "Mostra ao menos uma opção descartada por caso, com o motivo.",
      "Sustenta cada número com método, período e limite.",
      "Publica um portfólio que passa no próprio teste de teclado e desempenho.",
      "Separa com clareza a sua parte, a da equipe e a da IA.",
    ],
    selfCheck: [
      {
        question: "Só tenho projetos de estudo. Dá para montar um caso forte?",
        answer:
          "Dá, se houver uma pessoa e um problema de verdade. Escolha algo pequeno perto de você, como o formulário de um serviço do bairro ou a agenda de um grupo, observe alguém tentando usar, decida, construa e volte para ver se melhorou. Um projeto de curso também rende um caso quando você sai do roteiro: mudou o que, por quê, com que consequência. O que enfraquece é apresentar exercício como se fosse cliente.",
      },
      {
        question: "Devo contar que usei IA para gerar parte do código ou das telas?",
        answer:
          "Sim, e com detalhe útil: o que você pediu, o que recusou, o que corrigiu e como verificou. Quem avalia já supõe algum uso; o que interessa é o seu critério. Esconder cria um risco desnecessário, porque uma pergunta simples sobre uma linha do código mostra se você entende o que publicou.",
      },
      {
        question: "O melhor trabalho que fiz está sob sigilo. E agora?",
        answer:
          "Primeiro, pergunte: às vezes há autorização para uma versão reduzida. Sem ela, conte o tipo de problema, o seu raciocínio e o que aprendeu, sem nome, tela, número nem detalhe que identifique o cliente. Outra saída é resolver um problema parecido em um projeto próprio, com dados inventados. Vazar para impressionar diz ao próximo empregador como você trataria o segredo dele.",
      },
    ],
  }),

  defineTopic("fe-entrevistas", {
    summary:
      "Preparar as etapas mais comuns de uma seleção de front-end: conversa sobre fundamentos, exercício ao vivo, desafio para casa, desenho de sistema de interface e histórias de trabalho com design e produto. Sem decorar resposta.",
    why: "Muita gente boa trava na entrevista porque treinou só o código, e a etapa avalia outra coisa: como você entende um pedido vago, o que pergunta, o que corta e como explica uma escolha. No trabalho é igual. A tela sai de uma negociação entre design, produto, prazo e técnica, e quem sabe expor opções com o custo de cada uma decide mais do que quem só executa. Preparar as duas coisas juntas economiza estudo.",
    subtopics: [
      {
        id: "fe-entrevistas--ler-a-vaga",
        text: "Ler a vaga como um pedido: separar o obrigatório do desejável, achar o problema por trás e ligar cada requisito a uma prova sua. Vaga de sistema de design, de produto e de criação pedem casos diferentes",
      },
      {
        id: "fe-entrevistas--fundamentos-em-voz-alta",
        text: "Fundamentos em voz alta: cascata, laço de eventos, renderização do React, acessibilidade, desempenho. Explique com um exemplo e uma armadilha, em dois minutos, e diga onde termina o que você sabe",
      },
      {
        id: "fe-entrevistas--exercicio-ao-vivo",
        text: "Exercício ao vivo: confirmar o pedido, listar estados, começar por HTML que funciona, narrar o raciocínio, testar vazio, erro e teclado e terminar dizendo o que faltou. Uma parte pequena completa vence uma grande quebrada",
      },
      {
        id: "fe-entrevistas--desafio-para-casa",
        text: "Desafio para casa: respeitar o tempo pedido, cortar escopo por escrito, testar a parte mais arriscada e entregar um README com decisões, limites e o que viria depois. Capricho visual sem estado de erro perde pontos",
      },
      {
        id: "fe-entrevistas--uso-de-ia-no-processo",
        text: "Uso de IA no processo: a regra muda por empresa e por etapa, então pergunte antes. Se for permitido, conte como usou e esteja pronto para explicar e alterar qualquer linha; se não for, respeite",
      },
      {
        id: "fe-entrevistas--desenho-de-sistema-de-front",
        text: "Desenho de sistema de front-end (busca com sugestões, feed, chat com IA em fluxo): requisitos, dados e estados, onde renderizar, cache, falha, acessibilidade, medição. Diga o que você deixaria para a segunda versão",
      },
      {
        id: "fe-entrevistas--historias-de-trabalho",
        text: "Histórias de trabalho: situação, o que cabia a você, o que fez, o que aconteceu e o que mudou em você. Tenha uma de conflito, uma de erro, uma de decisão revertida e uma de prazo que não fechava",
      },
      {
        id: "fe-entrevistas--trabalho-com-design-e-produto",
        text: "Trabalho com design e produto: entrar antes da tela pronta, perguntar pelos estados que faltam, levar alternativas com custo em vez de um não, e resolver divergência com protótipo rápido",
      },
      {
        id: "fe-entrevistas--perguntas-para-a-empresa",
        text: "Perguntas suas para a empresa: como uma ideia vira tela, quem decide quando há discordância, como tratam acessibilidade e erro em produção, como a equipe usa IA e o que se espera dos primeiros meses",
      },
    ],
    tools: [
      "Cronômetro e gravador para ouvir as próprias explicações",
      "Editor simples, sem assistente, para treinar a etapa ao vivo",
      "Quadro branco ou papel para desenho de sistema",
      "Documento com seis histórias curtas e a prova de cada uma",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: encontrar trabalho e preparar entrevistas",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Soft_skills/Finding_a_job",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: papéis e processos em equipes de web",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Soft_skills/Workflows_and_processes",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Anthropic: orientação a candidatos sobre uso de IA",
        url: "https://www.anthropic.com/candidate-ai-guidance",
        free: true,
        lang: "en",
        note: "Exemplo de política por etapa; cada empresa tem a sua.",
      },
      {
        kind: "documentacao",
        title: "React: guia de fundamentos para revisar explicando",
        url: "https://pt-br.react.dev/learn",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use a IA como entrevistadora por voz ou texto, com a descrição real da vaga, e peça devolutiva sobre clareza, não só sobre acerto. Responda primeiro sem ajuda e grave. Não decore a resposta que ela escreve: quem entrevista percebe na segunda pergunta. Na etapa real, vale a regra da empresa.",
      prompt:
        "Você conduz entrevistas de front-end e é justo, curioso e difícil de enrolar. Vaga:\n\n```text\n[cole a descrição da vaga]\n```\n\nMeu nível: [júnior, pleno]. Meus dois casos principais: [resumo de cada um].\n\nConduza uma simulação de 30 minutos, uma pergunta por vez, esperando a minha resposta:\n1. Duas perguntas de fundamento ligadas à vaga, cada uma com uma continuação que explore a parte mais fraca do que eu disse.\n2. Um exercício pequeno de interface com um pedido vago de propósito. Só dê os detalhes que eu perguntar.\n3. Uma pergunta sobre decisão em um dos meus casos.\n4. Uma situação de discordância com design ou produto.\n\nNo fim, avalie cada resposta em quatro linhas: o que ficou claro, o que ficou errado ou incompleto (com a explicação correta e a página oficial para estudar), o que uma pessoa mais experiente teria perguntado ou acrescentado, e uma versão melhor usando só o que eu contei.\n\nRegras: não responda por mim; não elogie por educação; se eu disser algo falso, corrija; se você não tiver certeza de um detalhe técnico, diga para eu conferir na MDN ou no react.dev. Não faça perguntas sobre vida pessoal, idade, saúde ou família.",
    },
    challenge:
      "Escolha uma vaga real e faça uma simulação completa em uma semana: monte a tabela de requisito e prova, grave a explicação de cinco fundamentos em dois minutos cada, construa ao vivo um componente com estados de erro e teclado em 45 minutos e desenhe o sistema de um chat com resposta em fluxo. Peça a uma pessoa da área que assista a uma das etapas. Entregue a tabela, as gravações, o código com README e a lista do que você vai estudar em seguida.",
    mastery: [
      "Explica um fundamento em dois minutos, com exemplo, armadilha e limite do que sabe.",
      "Faz perguntas que mudam a solução antes de escrever a primeira linha.",
      "Entrega um exercício menor e completo, dizendo o que ficou de fora e por quê.",
      "Conta uma história de discordância sem culpar ninguém e com desfecho verificável.",
      "Apresenta alternativas com custo quando o pedido não cabe no prazo.",
    ],
    selfCheck: [
      {
        question:
          "No meio do exercício ao vivo você percebe que o caminho escolhido é ruim. O que fazer?",
        answer:
          "Dizer em voz alta: o que você notou, por que é um problema e as duas saídas, continuar com o limite conhecido ou trocar agora. Considere o tempo que resta e escolha. Perceber e decidir em público é exatamente o que a etapa quer ver. O erro caro é ficar em silêncio, esconder o problema e entregar algo que quebra na primeira pergunta.",
      },
      {
        question: "Design entregou uma tela que não cabe no prazo. Como responder?",
        answer:
          "Com opções, não com um não. Mostre o que torna a tela cara, por exemplo a animação entre estados ou a tabela que se reorganiza no celular, e proponha duas versões: uma que cabe agora e resolve a tarefa principal, outra completa, com a estimativa. Pergunte qual parte carrega a intenção do design, porque muitas vezes o detalhe caro não é o importante. Registre o que ficou para depois.",
      },
      {
        question: "Perguntaram algo que você não sabe. Qual é uma boa resposta?",
        answer:
          "Dizer que não sabe, contar o que sabe de perto e como descobriria: qual documentação abriria, que experimento de cinco minutos faria. Se der, raciocine a partir de um princípio conhecido e avise que é uma suposição. Inventar com segurança é pior que a lacuna, porque coloca em dúvida todas as respostas anteriores.",
      },
    ],
  }),
];
