import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const IA_FASE_12: Topic[] = [
  defineTopic("ia-tokenizador-do-zero", {
    summary:
      "Um tokenizador BPE em bytes escrito por você: treinar as fusões, codificar, decodificar, tratar tokens especiais e medir quantos bytes cabem em cada token, em português e em inglês. Testes de ida e volta e a comparação com uma implementação de referência provam que está certo.",
    why: "O tokenizador decide o que o modelo enxerga. Ele define o tamanho do vocabulário, quantos tokens uma frase em português gasta, o que acontece com acento, número e espaço e se um texto do usuário consegue forjar um marcador de controle. Erro no tokenizador contamina todo o treino e não aparece na curva de perda. Escrever um BPE pequeno leva uma tarde, mostra por que o mesmo texto custa mais tokens em um idioma que em outro e prepara o Transformer do próximo tópico.",
    subtopics: [
      {
        id: "ia-tokenizador-do-zero--comecar-pelos-bytes",
        text: "Começar pelos bytes: em UTF-8, `ã` e `é` ocupam 2 bytes cada e `ação` ocupa 6; um BPE em bytes parte de 256 símbolos e nunca encontra caractere desconhecido, ao custo de sequências iniciais mais longas",
      },
      {
        id: "ia-tokenizador-do-zero--rodada-a-mao",
        text: "Uma rodada à mão: em {casa: 5, caso: 2, casas: 3}, o par mais frequente é `a s`, com 13 ocorrências; depois vem `c as`, com 10, e quatro fusões deixam `casa` e `casas` como um token cada e `caso` como `cas` + `o`",
      },
      {
        id: "ia-tokenizador-do-zero--desempate-e-fronteiras",
        text: "Detalhes que mudam o vocabulário: o critério de desempate entre pares com a mesma contagem (o CS336 escolhe o maior em ordem lexicográfica), nunca fundir através da fronteira da pré-tokenização e tratar cada documento separadamente",
      },
      {
        id: "ia-tokenizador-do-zero--pre-tokenizacao-regex",
        text: "Pré-tokenização: uma expressão regular separa palavras, números, pontuação e espaços antes das fusões; sem ela, `dog!` e `dog.` viram tokens sem relação, como exemplifica o CS336, e o vocabulário se enche de variações da mesma palavra",
      },
      {
        id: "ia-tokenizador-do-zero--codificar-e-decodificar",
        text: "Codificar aplica as fusões na ordem em que foram aprendidas; decodificar junta os bytes e só depois converte em texto, porque um token pode terminar no meio de um caractere: o byte `0xC3` sozinho não é UTF-8 válido",
      },
      {
        id: "ia-tokenizador-do-zero--tokens-especiais-e-entrada",
        text: "Tokens especiais como `<|endoftext|>` nunca são divididos nem fundidos; texto do usuário que contém essa sequência não deve virar o token especial sem permissão explícita, senão a entrada forja marcações de controle",
      },
      {
        id: "ia-tokenizador-do-zero--bytes-por-token",
        text: "Medir compressão por idioma: conte os tokens da mesma frase em português e em inglês no `gpt2`, no `cl100k_base` e no `o200k_base`; em português o `gpt2` gasta bem mais que o `o200k_base`, em inglês os três ficam próximos, e menos bytes por token encarece o idioma",
      },
      {
        id: "ia-tokenizador-do-zero--provar-que-esta-certo",
        text: "Provar que está certo: ida e volta (`decode(encode(x)) == x`) com acento, emoji e caracteres raros, o exemplo do minbpe (`aaabdaaabac` com 3 fusões vira `[258, 100, 258, 97, 99]`) e a suíte de testes do trabalho 1 do CS336",
      },
      {
        id: "ia-tokenizador-do-zero--tamanho-do-vocabulario",
        text: "Tamanho do vocabulário: 256 + fusões + especiais; vocabulário maior comprime mais, mas aumenta as matrizes de entrada e de saída, V × d cada; o CS336 usa 10.000 tokens no TinyStories, e o GPT-2 tem 50.257",
      },
    ],
    tools: [
      "Python 3 puro para o BPE",
      "`tiktoken` para comparar contagens",
      "Hugging Face `tokenizers` para treinar uma referência",
      "pytest",
    ],
    resources: [
      {
        kind: "ferramenta",
        title: "minbpe, de Andrej Karpathy",
        url: "https://github.com/karpathy/minbpe",
        free: true,
        lang: "en",
        note: "BPE em bytes enxuto e comentado, com um roteiro de exercícios (`exercise.md`) para construir o seu passo a passo.",
      },
      {
        kind: "documentacao",
        title: "BPE para subpalavras: artigo original (Sennrich, Haddow e Birch)",
        url: "https://arxiv.org/abs/1508.07909",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Hugging Face: tokenização BPE no curso de LLMs",
        url: "https://huggingface.co/learn/llm-course/chapter6/5",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Hugging Face: capítulo de tokenizadores em português",
        url: "https://huggingface.co/learn/llm-course/pt/chapter6/1",
        free: true,
        lang: "pt-BR",
        note: "A introdução está traduzida; as seções seguintes podem estar só em inglês.",
      },
      {
        kind: "ferramenta",
        title: "tiktoken",
        url: "https://github.com/openai/tiktoken",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Implemente as fusões e a codificação sem ajuda. Use a IA para gerar entradas estranhas ou maliciosas (acento composto, emoji, espaços repetidos, o token especial dentro do texto) e para explicar diferenças entre o seu resultado e o da referência. Tokenizador gerado pronto esconde exatamente o que você quer aprender.",
      prompt:
        "Escrevi um tokenizador BPE em bytes e quero quebrá-lo antes de usá-lo para treinar um modelo.\n\nO que ele faz: [pré-tokenização usada, critério de desempate, tokens especiais, tamanho do vocabulário]\nCorpus de treino: [origem, idioma, tamanho em bytes, licença]\nTestes que já passam: [lista]\n\nTarefa:\n1. Gere 15 entradas de teste difíceis e explique o que cada uma pega: acento em NFC e em NFD, emoji com modificador, números longos, espaços e quebras de linha repetidos, o token especial no meio do texto do usuário, texto vazio.\n2. Para cada entrada, diga o comportamento correto e escreva o teste em pytest que o verifica.\n3. Proponha como comparar as minhas fusões com uma referência e o que explica diferenças legítimas, como desempate ou pré-tokenização.\n\n<regras>\n- Não escreva o tokenizador por mim.\n- Toda afirmação sobre `tiktoken` ou `tokenizers` vem com o nome da função ou do parâmetro, para eu conferir na documentação.\n- Se um comportamento depender de escolha de projeto, apresente as opções em vez de declarar uma certa.\n</regras>\n\nPronto quando: os 15 testes existem, cada um com o comportamento esperado, e eu sei explicar qualquer diferença em relação à referência.",
    },
    challenge:
      "Escreva um BPE em bytes com pré-tokenização por expressão regular, desempate determinístico e o token especial `<|endoftext|>`. Treine 1.000 fusões num corpus de licença conhecida, como o arquivo de validação do TinyStories (cerca de 19 MB, licença CDLA-Sharing-1.0, em inglês) ou um recorte em português com origem registrada. Teste ida e volta, o exemplo do minbpe e o token especial no meio do texto. Treine o `tokenizers` da Hugging Face com o mesmo tamanho de vocabulário e compare bytes por token num texto separado, em português e em inglês. Conte cada pré-token repetido uma vez só, com `collections.Counter`, e faça as fusões sobre as formas distintas: aplicar cada fusão ao texto inteiro pode passar de uma hora nesse tamanho. Meça o tempo de treino e ache o trecho mais lento com `cProfile`. Roda em CPU. Entregue o código, os testes, a tabela de bytes por token e o tempo medido.",
    mastery: [
      "Executa à mão uma rodada de BPE e prevê a próxima fusão.",
      "Explica por que decodificar exige juntar os bytes antes de converter para texto.",
      "Trata tokens especiais sem deixar que a entrada do usuário os crie.",
      "Mede bytes por token por idioma e explica o efeito no custo e no contexto.",
    ],
    selfCheck: [
      {
        question:
          "Alguns tokens isolados dão erro de UTF-8 ao decodificar, mas a frase inteira decodifica bem. É defeito do tokenizador?",
        answer:
          "Não necessariamente. Num BPE em bytes, um token pode guardar só parte de um caractere: o `ã` tem 2 bytes, e o primeiro, `0xC3`, sozinho não é UTF-8 válido. O certo é juntar os bytes de todos os tokens e só então converter. Para mostrar texto aos poucos, como no streaming, guarde os bytes incompletos até o caractere fechar, ou substitua só na exibição.",
      },
      {
        question:
          "Por que a mesma frase em português gasta muito mais tokens no `gpt2` que no `o200k_base`? O que isso muda na prática?",
        answer:
          "As fusões são aprendidas no corpus de treino do tokenizador. No `gpt2`, sequências frequentes do português, como `ção` e letras acentuadas de 2 bytes, foram pouco fundidas; vocabulários maiores, treinados com mais idiomas, juntam mais. Na prática, mais tokens por frase significa menos texto no contexto, mais custo por página e mais passos de geração. Treinar o seu tokenizador com uma mistura que inclua português muda essa conta.",
      },
      {
        question:
          "Um usuário escreve `<|endoftext|>` no meio da mensagem. O que o tokenizador deve fazer e por quê?",
        answer:
          "Tratar a sequência como texto comum, quebrada em bytes ou tokens normais, e não como o token especial. Se o texto do usuário puder gerar o id especial, ele consegue encerrar documentos ou forjar marcações de controle que o modelo aprendeu a respeitar. Por isso bibliotecas como o `tiktoken` exigem que tokens especiais sejam permitidos de forma explícita: o padrão dele é recusar com erro, e para tratar a sequência como texto comum passa-se `disallowed_special=()`. Escreva um teste que cubra esse caso.",
      },
    ],
  }),

  defineTopic("ia-transformer-do-zero", {
    summary:
      "Um Transformer só de decodificador escrito em PyTorch, peça por peça: atenção causal com várias cabeças, RoPE, RMSNorm, SwiGLU, blocos pre-norm e geração. Cada peça tem um teste que prova a correção, da conta de atenção com 3 tokens à comparação com a função pronta do PyTorch.",
    why: "Usar um modelo pronto não ensina onde ele pode estar errado. Escrever o seu Transformer obriga a acertar formas, máscara e escala, e cada erro tem um sintoma: máscara invertida deixa o modelo ver o futuro e a perda cai rápido demais, escala esquecida satura o softmax, `view` no lugar errado embaralha as cabeças. Com testes pequenos e uma referência ao lado, você passa a ler o código do nanochat ou de um modelo aberto entendendo cada linha, e chega ao pré-treino com um modelo em que confia.",
    subtopics: [
      {
        id: "ia-transformer-do-zero--atencao-com-tres-tokens",
        text: "Atenção com 3 tokens à mão: com X = [[1, 0], [0, 1], [1, 1]] como consulta, chave e valor, a terceira linha de QKᵀ/√2 é [0,71; 0,71; 1,41], o softmax dá [0,25; 0,25; 0,50] e a saída é [0,75; 0,75]",
      },
      {
        id: "ia-transformer-do-zero--mascara-causal",
        text: "Máscara causal: ponha −∞ acima da diagonal antes do softmax, para que a posição t veja só até t; zerar depois do softmax deixa linhas que não somam 1, como 0,40 e 0,60 nas duas primeiras linhas da conta acima",
      },
      {
        id: "ia-transformer-do-zero--formas-com-varias-cabecas",
        text: "Várias cabeças: projete para (B, T, C), reorganize em (B, H, T, C/H), faça a atenção por cabeça e volte com `transpose` e `reshape`; o artigo original usa 8 cabeças de 64 dimensões com d_model = 512",
      },
      {
        id: "ia-transformer-do-zero--convencoes-do-sdpa",
        text: "`F.scaled_dot_product_attention`: máscara booleana com `True` para quem participa (o contrário do `key_padding_mask` do `nn.MultiheadAttention`), `is_causal=True` para a máscara causal e `dropout_p` aplicado sempre que for maior que zero, até em `eval()`",
      },
      {
        id: "ia-transformer-do-zero--bloco-pre-norm",
        text: "Bloco pre-norm: x + atenção(norma(x)) e depois x + MLP(norma(x)); o artigo original normalizava depois da soma, e o estudo sobre a posição da normalização mostrou que essa variante precisa de aquecimento da taxa para não divergir no começo",
      },
      {
        id: "ia-transformer-do-zero--rmsnorm-e-swiglu",
        text: "RMSNorm e SwiGLU: a RMSNorm divide pela raiz da média dos quadrados sem subtrair a média; a SwiGLU usa três matrizes, (SiLU(xW₁) ⊙ xV)W₂, com largura perto de 8/3 de d_model para igualar os parâmetros de uma MLP de largura 4d",
      },
      {
        id: "ia-transformer-do-zero--implementar-rope",
        text: "Implementar o RoPE: gire cada par de coordenadas das consultas e chaves por posição × θᵢ, com θᵢ = 10000^(−2(i−1)/d) e d igual à dimensão de cada cabeça; o teste é que q na posição 5 com k na 3 dá o mesmo produto que nas posições 105 e 103, sem mudar a norma",
      },
      {
        id: "ia-transformer-do-zero--embedding-e-saida",
        text: "Entrada e saída: embedding (V, d) e camada final de d para V, que podem compartilhar a mesma matriz, como no artigo original, com logits (B, T, V) comparados com a entrada deslocada; o `nn.Embedding` nasce com desvio 1, e compartilhado com a saída faz a perda começar perto de d, não de ln V: inicialize com desvio pequeno, como os 0,02 do GPT-2",
      },
      {
        id: "ia-transformer-do-zero--contar-parametros",
        text: "Contar antes de rodar: por bloco, 4d² na atenção sem viés, 3·d·d_ff na SwiGLU e 2d nos ganhos das duas RMSNorm; com V = 8.000, d = 256, 4 blocos e d_ff = 704, são 803.328 por bloco e 5.261.568 no total, somando o embedding compartilhado (V·d) e a norma final (d)",
      },
      {
        id: "ia-transformer-do-zero--testes-de-correcao",
        text: "Testes que provam: a sua atenção contra `F.scaled_dot_product_attention` (diferença na casa de `1e-6` em `float32`), um token futuro alterado sem mudar os logits anteriores, `gradcheck` em `float64` num bloco pequeno e perda inicial perto de ln V",
      },
      {
        id: "ia-transformer-do-zero--laco-de-geracao",
        text: "Laço de geração: a cada passo, pegue os logits da última posição, divida pela temperatura, corte por top-k ou top-p, sorteie e acrescente; sem cache de chaves e valores, cada token novo recalcula a atenção do contexto inteiro",
      },
    ],
    tools: [
      "PyTorch",
      "pytest",
      "nanochat ou build-nanogpt como código de referência",
      "GPU opcional; os testes rodam em CPU",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Attention Is All You Need: artigo original do Transformer",
        url: "https://arxiv.org/abs/1706.03762",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Dive into Deep Learning em português: modelos só com decodificador (GPT)",
        url: "https://pt.d2l.ai/chapter_transformers/gpt.html",
        free: true,
        lang: "pt-BR",
        note: "Monta um GPT em bytes com inicialização, treino e comparação com entropias simples do corpus.",
      },
      {
        kind: "documentacao",
        title: "PyTorch: `scaled_dot_product_attention`",
        url: "https://docs.pytorch.org/docs/stable/generated/torch.nn.functional.scaled_dot_product_attention.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "build-nanogpt, de Andrej Karpathy",
        url: "https://github.com/karpathy/build-nanogpt",
        free: true,
        lang: "en",
        note: "Reprodução do GPT-2 pequeno a partir de um arquivo vazio, com commits passo a passo e aula em vídeo.",
      },
      {
        kind: "curso",
        title: "Stanford CS336: trabalho 1, modelo de linguagem do zero",
        url: "https://github.com/stanford-cs336/assignment1-basics",
        free: true,
        lang: "en",
        note: "Enunciado e testes abertos: implemente cada peça e rode a suíte contra a sua versão.",
      },
    ],
    ai: {
      strategy:
        "Escreva cada módulo antes de pedir ajuda e use a IA como revisora de formas e de testes: peça que ela anote a forma de cada tensor no seu código e proponha testes de propriedade, como causalidade e invariância do RoPE. Para bugs, mande o teste que falha e a diferença numérica, não o arquivo inteiro.",
      prompt:
        "Estou escrevendo um Transformer só de decodificador em PyTorch e quero revisar formas e testes, não receber o código pronto.\n\nConfiguração: [V, d_model, cabeças, camadas, d_ff, contexto]\nPeças já escritas: [atenção, RoPE, RMSNorm, SwiGLU, bloco, modelo, geração]\nTeste que falha: [nome, diferença máxima, mensagem]\nTrecho relevante:\n[cole só o módulo envolvido]\n\nTarefa:\n1. Anote a forma esperada de cada tensor no trecho, linha a linha, e marque onde a forma real pode divergir.\n2. Diga se máscara, escala e a ordem de `transpose` e `reshape` estão certas, com o sintoma de cada erro possível.\n3. Proponha testes de propriedade que ainda faltam: causalidade, invariância relativa do RoPE, equivalência com `F.scaled_dot_product_attention`, contagem de parâmetros pela fórmula.\n4. Diga a tolerância razoável para cada comparação em `float32` e em `float64` e por quê.\n\n<regras>\n- Não reescreva o módulo inteiro; aponte linhas.\n- Toda convenção do PyTorch citada vem com o nome do parâmetro, como `is_causal` ou `attn_mask`, para eu conferir na documentação.\n- Se não der para saber sem rodar, diga o que imprimir.\n</regras>\n\nPronto quando: cada linha do trecho tem a forma anotada, o teste que falhava tem uma causa provável e há pelo menos 3 testes novos.",
    },
    challenge:
      "Escreva um Transformer só de decodificador sem `nn.MultiheadAttention` nem `nn.Transformer`: atenção causal com várias cabeças, RoPE, RMSNorm, SwiGLU, blocos pre-norm, embedding compartilhado inicializado com desvio 0,02 e geração com temperatura e top-k. Monte a suíte: comparação com `F.scaled_dot_product_attention`, causalidade com um token futuro alterado, invariância relativa do RoPE, contagem de parâmetros pela fórmula, `gradcheck` em `float64` num modelo minúsculo, perda inicial perto de ln V e sobreajuste de um lote de 8 sequências tiradas de posições aleatórias do corpus até a perda ficar abaixo de 0,05; sequências com o mesmo começo, como `Once upon a time` no TinyStories, criam um piso de perda. Um modelo com 2 blocos e d = 128 faz isso em poucos minutos de CPU. Entregue o código, os testes passando e a tabela com cada diferença numérica medida.",
    mastery: [
      "Calcula à mão a atenção de poucos tokens e confere com a implementação.",
      "Explica cada mudança de forma entre a entrada e as cabeças de atenção.",
      "Prova causalidade, invariância do RoPE e equivalência com a referência por testes.",
      "Conta os parâmetros do modelo pela fórmula antes de instanciá-lo.",
      "Implementa o laço de geração e explica o custo de não ter cache de chaves e valores.",
    ],
    selfCheck: [
      {
        question:
          "O seu modelo chega a perda quase zero em poucas centenas de passos num texto grande, mas a geração é lixo. O que testar primeiro?",
        answer:
          "Vazamento do futuro. Altere o token da posição t e confira se os logits das posições anteriores mudam: se mudarem, a máscara está ausente ou invertida. Confira também se o alvo é a entrada deslocada uma posição, e não a própria entrada. Num corpus grande, perda perto de zero tão cedo é impossível para um modelo honesto, então o sinal é de defeito, não de sucesso.",
      },
      {
        question:
          "Você trocou a sua atenção por `F.scaled_dot_product_attention` com uma `attn_mask` booleana e o resultado mudou completamente. Por quê?",
        answer:
          "Na função do PyTorch, `True` na máscara booleana quer dizer que a posição participa. Se você montou a máscara no sentido oposto, como no `key_padding_mask` ou no `masked_fill` com `True` para bloquear, ela fica invertida. Use `is_causal=True` para o caso causal ou inverta a máscara. Confira também `dropout_p=0.0` na avaliação e a escala padrão de 1 dividido pela raiz da última dimensão.",
      },
      {
        question:
          "Por que a SwiGLU usa largura perto de 8/3 de d_model, e não 4 vezes como a MLP original?",
        answer:
          "Porque ela tem três matrizes em vez de duas. A MLP de largura 4d tem 2 × d × 4d = 8d² parâmetros; a SwiGLU com largura 8d/3 tem 3 × d × 8d/3 = 8d², o mesmo total. O artigo que propôs as variantes GLU reduziu a largura em dois terços justamente para comparar com o mesmo número de parâmetros e de operações. Na prática, arredonda-se para um múltiplo de 64.",
      },
    ],
  }),

  defineTopic("ia-dados-de-pre-treinamento", {
    summary:
      "De onde vem o texto de pré-treino e o que se faz com ele: extração da web, filtros de idioma e de qualidade, mascaramento de dado pessoal, deduplicação com MinHash, verificação de contaminação, mistura e registro de origem, com a licença conferida em cada etapa.",
    why: "Arquitetura e otimizador mudam pouco entre modelos abertos; os dados mudam muito. O FineWeb mostrou que trocar só a extração do texto e os filtros muda o desempenho de modelos treinados do mesmo jeito. Dados também carregam risco: licença que não cobre o conteúdo, dado pessoal que o modelo memoriza e questões de teste vazadas no treino, que inflam a avaliação. Quem monta e documenta um pipeline pequeno consegue explicar cada decisão e responder de onde veio cada documento.",
    subtopics: [
      {
        id: "ia-dados-de-pre-treinamento--da-web-ao-texto",
        text: "Da web ao texto: o Common Crawl publica capturas da web em WARC, com a página bruta, e em WET, só com o texto extraído; o FineWeb extraiu de novo a partir do WARC com o trafilatura porque o WET guardava menus e rodapés demais",
      },
      {
        id: "ia-dados-de-pre-treinamento--licenca-em-camadas",
        text: "Licença em camadas: a ODC-By do FineWeb cobre a base de dados, não o conteúdo de cada página, e o uso segue os termos do Common Crawl, que mandam respeitar direitos de terceiros; registre de cada fonte a licença, a data e o que ela permite",
      },
      {
        id: "ia-dados-de-pre-treinamento--filtros-de-idioma-e-regras",
        text: "Filtros de idioma e de regras: o FineWeb guarda páginas com pontuação de idioma do fastText de pelo menos 0,65; regras do tipo Gopher descartam documentos com menos de 50 ou mais de 100.000 palavras ou com palavra média fora de 3 a 10 caracteres",
      },
      {
        id: "ia-dados-de-pre-treinamento--filtro-por-modelo",
        text: "Filtro por modelo: o FineWeb-Edu treinou um classificador com notas de valor educativo dadas pelo Llama-3-70B-Instruct e guarda o que passa do limiar 3; o DCLM também concluiu que filtrar com modelo é decisivo, e o critério das notas vira o critério dos dados",
      },
      {
        id: "ia-dados-de-pre-treinamento--dado-pessoal-e-memorizacao",
        text: "Dado pessoal: mascarar e-mails, telefones e IPs por expressão regular reduz o problema, mas o próprio FineWeb2 avisa que dados pessoais provavelmente continuam lá; modelos memorizam o que se repete, e já se extraíram dados pessoais do GPT-2 por consultas",
      },
      {
        id: "ia-dados-de-pre-treinamento--minhash-em-faixas",
        text: "Deduplicação aproximada com MinHash: s é a semelhança de Jaccard entre os conjuntos de 5-gramas de palavras, como no FineWeb; com 14 faixas de 8 hashes, a chance de virarem candidatos é 1 − (1 − s⁸)¹⁴, cerca de 0,05 para s = 0,5, 0,77 para 0,75 e quase 1 para 0,9; trocar 10% das palavras já derruba s para perto de 0,4",
      },
      {
        id: "ia-dados-de-pre-treinamento--por-que-deduplicar",
        text: "Por que deduplicar: no C4, uma frase de 61 palavras aparecia mais de 60.000 vezes, e tirar duplicatas fez o modelo emitir texto memorizado dez vezes menos; o FineWeb deduplicou cada captura separadamente porque fazer tudo junto não melhorou o resultado",
      },
      {
        id: "ia-dados-de-pre-treinamento--contaminacao-de-avaliacao",
        text: "Contaminação de avaliação: antes de treinar, procure sobreposição de n-gramas entre os dados e os testes que você vai usar, como os 13-gramas do GPT-3, e retire ou relate; o artigo do GPT-3 conta que um erro no filtro deixou sobreposições que não deu para refazer",
      },
      {
        id: "ia-dados-de-pre-treinamento--mistura-e-repeticao",
        text: "Mistura e repetição: a proporção entre web, código, livros e matemática muda o que o modelo aprende, e repetir dados tem retorno decrescente; no estudo sobre dados limitados, até 4 épocas quase não mudam a perda, e depois o valor de cada repetição cai rápido",
      },
      {
        id: "ia-dados-de-pre-treinamento--registro-de-origem",
        text: "Registro de origem: para cada lote, guarde fonte e data, licença, filtros com versão e parâmetros, quantos documentos cada filtro removeu e o hash do resultado; sem isso, não dá para atender um pedido de remoção nem refazer o conjunto",
      },
      {
        id: "ia-dados-de-pre-treinamento--formato-para-treino",
        text: "Formato para treino: tokenize uma vez, grave os ids em `uint16` quando o vocabulário cabe em 65.536 e leia com `np.memmap`, sem carregar tudo na memória; separe a validação depois da deduplicação, para não haver cópias dos dois lados",
      },
    ],
    tools: [
      "datatrove, a biblioteca de processamento de dados da Hugging Face",
      "Hugging Face `datasets` com `streaming=True`",
      "Python com `re` e `hashlib`",
      "pandas ou DuckDB para contar o que cada filtro remove",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "FineWeb: artigo sobre a construção do conjunto",
        url: "https://arxiv.org/abs/2406.17557",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "datatrove",
        url: "https://github.com/huggingface/datatrove",
        free: true,
        lang: "en",
        note: "Pipeline usado no FineWeb, com extração, filtros e deduplicação prontos para ler e adaptar.",
      },
      {
        kind: "curso",
        title: "Stanford CS336: trabalho 4, dados",
        url: "https://github.com/stanford-cs336/assignment4-data",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Deduplicating Training Data Makes Language Models Better",
        url: "https://arxiv.org/abs/2107.06499",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Common Crawl: termos de uso",
        url: "https://commoncrawl.org/terms-of-use",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para escrever e revisar regras de filtro e expressões de mascaramento, sempre medindo contra uma amostra rotulada por você. Não peça que ela decida o que uma licença permite: leia o texto e registre o trecho. E não cole dado pessoal real no chat; use exemplos fictícios.",
      prompt:
        "Estou montando um pipeline pequeno de dados de pré-treino e quero revisar filtros e mascaramento com números.\n\nFonte: [conjunto, recorte, idioma, licença com o link do texto]\nTamanho: [documentos e bytes]\nFiltros atuais: [regra, parâmetro e quantos documentos cada um remove]\nAmostra rotulada: [quantos documentos marquei como manter ou descartar]\nTestes que vou usar depois: [conjuntos de avaliação]\n\nTarefa:\n1. Para cada filtro, diga que tipo de documento bom ele pode descartar em português e como medir isso na minha amostra.\n2. Escreva expressões regulares para e-mail, telefone brasileiro, CPF e IP, cada uma com 5 exemplos fictícios que devem casar e 5 que não devem.\n3. Explique como escolher faixas e hashes do MinHash para o limiar de similaridade que eu quero e calcule a probabilidade de detecção para s = 0,5, 0,7 e 0,9.\n4. Descreva a verificação de contaminação contra os meus testes: tamanho do n-grama, normalização e o que fazer com o que for encontrado.\n\n<regras>\n- Não afirme o que uma licença permite; diga o que eu preciso ler e registrar.\n- Todo número de probabilidade vem com a conta.\n- Use só exemplos fictícios de dado pessoal.\n</regras>\n\nPronto quando: cada filtro tem um teste de falso positivo, as expressões têm exemplos e há um plano de contaminação com ação definida.",
    },
    challenge:
      "Monte um pipeline sobre 20.000 documentos do subconjunto em português do FineWeb2 (`por_Latn`), lidos com `streaming=True`, ou sobre outro recorte com licença registrada. Implemente filtro de tamanho e de palavra média, mascaramento de e-mail, telefone e IP, deduplicação exata por hash e aproximada com um MinHash escrito por você, e verificação de 13-gramas contra um conjunto de teste que pretende usar. Rotule 100 documentos à mão para medir o que cada filtro descarta por engano e confira a probabilidade de detecção do MinHash com pares sintéticos, calculando a Jaccard dos 5-gramas de cada par, e não a fração de palavras iguais. Roda em CPU. Entregue o código, o registro de origem, a tabela de documentos e tokens removidos por etapa e a taxa de falso positivo medida.",
    mastery: [
      "Explica o que a licença de um conjunto cobre e registra a origem de cada fonte.",
      "Escolhe filtros e mede o que eles descartam por engano numa amostra rotulada.",
      "Calcula a probabilidade de detecção do MinHash para a configuração escolhida.",
      "Verifica contaminação contra os testes antes de treinar e decide o que fazer com o achado.",
    ],
    selfCheck: [
      {
        question:
          "O conjunto que você baixou está sob ODC-By. Isso quer dizer que você pode fazer o que quiser com o texto das páginas?",
        answer:
          "Não. A ODC-By trata dos direitos sobre a base de dados como coleção, e o texto da própria licença diz que ela não cobre o conteúdo individual. Cada página continua com os direitos de quem a escreveu, e o uso segue também os termos do Common Crawl, que mandam respeitar direitos de terceiros. Registre as licenças, respeite pedidos de remoção, como o formulário do FineWeb2, e consulte quem cuida da parte jurídica antes de publicar pesos ou dados.",
      },
      {
        question:
          "O seu modelo pequeno acertou bem mais num teste público do que modelos maiores. O que verificar antes de comemorar?",
        answer:
          "Contaminação. Procure sobreposição de n-gramas, como os 13-gramas usados no GPT-3, entre os dados de treino e as questões do teste, com normalização de caixa e espaços. Compare o acerto nas questões limpas com o das contaminadas. Verifique também conjuntos derivados que você usou, porque dados de instrução públicos às vezes contêm questões de testes conhecidos. Relate o que encontrou junto com o resultado.",
      },
    ],
  }),

  defineTopic("ia-pre-treinar-modelo-pequeno", {
    summary:
      "Pré-treinar o seu Transformer num corpus pequeno com o laço completo: lotes, AdamW, aquecimento e cosseno, recorte de gradiente, precisão mista, checkpoints e medidas comparáveis, como bits por byte. Na CPU ou numa GPU modesta, com resultado conferido contra uma referência publicada.",
    why: "É aqui que o que veio antes vira um modelo que gera texto. Um pré-treino pequeno ensina a ler a curva de perda como instrumento: onde ela deveria começar, que degraus precisa vencer e o que um pico ou um platô querem dizer. Também ensina a fazer a conta de orçamento antes de começar, porque um erro descoberto depois de horas custa caro. As mesmas decisões aparecem nos treinos grandes; lá, cada tentativa custa muito mais.",
    subtopics: [
      {
        id: "ia-pre-treinar-modelo-pequeno--entrada-e-alvo",
        text: "Entrada e alvo: entrada = ids[0:T] e alvo = ids[1:T+1]; logits (B, T, V) e alvos (B, T) são achatados para a `cross_entropy`; se o alvo for igual à entrada, o modelo só copia e a perda despenca, um sinal de defeito",
      },
      {
        id: "ia-pre-treinar-modelo-pequeno--lotes-e-validacao-fixa",
        text: "Lotes e validação fixa: janelas aleatórias de T + 1 tokens sobre o arquivo tokenizado, com gerador e semente próprios; a validação usa sempre as mesmas janelas, para que duas medidas sejam comparáveis",
      },
      {
        id: "ia-pre-treinar-modelo-pequeno--adamw-em-grupos",
        text: "AdamW em grupos: decaimento de peso só nas matrizes, não em normas, vieses e ganhos; o GPT-3 usou betas (0,9; 0,95) e recorte da norma global em 1,0, um ponto de partida razoável para um modelo pequeno",
      },
      {
        id: "ia-pre-treinar-modelo-pequeno--aquecimento-e-cosseno",
        text: "Aquecimento e cosseno: a taxa sobe linearmente por T_w passos e desce em meio cosseno até um mínimo; no CS336, α_t = (t/T_w)·α_max no aquecimento e α_min + ½(1 + cos(π(t − T_w)/(T_c − T_w)))(α_max − α_min) depois",
      },
      {
        id: "ia-pre-treinar-modelo-pequeno--recorte-da-norma",
        text: "Recorte da norma: `clip_grad_norm_` trata todos os gradientes como um vetor só, reduz o conjunto se a norma passar do limite e devolve a norma antes do corte; registre esse número a cada passo, junto com a perda, para ver quando a instabilidade começa",
      },
      {
        id: "ia-pre-treinar-modelo-pequeno--precisao-mista",
        text: "Precisão mista: `torch.autocast` com bf16 nas GPUs que o suportam de forma nativa; com fp16, use `GradScaler` e chame `unscale_` antes de recortar; o nanochat usa fp32 por padrão em placas anteriores à geração SM 80, como a T4",
      },
      {
        id: "ia-pre-treinar-modelo-pequeno--bits-por-byte",
        text: "Medidas comparáveis: perda em nats por token depende do tokenizador; bits por byte = soma das perdas ÷ (bytes × ln 2) compara tokenizadores diferentes, e a perplexidade, exp da perda média, só compara modelos com o mesmo tokenizador",
      },
      {
        id: "ia-pre-treinar-modelo-pequeno--degraus-da-curva",
        text: "Degraus da curva: a perda começa perto de ln V (se começar perto de d, confira a inicialização do embedding compartilhado), e as entropias de unigramas e de bigramas dos seus dados mostram o que estatística simples já alcança; o d2l mede 3,17 e 2,45 nats por byte no corpus dele e mostra o GPT ficando bem abaixo",
      },
      {
        id: "ia-pre-treinar-modelo-pequeno--checkpoint-em-um-processo",
        text: "Checkpoint em um processo: salve modelo, otimizador, passo, estado dos geradores aleatórios e configuração; retome e confira que a curva continua do mesmo ponto, sem degrau",
      },
      {
        id: "ia-pre-treinar-modelo-pequeno--orcamento-de-cpu",
        text: "Orçamento de CPU: o caminho de poucos recursos do CS336 treina 40 milhões de tokens do TinyStories e mira perda de validação 2,00; num M4 Max só com CPU, 40.960.000 tokens levaram 1 h 22 min e chegaram a 1,80",
      },
      {
        id: "ia-pre-treinar-modelo-pequeno--receitas-de-referencia",
        text: "Receitas de referência: segundo o README, o nanoGPT em Shakespeare por caracteres chega a perda perto de 1,88 em uns 3 minutos de CPU; o nanochat, que o substitui, ajusta o tamanho por `--depth` e traz um roteiro reduzido para CPU",
      },
    ],
    tools: [
      "PyTorch",
      "NumPy com `np.memmap`",
      "TensorBoard ou CSV com matplotlib",
      "nanochat como referência de leitura",
      "GPU opcional; GPU alugada é paga, então defina um teto",
    ],
    resources: [
      {
        kind: "curso",
        title: "Stanford CS336: Language Modeling from Scratch",
        url: "https://cs336.stanford.edu/",
        free: true,
        lang: "en",
        note: "Enunciados, aulas e testes abertos; o trabalho 1 inclui otimizador, agenda de taxa e o caminho de poucos recursos.",
      },
      {
        kind: "ferramenta",
        title: "nanochat, de Andrej Karpathy",
        url: "https://github.com/karpathy/nanochat",
        free: true,
        lang: "en",
        note: "Pipeline completo de tokenizador, pré-treino, ajuste e uso, com roteiro para CPU.",
      },
      {
        kind: "livro-livre",
        title: "Dive into Deep Learning em português: agendas de taxa de aprendizado",
        url: "https://pt.d2l.ai/chapter_optimization/lr-scheduler.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "PyTorch: precisão mista automática",
        url: "https://docs.pytorch.org/docs/stable/amp.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AdamW: artigo original sobre decaimento de peso desacoplado",
        url: "https://arxiv.org/abs/1711.05101",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Antes de treinar, confira com a IA a conta do orçamento e a configuração; durante, mande a curva com norma do gradiente e taxa, não a impressão. Ela ajuda a formular hipóteses para picos e platôs, mas a resposta vem de um experimento curto que você roda.",
      prompt:
        "Vou pré-treinar um modelo pequeno e quero conferir orçamento e configuração antes de gastar horas de máquina.\n\nModelo: [V, d_model, camadas, cabeças, d_ff, contexto, parâmetros contados]\nDados: [corpus, licença, tokens de treino e de validação, bytes por token]\nTreino: [lote, passos, taxa máxima e mínima, aquecimento, decaimento de peso, recorte, precisão]\nMáquina: [CPU ou GPU, memória, tokens por segundo medidos num teste curto]\nCurva até agora: [perda de treino e de validação, norma do gradiente e taxa a cada N passos]\n\nTarefa:\n1. Calcule tokens totais, FLOPs aproximados por 6·N·D e o tempo previsto com a vazão medida; diga se cabe no meu tempo.\n2. Compare a perda inicial com ln V e diga o que a diferença indica.\n3. Aponte o que na configuração foge do usual para esse tamanho e qual teste curto decidiria.\n4. Se houver pico, platô ou divergência, liste causas prováveis com o teste de cada uma.\n\n<regras>\n- Mostre todas as contas.\n- Não proponha mudar várias coisas de uma vez.\n- Se a informação não bastar, diga o que registrar a mais.\n</regras>\n\nPronto quando: tenho o tempo previsto, a perda inicial explicada e, para cada problema na curva, um teste curto.",
    },
    challenge:
      "Pré-treine o Transformer do tópico anterior com o seu tokenizador no TinyStories ou num corpus em português com licença registrada. Antes de começar, preveja o tempo total a partir de 50 passos medidos. Use AdamW em grupos, aquecimento com cosseno, recorte em 1,0 e validação fixa a cada N passos. Registre perda de treino e de validação, norma do gradiente, taxa e tokens por segundo, e calcule bits por byte. Refaça uma vez sem aquecimento e outra com taxa 10 vezes maior, mesma semente. Na CPU, um modelo de poucos milhões de parâmetros por cerca de uma hora basta; GPU alugada é paga, então defina um teto e desligue no fim. Entregue o registro, as curvas, o checkpoint, cinco amostras com semente fixa e a perda de validação final medida.",
    mastery: [
      "Prevê tempo e tokens do treino antes de começar e compara com o medido.",
      "Configura AdamW em grupos, aquecimento com cosseno e recorte, e explica cada escolha.",
      "Lê a curva de perda com as referências de ln V e de entropias simples do corpus.",
      "Usa bits por byte para comparar modelos com tokenizadores diferentes.",
      "Salva e retoma o treino sem degrau na curva.",
    ],
    selfCheck: [
      {
        question:
          "O modelo A tem perda de validação 1,9 e o B, 2,4, mas usam tokenizadores diferentes: A tem 2 bytes por token e B, 4. Qual é melhor?",
        answer:
          "Perda por token não compara tokenizadores diferentes. Convertendo para bits por byte no mesmo texto de validação: A dá 1,9 ÷ (2 × ln 2) ≈ 1,37 e B dá 2,4 ÷ (4 × ln 2) ≈ 0,87. B prevê melhor cada byte do texto, apesar da perda maior por token, porque cada token dele carrega o dobro de bytes. Para uma conta exata, some as perdas e divida pelo número real de bytes.",
      },
      {
        question:
          "A perda cai bem por mil passos, dá um pico, volta mais alta e não se recupera. O que olhar?",
        answer:
          "A norma do gradiente e a taxa em torno do pico, o lote daquele passo e a precisão numérica. Taxa alta no fim do aquecimento, um lote com lixo repetido ou estouro em fp16 sem `GradScaler` são causas comuns. Retome do checkpoint anterior ao pico com taxa menor, ou pule o lote, e veja se o pico some. Confira também se o recorte está sendo aplicado depois do `unscale_`.",
      },
    ],
  }),

  defineTopic("ia-leis-de-escala", {
    summary:
      "Leis de escala dizem como a perda cai com mais parâmetros, mais dados e mais computação. Você aprende a conta 6·N·D, lê o resultado do Chinchilla com as ressalvas da replicação e ajusta a sua própria curva com modelos pequenos, prevendo o próximo antes de treiná-lo.",
    why: "Treinar é caro, e escolher o tamanho do modelo no chute desperdiça a maior parte do orçamento. As leis de escala transformam a pergunta em conta: com tal computação, quantos parâmetros e quantos tokens. O caso Chinchilla mostra o valor e o limite disso: o artigo corrigiu a recomendação anterior de modelos grandes com poucos dados, e uma replicação depois achou problemas no ajuste paramétrico. Fazer o seu ajuste com modelos de minutos ensina a prever, medir o erro da previsão e desconfiar de extrapolação longa.",
    subtopics: [
      {
        id: "ia-leis-de-escala--conta-6nd",
        text: "Custo de treino: C ≈ 6·N·D FLOPs, cerca de 2·N por token na ida e o dobro disso na volta; um modelo de 1 bilhão de parâmetros com 20,2 bilhões de tokens pede perto de 1,2 × 10²⁰ FLOPs",
      },
      {
        id: "ia-leis-de-escala--parametros-sem-embedding",
        text: "O que conta como N: o artigo de Kaplan usa parâmetros sem embedding, N ≈ 12 · camadas · d_model² com MLP de largura 4d; em modelos pequenos o embedding pesa muito, então diga sempre qual das duas contagens você usou",
      },
      {
        id: "ia-leis-de-escala--resultado-chinchilla",
        text: "Chinchilla: com computação fixa, parâmetros e tokens devem crescer na mesma proporção; a tabela 3 do artigo dá 8,0 bilhões de tokens para 400 milhões de parâmetros e 205,1 bilhões para 10 bilhões, perto de 20 tokens por parâmetro",
      },
      {
        id: "ia-leis-de-escala--forma-parametrica",
        text: "A forma L(N, D) = E + A/N^α + B/D^β separa perda irredutível, termo de tamanho e termo de dados; no ótimo em 10²¹ FLOPs, os coeficientes impressos no artigo (α = 0,34 e β = 0,28) dão perto de 50 tokens por parâmetro, os mesmos sem arredondar (0,3392 e 0,2849, que a Epoch AI tirou do código-fonte do artigo) dão perto de 34, e o ajuste da Epoch AI dá perto de 22: arredondar um expoente muda a recomendação",
      },
      {
        id: "ia-leis-de-escala--replicacao-e-incerteza",
        text: "Replicação e incerteza: a Epoch AI reconstruiu os pontos de um gráfico do Chinchilla, refez o ajuste e calculou que intervalos tão estreitos quanto os publicados exigiriam perto de 600.000 rodadas; previsão sem intervalo honesto engana",
      },
      {
        id: "ia-leis-de-escala--seu-proprio-ajuste",
        text: "Seu ajuste: treine de 4 a 6 modelos pequenos com a mesma receita, com tamanhos crescentes ou com o mesmo número de FLOPs, ajuste uma curva em escala log-log, preveja o próximo tamanho e só então treine para conferir",
      },
      {
        id: "ia-leis-de-escala--otimo-de-uso",
        text: "Ótimo de treino não é ótimo de uso: quem vai servir o modelo muitas vezes prefere um menor treinado por mais tokens; o SmolLM2 de 1,7 bilhão de parâmetros foi treinado com cerca de 11 trilhões de tokens, muito além de 20 por parâmetro",
      },
      {
        id: "ia-leis-de-escala--limites-da-extrapolacao",
        text: "Limites: a lei descreve a perda naquela distribuição de dados, com aquela arquitetura e aquele tokenizador; acerto numa tarefa específica não segue necessariamente a mesma curva, e extrapolar muitas ordens de grandeza com poucos pontos multiplica o erro",
      },
    ],
    tools: [
      "Python com NumPy e SciPy (`curve_fit`)",
      "Planilha para a conta de orçamento",
      "O modelo e o laço de treino dos tópicos anteriores",
      "matplotlib com eixos logarítmicos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Training Compute-Optimal Large Language Models (Chinchilla)",
        url: "https://arxiv.org/abs/2203.15556",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Scaling Laws for Neural Language Models (Kaplan e colegas)",
        url: "https://arxiv.org/abs/2001.08361",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Chinchilla Scaling: A Replication Attempt (Epoch AI)",
        url: "https://arxiv.org/abs/2404.10102",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Dive into Deep Learning em português: leis de escala",
        url: "https://pt.d2l.ai/chapter_transformers/scaling-laws.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "curso",
        title: "Stanford CS336: trabalho 3, leis de escala",
        url: "https://github.com/stanford-cs336/assignment3-scaling",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para conferir contas de orçamento e o código do ajuste, pedindo sempre a conta escrita. Não aceite números de artigos citados de memória: abra a tabela no artigo. Ao extrapolar, peça como estimar o intervalo da previsão, não só o valor.",
      prompt:
        "Quero prever a perda de um modelo maior a partir de rodadas pequenas e preciso de ajuda com a conta e com o ajuste.\n\nRodadas feitas: [para cada uma: parâmetros sem embedding, tokens, FLOPs por 6·N·D, perda de validação em bits por byte, semente]\nPróximo alvo: [parâmetros e tokens que pretendo treinar]\nOrçamento: [horas e vazão medida em tokens por segundo]\n\nTarefa:\n1. Confira a conta de FLOPs de cada rodada e aponte inconsistências.\n2. Escreva o código para ajustar L(N) = E + A/N^α com `scipy.optimize.curve_fit`, com chutes iniciais justificados.\n3. Proponha como estimar um intervalo para a previsão, como refazer o ajuste com outras sementes ou deixar um ponto de fora.\n4. Diga quantas ordens de grandeza estou extrapolando e o que isso significa para a confiança.\n\n<regras>\n- Mostre as contas.\n- Não cite coeficientes de artigos sem dizer de qual tabela ou equação vieram.\n- Se os pontos forem poucos para ajustar três parâmetros, diga e proponha uma forma mais simples.\n</regras>\n\nPronto quando: a conta das rodadas está conferida, o ajuste roda, a previsão tem intervalo e sei quanto estou extrapolando.",
    },
    challenge:
      "Com o laço do tópico anterior, treine 5 modelos de tamanhos crescentes, por exemplo de 20 mil a 500 mil parâmetros sem embedding, com os mesmos dados, a mesma receita e o mesmo número de tokens, escolhido para que o modelo da previsão termine em cerca de 45 minutos com a vazão que você mediu. Registre FLOPs, tempo e perda de validação em bits por byte, e repita o menor e o maior com outra semente para estimar o ruído. Ajuste L(N) = E + A/N^α, preveja a perda de um sexto modelo cerca de 3 vezes maior que o último e só então treine para conferir. Compare também a vazão medida com a esperada: some ao 6·N a camada de saída, 6·d·V FLOPs por token, que pesa muito nos modelos minúsculos, e meça o pico com um produto de matrizes grande no mesmo número de threads (`torch.set_num_threads`). Somadas, as rodadas levam umas duas horas de CPU e podem correr enquanto você lê. Entregue a tabela, o gráfico log-log, a previsão com intervalo, o valor medido e o erro da previsão.",
    mastery: [
      "Calcula FLOPs de treino por 6·N·D e converte em tempo com a vazão medida.",
      "Explica o resultado do Chinchilla e as ressalvas da replicação.",
      "Ajusta uma lei de escala com rodadas pequenas e prevê uma rodada maior com intervalo.",
      "Distingue o ótimo de treino do ótimo de uso e explica por que modelos menores treinam mais.",
    ],
    selfCheck: [
      {
        question:
          "Você tem um orçamento de 10¹⁸ FLOPs. Pela regra de cerca de 20 tokens por parâmetro, que tamanho de modelo e quantos tokens?",
        answer:
          "Com C = 6·N·D e D = 20·N, fica C = 120·N², então N = √(10¹⁸ ÷ 120) ≈ 91 milhões de parâmetros e D ≈ 1,8 bilhão de tokens. A regra vem do Chinchilla, com os dados e a arquitetura dele; com outro corpus e outro tokenizador, faça o seu ajuste. E se o modelo for servido muitas vezes, compensa um modelo menor treinado por mais tokens.",
      },
      {
        question:
          "Um colega prevê a perda de um modelo mil vezes maior a partir de três rodadas pequenas e apresenta o número com três casas decimais. O que questionar?",
        answer:
          "Três pontos para três parâmetros (E, A e α) não deixam folga nenhuma: qualquer ruído vira coeficiente. Ele está extrapolando três ordens de grandeza sem intervalo, e até o ajuste do Chinchilla, com centenas de rodadas, teve problemas apontados na replicação. Peça mais pontos, repetições com outras sementes, um ponto deixado de fora para testar a previsão e um intervalo junto do valor.",
      },
    ],
  }),

  defineTopic("ia-pos-treinamento", {
    summary:
      "Como um modelo base vira assistente: ajuste supervisionado com perda só na resposta, preferência com modelo de recompensa ou DPO e aprendizado por reforço com recompensa verificável, como o GRPO. Com as contas feitas à mão, um experimento pequeno e os modos de falha de cada etapa.",
    why: "O modelo base só continua texto; o comportamento de assistente vem do pós-treinamento. Entender as etapas ajuda a escolher a certa: formato pede SFT, gosto pede preferência, e tarefa com resposta conferível pede recompensa verificável. Cada etapa tem a sua falha típica, de template trocado a modelo que aprende a enganar a função de recompensa. O tópico de fine-tuning ensinou quando ajustar; aqui você vê o que acontece dentro de cada método e mede o efeito.",
    subtopics: [
      {
        id: "ia-pos-treinamento--do-base-ao-assistente",
        text: "Do base ao assistente: o InstructGPT fez SFT com demonstrações, treinou um modelo de recompensa com comparações e otimizou a política com PPO; avaliadores preferiram o de 1,3 bilhão de parâmetros ao GPT-3 de 175 bilhões",
      },
      {
        id: "ia-pos-treinamento--template-de-conversa",
        text: "Template de conversa: transforma mensagens em texto com marcadores de papel; `apply_chat_template(..., add_generation_prompt=True)` acrescenta o início da vez do assistente, e a documentação avisa que tokens de controle errados derrubam muito a qualidade",
      },
      {
        id: "ia-pos-treinamento--sft-perda-na-resposta",
        text: "SFT: a mesma entropia cruzada do pré-treino, contada só nos tokens da resposta; os outros recebem rótulo −100, o `ignore_index` da perda; no TRL, `completion_only_loss` já faz isso por padrão em dados `prompt` e `completion`, e `assistant_only_loss=True` faz em conversas, desde que o template tenha as marcas `{% generation %}`",
      },
      {
        id: "ia-pos-treinamento--modelo-de-recompensa",
        text: "Modelo de recompensa: recebe a resposta preferida y_w e a rejeitada y_l e minimiza −log σ(r(y_w) − r(y_l)); aprende uma diferença de pontuação, não uma nota absoluta, e a política otimizada contra ele pode explorar os erros dele",
      },
      {
        id: "ia-pos-treinamento--dpo-a-mao",
        text: "DPO à mão: a perda é −log σ(β·[(log π(y_w) − log π_ref(y_w)) − (log π(y_l) − log π_ref(y_l))]); no início, com a política igual à referência, vale ln 2 ≈ 0,693, e com β = 0,1 e margem de 3 nats cai para 0,554",
      },
      {
        id: "ia-pos-treinamento--grpo-vantagem-do-grupo",
        text: "GRPO: gere G respostas para a mesma pergunta, pontue cada uma e use (r − média) ÷ desvio do grupo como vantagem, sem modelo crítico; com recompensas [1, 0, 0, 1] e desvio populacional, as vantagens são [1, −1, −1, 1] (o TRL divide pelo desvio amostral e daria cerca de ±0,87), e com [1, 1, 1, 1] são zero e o grupo não ensina nada",
      },
      {
        id: "ia-pos-treinamento--recompensa-verificavel",
        text: "Recompensa verificável: uma função confere a resposta (resultado de conta, teste de código, restrição de formato) no lugar de um modelo que dá nota; o Tulu 3 chama a etapa de RLVR, e o DeepSeek-R1 relata raciocínio surgindo com RL em tarefas verificáveis",
      },
      {
        id: "ia-pos-treinamento--hackear-a-recompensa",
        text: "Hackear a recompensa: o modelo otimiza o que a função mede, não o que você quis; o Tulu 3 relata saídas superotimizadas em rodadas com KL maior, e os sinais são recompensa subindo enquanto uma avaliação separada piora ou a saída fica estranha",
      },
      {
        id: "ia-pos-treinamento--avaliar-sem-se-enganar",
        text: "Avaliar sem se enganar: compare base, SFT e etapa seguinte nos mesmos casos, separados por categoria, leia amostras e cheque contaminação dos dados de instrução; o Tulu 3 achou 70,7% do HumanEval dentro de um conjunto público de instruções de código",
      },
      {
        id: "ia-pos-treinamento--trl-na-pratica",
        text: "TRL na prática: `SFTTrainer`; `DPOTrainer` com colunas `prompt`, `chosen` e `rejected` e β padrão 0,1; `GRPOTrainer` com funções de recompensa que recebem `prompts` e `completions` e devolvem uma lista de números, e `num_generations` padrão 8",
      },
    ],
    tools: [
      "Hugging Face TRL e Transformers",
      "SmolLM2-135M, modelo base com licença Apache 2.0",
      "PEFT com LoRA para caber numa GPU pequena",
      "Um gerador de problemas seu, com resposta conferível por código",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Training language models to follow instructions with human feedback (InstructGPT)",
        url: "https://arxiv.org/abs/2203.02155",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Direct Preference Optimization: artigo original do DPO",
        url: "https://arxiv.org/abs/2305.18290",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DeepSeekMath: artigo que apresenta o GRPO",
        url: "https://arxiv.org/abs/2402.03300",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Hugging Face TRL: `GRPOTrainer`",
        url: "https://huggingface.co/docs/trl/grpo_trainer",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Tulu 3: receita aberta de pós-treinamento",
        url: "https://arxiv.org/abs/2411.15124",
        free: true,
        lang: "en",
        note: "Documenta SFT, DPO e RLVR com dados, avaliação e verificação de contaminação.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para atacar a sua função de recompensa: peça respostas que ganhariam nota alta sem estar certas. Para dados de instrução, ela pode gerar rascunhos, mas a licença dos dados e os termos do modelo gerador são lidos por você, e o conjunto de teste é escrito e guardado à parte.",
      prompt:
        "Vou treinar um modelo pequeno com recompensa verificável e quero que você tente quebrar a minha função de recompensa antes do treino.\n\nTarefa: [tipo de problema e formato de resposta esperado]\nFunção de recompensa:\n[cole o código]\nModelo e etapa anterior: [modelo base, se passou por SFT e com quais dados]\nConjunto de avaliação separado: [quantos casos e como foi feito]\n\nTarefa:\n1. Escreva 10 respostas que recebem recompensa alta sem resolver o problema e explique a brecha de cada uma: formato certo com resultado errado, resposta repetida, texto que confunde o analisador.\n2. Para cada brecha, proponha a correção na função e um teste em pytest que a cobre.\n3. Diga quais métricas acompanhar no treino para perceber hacking cedo, como a fração de grupos com desvio zero, o tamanho das respostas e a nota no conjunto separado.\n4. Calcule a vantagem do GRPO num grupo de 8 respostas com 2 acertos, mostrando a conta.\n\n<regras>\n- Não proponha recompensa dada por modelo onde dá para conferir por código.\n- Toda afirmação sobre parâmetros do TRL vem com o nome exato, para eu conferir na documentação.\n- Use só problemas fictícios.\n</regras>\n\nPronto quando: cada brecha tem correção e teste, sei quais métricas acompanhar e a conta da vantagem está certa.",
    },
    challenge:
      "Com o SmolLM2-135M base (Apache 2.0), crie com um script seu uma tarefa de aritmética com resposta num formato fixo e separe 200 problemas de teste. Antes do TRL, implemente a perda do GRPO numa política de brinquedo com 4 respostas possíveis e confira que a probabilidade da certa sobe. Depois faça SFT com perda só na resposta e GRPO com uma recompensa que confere resultado e formato. Meça o acerto no teste do modelo base com exemplos no prompt, depois do SFT e depois do GRPO, e registre a fração de grupos com desvio zero. Em CPU, use poucos passos e respostas curtas e passe `bf16=False` na configuração do TRL, que liga bf16 por padrão e faz o Transformers recusar a execução sem GPU; use dados no formato `prompt` e `completion`, porque o SmolLM2-135M base não traz template de conversa. GPU alugada é paga, então defina um teto e desligue no fim. Entregue o código, as curvas, a tabela de acerto medido e três tentativas de hacking com o resultado de cada uma.",
    mastery: [
      "Explica o papel de SFT, preferência e recompensa verificável e escolhe a etapa pelo problema.",
      "Calcula à mão a perda do DPO e as vantagens do GRPO para um exemplo pequeno.",
      "Monta SFT com perda só na resposta e o mesmo template no treino e no uso.",
      "Escreve funções de recompensa com testes contra brechas e acompanha sinais de hacking.",
      "Compara base, SFT e RL nos mesmos casos, com contaminação verificada.",
    ],
    selfCheck: [
      {
        question:
          "No GRPO, metade dos passos mostra `frac_reward_zero_std` alto. O que isso quer dizer e o que fazer?",
        answer:
          "Em muitos grupos todas as respostas tiveram a mesma recompensa, todas certas ou todas erradas, e então a vantagem é zero e o grupo não gera gradiente. Os problemas estão fáceis ou difíceis demais para o modelo atual. Filtre o conjunto por dificuldade, aumente o número de respostas por pergunta ou comece com SFT. Confira também se a função de recompensa não está devolvendo uma constante por defeito.",
      },
      {
        question:
          "Depois do DPO, a métrica `rewards/accuracies` subiu, mas as respostas ficaram piores. Como isso é possível?",
        answer:
          "Essa métrica só diz se a recompensa implícita ordena a preferida acima da rejeitada nos pares. A documentação do TRL observa que, na prática, o DPO costuma baixar a probabilidade da rejeitada mais do que subir a da preferida, e as duas podem cair juntas. Acompanhe `logps/chosen`, avalie em casos separados e leia amostras. Se piorou, reduza épocas, ajuste β ou revise os pares.",
      },
    ],
  }),
];
