import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const IA_FASE_10: Topic[] = [
  defineTopic("ia-portfolio-de-ia", {
    summary:
      "Transformar os projetos do roadmap em provas de competência: repositório que roda, resultado medido, limites declarados e uma história curta que um recrutador entende e um engenheiro respeita.",
    why: "Demonstrações de chatbot existem aos milhares e quase todas se parecem. O que quase ninguém mostra é o conjunto de teste, a tabela de erros, o custo por uso e a decisão de não usar uma técnica da moda. É isso que separa quem seguiu um tutorial de quem sabe construir. Três projetos bem explicados, com medida e com falhas honestas, dizem mais que dez repositórios sem instrução de uso.",
    subtopics: [
      {
        id: "ia-portfolio-de-ia--poucos-e-profundos",
        text: "Poucos e profundos: dois ou três projetos que cobrem coisas diferentes (por exemplo, extração validada, RAG avaliado e agente com permissão controlada), com um problema real e um usuário identificável",
      },
      {
        id: "ia-portfolio-de-ia--readme-que-responde",
        text: "README que responde em um minuto: qual problema, para quem, como ficou, como rodar, quanto acerta, quanto custa por uso e o que não faz",
      },
      {
        id: "ia-portfolio-de-ia--mostrar-medida",
        text: "Mostrar medida: tamanho e origem do conjunto de teste, comparação com uma base simples, tabela por tipo de caso e o comando que reproduz o número",
      },
      {
        id: "ia-portfolio-de-ia--mostrar-falhas-e-decisoes",
        text: "Mostrar falhas e decisões: cinco erros reais comentados e dois registros de decisão, incluindo algo que foi testado e descartado",
      },
      {
        id: "ia-portfolio-de-ia--demo-segura",
        text: "Demonstração segura: vídeo curto ou versão pública com limite de uso, sem chave exposta, com dados públicos ou fictícios e aviso de que as respostas podem errar",
      },
      {
        id: "ia-portfolio-de-ia--honestidade-sobre-autoria",
        text: "Honestidade sobre autoria: dizer o que foi feito com ajuda de IA, o que você decidiu e revisou, e ter domínio de cada linha que está no repositório",
      },
    ],
    tools: [
      "GitHub com README, licença e histórico de commits legível",
      "Streamlit ou uma página simples para a demonstração",
      "GitHub Actions rodando testes e a suíte de regressão",
      "Gravador de tela para um vídeo de até dois minutos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GitHub Docs: sobre READMEs",
        url: "https://docs.github.com/pt/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Hugging Face: fichas de modelo",
        url: "https://huggingface.co/docs/hub/model-cards",
        free: true,
        lang: "en",
        note: "Bom modelo para declarar uso pretendido e limitações, mesmo que você não publique modelo.",
      },
      {
        kind: "ferramenta",
        title: "Claude Cookbooks: exemplos oficiais",
        url: "https://github.com/anthropics/claude-cookbooks",
        free: true,
        lang: "en",
        note: "Veja como exemplos curtos são explicados; não copie um deles como projeto seu.",
      },
    ],
    ai: {
      strategy:
        "Use a IA como recrutadora apressada e depois como engenheira cética, em conversas separadas. Ela aponta o que não ficou claro; os números, as falhas e as decisões precisam ser seus. Não deixe que ela escreva uma conquista que você não consegue demonstrar ao vivo.",
      prompt:
        "Avalie este projeto de portfólio em duas passadas. Não reescreva nada ainda.\n\n<readme>\n[cole o README]\n</readme>\n<estrutura>\n[lista de arquivos e resultado da suíte de testes]\n</estrutura>\nVaga ou tipo de trabalho que busco: [descreva]\n\nPassada 1, recrutador com 40 segundos:\n- Em uma frase, o que este projeto faz e para quem? Se não der para saber, diga onde você se perdeu.\n- O que ficou na memória? O que parece igual a todo projeto de chatbot?\n\nPassada 2, engenheiro que vai entrevistar:\n- Que afirmação do README não tem prova no repositório? Cite a frase.\n- O número apresentado tem conjunto de teste, base de comparação e comando para reproduzir?\n- Que 5 perguntas você faria para descobrir se a pessoa entendeu o que construiu?\n- Que risco de segurança ou de dados pessoais você enxerga?\n\nNo fim: 3 mudanças em ordem de efeito, cada uma realizável em até 2 horas.\n\nRegras: seja específico e cite trechos. Não elogie por educação. Não sugira incluir resultado que eu não medi.\n\nPronto quando: cada crítica cita um trecho do README ou um arquivo, e as 3 mudanças cabem em até 2 horas cada.",
    },
    challenge:
      "Escolha dois projetos do roadmap e deixe-os prontos para visita: README de até uma tela e meia, instalação testada em máquina limpa, tabela de resultados reproduzível, cinco falhas comentadas, dois registros de decisão e vídeo curto. Peça a duas pessoas, uma técnica e outra não, que expliquem de volta o que o projeto faz sem a sua ajuda. Entregue os links, o que cada uma entendeu errado e o que você mudou.",
    mastery: [
      "Explica cada projeto em 30 segundos para um leigo e em 5 minutos para um engenheiro.",
      "Reproduz todos os números do README com um comando.",
      "Aponta os limites do próprio projeto antes que alguém pergunte.",
      "Mantém repositórios sem chave, dado pessoal ou material sem licença.",
    ],
    selfCheck: [
      {
        question: 'O README diz "precisão de 95%". O que um avaliador vai perguntar?',
        answer:
          'Precisão de quê, em quantos casos, escolhidos por quem e comparada com o quê. Sem isso, o número não informa. Melhor escrever: "em 60 perguntas que escrevi a partir de 30 normas públicas, 57 respostas citaram o trecho correto; a busca simples por palavra acertou 41; as 3 falhas estão descritas abaixo". A segunda forma é mais modesta, mais verificável e muito mais convincente.',
      },
      {
        question: "Vale publicar um projeto em que a técnica testada não funcionou?",
        answer:
          'Vale, se você souber contar o que aprendeu. "Comparei RAG comum com GraphRAG em 24 perguntas; o grafo ganhou nas 8 globais, perdeu nas locais e custou mais para indexar, então não adotei" mostra método, medição e julgamento, que são raros. O que não vale é publicar algo abandonado no meio, sem conclusão. O resultado negativo precisa do mesmo cuidado com dados e reprodução que um positivo.',
      },
    ],
  }),

  defineTopic("ia-entrevistas-de-ia", {
    summary:
      "Os cargos que trabalham com IA, o que cada um cobra e como se preparar para conversa técnica, desenho de sistema, exercício prático e perguntas de comportamento, sem decorar respostas nem inflar experiência.",
    why: "O mesmo nome de cargo esconde trabalhos muito diferentes: uma vaga de engenharia de IA pode ser integração com API, treino de modelos ou infraestrutura. Quem não lê isso se prepara para a entrevista errada. E como a área muda rápido, as boas entrevistas testam raciocínio: por que essa técnica, como você mediu, o que faria se falhasse. Quem construiu e mediu tem o que contar. Falta treinar a forma de contar.",
    subtopics: [
      {
        id: "ia-entrevistas-de-ia--mapa-de-cargos",
        text: "Mapa de cargos: engenharia de aplicações com IA, engenharia de aprendizado de máquina, ciência de dados, plataforma e LLMOps, automação de processos, produto; ler tarefas e ferramentas da vaga em vez do título",
      },
      {
        id: "ia-entrevistas-de-ia--ler-a-vaga",
        text: "Ler a vaga: separar o obrigatório do desejável, ligar cada exigência a uma prova sua e decidir com franqueza o que falta estudar",
      },
      {
        id: "ia-entrevistas-de-ia--conversa-tecnica",
        text: "Conversa técnica: explicar tokens, contexto, embeddings, RAG, agentes, evals e injeção de prompt com um exemplo próprio, o limite da técnica e quando não usá-la",
      },
      {
        id: "ia-entrevistas-de-ia--desenho-de-sistema",
        text: "Desenho de sistema com IA: perguntar requisitos, propor o simples, falar de dados, avaliação, falha, custo e segurança, e só então de modelos e ferramentas",
      },
      {
        id: "ia-entrevistas-de-ia--exercicio-pratico",
        text: "Exercício prático: combinar o que é permitido usar de IA, entregar pouco e testado, registrar suposições e mostrar como verificou o resultado",
      },
      {
        id: "ia-entrevistas-de-ia--historias-com-metodo",
        text: "Histórias com método: situação, tarefa, ação e resultado, incluindo uma falha e uma discordância; contar o que você fez, não o que a equipe fez",
      },
      {
        id: "ia-entrevistas-de-ia--perguntas-para-a-empresa",
        text: "Perguntas para a empresa: como medem qualidade, quem responde por um erro da IA, que dados podem ser usados e quantos projetos chegaram ao uso real; as respostas revelam a maturidade",
      },
    ],
    tools: [
      "Banco de perguntas deste roadmap",
      "Planilha de vagas com exigência, prova e lacuna",
      "Gravador para treinar respostas de até dois minutos",
      "Quadro ou papel para desenho de sistema",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Anthropic: construindo agentes eficazes",
        url: "https://www.anthropic.com/research/building-effective-agents",
        free: true,
        lang: "en",
        note: "Releia para defender a opção simples numa entrevista de desenho.",
      },
      {
        kind: "curso",
        title: "Academia do Claude",
        url: "https://academy.claude.com/",
        free: true,
        lang: "en",
        note: "Cursos gratuitos para revisar API, MCP e subagentes.",
      },
      {
        kind: "curso",
        title: "Hugging Face: curso de LLMs em português",
        url: "https://huggingface.co/learn/llm-course/pt/chapter1/1",
        free: true,
        lang: "pt-BR",
        note: "Útil para vagas que cobram mais modelos e treino.",
      },
    ],
    ai: {
      strategy:
        "Simule a entrevista com respostas faladas, transcritas do seu jeito, e peça crítica. Não peça a resposta ideal antes de tentar: você decoraria um texto que cai na primeira pergunta de acompanhamento. Durante uma entrevista real, só use IA se isso tiver sido combinado.",
      prompt:
        'Conduza uma entrevista técnica comigo. Você é uma pessoa experiente em engenharia de IA, educada e exigente.\n\nVaga: [cole a descrição]\nMeus projetos: [3 linhas sobre cada um, só com o que eu fiz de verdade]\nNível: [júnior ou pleno]\n\nRegras da simulação:\n1. Faça UMA pergunta por vez e espere a resposta.\n2. Comece por um projeto meu. Aprofunde com "por quê", "como mediu" e "o que faria se" até eu chegar ao limite do que sei.\n3. Depois, um problema curto de desenho de sistema ligado à vaga.\n4. Depois, uma pergunta de comportamento.\n5. Não me dê a resposta certa durante a entrevista. Se eu disser que não sei, observe como eu raciocino em seguida.\n6. Total de 8 a 10 perguntas.\n\nQuando eu escrever `fim`, avalie:\n- por pergunta: o que foi bem, o que ficou vago, o que estava errado (explique o correto e indique o que estudar);\n- frases em que eu pareci exagerar ou atribuir a mim o trabalho de outros;\n- os 3 pontos que mais mudariam a impressão.\n\nSe você não tiver certeza de um fato técnico, diga isso em vez de me corrigir com segurança.\n\nPronto quando: foram feitas de 8 a 10 perguntas, uma por vez, e cada ponto vago ou errado da avaliação cita uma frase minha.',
    },
    challenge:
      "Reúna 10 vagas reais que lhe interessam e monte a planilha com exigência, prova e lacuna. Escolha o cargo mais compatível, escreva 6 histórias com método e grave duas simulações de 40 minutos, com intervalo de uma semana entre elas. Inclua um desenho de sistema em cada. Entregue a planilha, as histórias em tópicos, a autoavaliação das duas gravações com a mesma régua e o plano de estudo das três maiores lacunas.",
    mastery: [
      "Identifica, pela descrição, que tipo de trabalho a vaga realmente oferece.",
      "Explica cada conceito central com exemplo próprio, limite e alternativa.",
      "Conduz um desenho de sistema começando por requisitos e terminando em medição e falhas.",
      'Responde "não sei" mostrando como descobriria.',
      "Faz perguntas que revelam a maturidade da empresa em IA.",
    ],
    selfCheck: [
      {
        question:
          'Pedem: "desenhe um assistente para responder dúvidas de funcionários". Quais são os seus primeiros cinco minutos?',
        answer:
          'Perguntas. Quantos funcionários e quantas dúvidas por dia, quais documentos e quem os mantém, se há informação restrita por área, qual erro é inaceitável, o que acontece hoje e como saberemos que melhorou. Depois eu resumo as suposições e proponho a versão simples: busca com fonte, recusa e encaminhamento para uma pessoa. Só então falo de componentes, avaliação, permissões, custo e falhas. Começar por "uso tal banco vetorial" mostra ferramenta, não raciocínio.',
      },
      {
        question: "Perguntam sobre uma técnica que você nunca usou. O que responder?",
        answer:
          'Diga que não usou, conte o que sabe e raciocine a partir de algo próximo: "nunca coloquei GraphRAG em produção; entendo que ele resume comunidades de um grafo para perguntas amplas. Eu compararia com a minha busca híbrida em perguntas globais e olharia o custo de indexação". Isso mostra honestidade e método. Fingir experiência costuma ser descoberto na segunda pergunta e contamina o que você disse de verdade.',
      },
    ],
  }),

  defineTopic("ia-atualizacao-continua", {
    summary:
      "Um sistema leve para acompanhar a área sem viver correndo atrás de lançamento: poucas fontes primárias, um filtro para novidades, testes pequenos no próprio conjunto e revisão periódica do que você usa.",
    why: "Toda semana aparece um modelo, uma ferramenta ou uma técnica que promete mudar tudo. Acompanhar tudo consome o tempo de aprender qualquer coisa a fundo; ignorar tudo deixa você usando um recurso descontinuado. Os fundamentos mudam devagar: como medir, como recuperar informação, como limitar dano. O resto se resolve com rotina e com um conjunto de testes seu, que responde em uma hora se a novidade serve para o que você faz.",
    subtopics: [
      {
        id: "ia-atualizacao-continua--fundamento-x-novidade",
        text: "Fundamento × novidade: separar o que dura (avaliação, recuperação, segurança, programação) do que vence (nome de modelo, preço, parâmetro, interface) e dividir o tempo de estudo entre os dois",
      },
      {
        id: "ia-atualizacao-continua--fontes-primarias",
        text: "Fontes primárias: notas de versão, documentação, especificação e artigo, antes de vídeo ou postagem; conferir data, quem publicou e o que está à venda",
      },
      {
        id: "ia-atualizacao-continua--filtro-de-novidade",
        text: "Filtro em quatro perguntas: que problema meu isso resolve, existe evidência além do autor, quanto custa testar e o que eu deixaria de usar no lugar",
      },
      {
        id: "ia-atualizacao-continua--ler-um-artigo",
        text: "Ler um artigo com proveito: resumo, tabela principal, limitações e conjunto de dados; desconfiar de comparação com adversário fraco e de resultado em tarefa diferente da sua",
      },
      {
        id: "ia-atualizacao-continua--rotina-e-revisao",
        text: "Rotina e revisão: um horário curto por semana para ler, um teste por mês na própria suíte e uma revisão trimestral do que está descontinuado nos seus projetos",
      },
      {
        id: "ia-atualizacao-continua--ensinar-e-participar",
        text: "Ensinar e participar: explicar por escrito, corrigir documentação, abrir uma issue com caso reproduzível; é a forma mais rápida de descobrir o que você ainda não entendeu",
      },
    ],
    tools: [
      "Leitor de RSS ou e-mail com no máximo cinco fontes",
      "A sua suíte de evals como teste de novidade",
      "Notas em Markdown com data e link da fonte",
      "Avisos de versão dos repositórios que você usa no GitHub",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude Platform: notas de versão",
        url: "https://platform.claude.com/docs/en/release-notes/overview",
        free: true,
        lang: "en",
        note: "Mudanças de API, de modelos e avisos de descontinuação.",
      },
      {
        kind: "documentacao",
        title: "Anthropic: artigos de engenharia",
        url: "https://www.anthropic.com/engineering",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "Especificação do MCP (revisão vigente)",
        url: "https://modelcontextprotocol.io/specification/latest",
        free: true,
        lang: "en",
        note: "Exemplo de padrão que muda com data marcada e registro de mudanças.",
      },
      {
        kind: "ferramenta",
        title: "arXiv: área de computação e linguagem",
        url: "https://arxiv.org/list/cs.CL/recent",
        free: true,
        lang: "en",
        note: "Volume enorme e sem revisão por pares; use com o filtro deste tópico.",
      },
    ],
    ai: {
      strategy:
        'Dê o texto da fonte à IA e peça que ela separe alegação de evidência. Não pergunte "o que há de novo", porque o conhecimento dela tem data e a busca traz muita propaganda. A pergunta que importa, se isso muda algo no seu trabalho, só o seu teste responde.',
      prompt:
        'Ajude a decidir se esta novidade merece meu tempo. Use só o texto abaixo e o que eu informei sobre mim.\n\n<fonte tipo="[artigo, nota de versão, postagem]" autor="[quem]" data="[data]">\n[texto colado]\n</fonte>\n\nO que eu uso hoje: [ferramentas e sistemas]\nO problema que mais me atrapalha: [descreva]\n\nEntregue:\n1. O que é, em 2 frases, sem adjetivos.\n2. Tabela: alegação | evidência apresentada | quem mediu | limitação.\n3. Interesses: o autor vende isso? O comparativo usou um adversário forte e atual?\n4. Relação com o meu problema: `direta`, `indireta` ou `nenhuma`, com o motivo.\n5. O menor teste possível, de até 60 minutos, com os meus casos, e o resultado que me faria adotar ou descartar.\n6. O que eu precisaria desaprender ou migrar se adotasse.\n7. Recomendação: `testar agora`, `anotar e rever em [prazo]` ou `ignorar`.\n\nRegras: não complete com conhecimento próprio sem marcar `[fora da fonte]`. Se o texto não traz evidência, diga isso. `Ignorar` é uma resposta normal.\n\nPronto quando: cada alegação está na tabela com a evidência ou `sem evidência`, e a recomendação é uma das três.',
    },
    challenge:
      "Durante quatro semanas, siga no máximo cinco fontes, passe cada novidade relevante pelo filtro e registre a decisão. Teste uma delas na sua suíte. Depois revise dois projetos antigos e liste o que ficou descontinuado (modelo, parâmetro, biblioteca, versão de protocolo). Entregue o registro das quatro semanas, o resultado do teste, a lista de atualizações com prioridade e um texto curto ensinando algo que você entendeu melhor nesse período.",
    mastery: [
      "Mantém uma lista curta de fontes primárias e sabe por que cada uma está lá.",
      "Descarta uma novidade com justificativa escrita, sem ansiedade.",
      "Testa uma técnica nova na própria suíte em até uma hora.",
      "Encontra e corrige itens descontinuados nos próprios projetos.",
    ],
    selfCheck: [
      {
        question:
          "Saiu um modelo com resultado muito melhor num benchmark famoso. Você troca o do seu sistema?",
        answer:
          "Primeiro testo. Benchmark público mede outra tarefa, pode ter vazado para o treino e diz pouco sobre português, formato de saída e custo no meu caso. Rodo a minha suíte com o mesmo prompt, olho regressões, latência e custo por tarefa e leio o guia de migração, porque parâmetros podem ter mudado. Se ganhar com folga no que importa, libero aos poucos. Se empatar, fico onde estou: trocar também tem custo.",
      },
      {
        question:
          "Um tutorial de seis meses atrás não funciona mais. Como descobrir o que mudou sem perder o dia?",
        answer:
          "Veja a versão que o tutorial usa e a sua. Leia as notas de versão e o guia de migração entre as duas, procurando o nome exato da função ou do parâmetro que falhou. Compare com o exemplo oficial de primeiros passos, que costuma estar atualizado. Se a mudança for grande, como a que tirou as sessões do MCP, prefira recomeçar pela documentação atual a remendar o tutorial. Anote o que aprendeu, com data.",
      },
    ],
  }),
];
