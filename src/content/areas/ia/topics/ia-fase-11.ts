import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const IA_FASE_11: Topic[] = [
  defineTopic("ia-matematica-para-modelos", {
    summary:
      "A matemática que aparece em todo código de modelo: forma de matrizes, produto escalar, derivada e regra da cadeia, softmax, logaritmo e entropia cruzada. Cada conta é feita à mão com números pequenos e conferida no NumPy ou no PyTorch, para você saber quando um resultado está errado.",
    why: "Sem essa base, código de modelo vira receita: a perda devolve um número, o treino roda e ninguém sabe se 2,3 no começo é normal ou sinal de defeito. Com ela, você lê a forma de cada tensor, prevê o gradiente de uma perda simples e reconhece estouro numérico, broadcasting errado e taxa grande demais antes de gastar horas de máquina. Não é preciso um curso inteiro de cálculo: meia dúzia de ideias, praticadas em contas pequenas, cobre o que aparece nos tópicos seguintes.",
    subtopics: [
      {
        id: "ia-matematica-para-modelos--formas-e-produto",
        text: "Forma antes da conta: um lote de 32 exemplos com 64 atributos é uma matriz 32×64, e multiplicar por uma 64×10 dá 32×10; a dimensão interna precisa coincidir. O `nn.Linear` guarda o peso como (saída, entrada) e calcula xAᵀ + b",
      },
      {
        id: "ia-matematica-para-modelos--produto-escalar-e-escala",
        text: "Produto escalar e escala: soma dos produtos coordenada a coordenada; com componentes de média 0 e variância 1, a variância do resultado é a dimensão d, e é por isso que a atenção divide os escores por √d",
      },
      {
        id: "ia-matematica-para-modelos--broadcasting-silencioso",
        text: "Broadcasting silencioso: NumPy e PyTorch esticam dimensões de tamanho 1 sem avisar; subtrair alvos de forma (8,) de predições de forma (8, 1) gera uma matriz 8×8, e a média dela ainda parece uma perda válida",
      },
      {
        id: "ia-matematica-para-modelos--regra-da-cadeia",
        text: "Derivada e regra da cadeia: em L = (2w − 10)² com w = 3, a derivada é 2·(2w − 10)·2 = −16; a regra da cadeia multiplica as derivadas locais de cada etapa, e o backpropagation é essa multiplicação feita do fim para o começo",
      },
      {
        id: "ia-matematica-para-modelos--passo-de-descida",
        text: "Um passo de descida de gradiente: w ← w − taxa × gradiente; com taxa 0,1, w vai de 3 para 4,6 e a perda cai de 16 para 0,64; com taxa 0,3, w pula para 7,8 e a perda sobe para 31,36, o retrato de uma taxa grande demais",
      },
      {
        id: "ia-matematica-para-modelos--diferenca-central",
        text: "Conferir derivada por diferença central: (f(w + h) − f(w − h)) ÷ 2h, com h perto de `1e-5` e em `float64`; em `float32`, o arredondamento pode fazer um gradiente certo parecer errado, então compare o erro relativo na precisão dupla",
      },
      {
        id: "ia-matematica-para-modelos--softmax-estavel",
        text: "Softmax estável: para logits [2, 1, 0], exponenciar e normalizar dá cerca de [0,665; 0,245; 0,090]; subtrair o maior logit antes da exponencial não muda o resultado e evita estouro, porque exp(100) já vira infinito em `float32`",
      },
      {
        id: "ia-matematica-para-modelos--entropia-cruzada-a-mao",
        text: "Entropia cruzada à mão: é −log da probabilidade dada à classe certa; com a classe 0 correta nos logits acima, a perda é −ln 0,665 ≈ 0,41, e o gradiente em relação aos logits é probabilidade menos one-hot: [−0,335; 0,245; 0,090]",
      },
      {
        id: "ia-matematica-para-modelos--log-e-verossimilhanca",
        text: "Logaritmo e verossimilhança: multiplicar muitas probabilidades pequenas zera em ponto flutuante, por isso se somam logaritmos; minimizar a entropia cruzada média é maximizar a verossimilhança dos dados, e a perplexidade é exp da perda média",
      },
    ],
    tools: [
      "NumPy",
      "PyTorch na versão para CPU",
      "Script Python com `assert` ou Jupyter",
      "Papel e lápis para as contas pequenas",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Dive into Deep Learning em português: álgebra linear",
        url: "https://pt.d2l.ai/chapter_preliminaries/linear-algebra.html",
        free: true,
        lang: "pt-BR",
        note: "Tradução do livro aberto; o mesmo capítulo de preliminares tem cálculo, autograd e probabilidade.",
      },
      {
        kind: "livro-livre",
        title: "Dive into Deep Learning em português: cálculo",
        url: "https://pt.d2l.ai/chapter_preliminaries/calculus.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "livro-livre",
        title: "Mathematics for Machine Learning (Deisenroth, Faisal e Ong)",
        url: "https://mml-book.github.io/",
        free: true,
        lang: "en",
        note: "Livro com PDF aberto; leia álgebra linear, cálculo vetorial e probabilidade.",
      },
      {
        kind: "documentacao",
        title: "PyTorch: regras de broadcasting",
        url: "https://docs.pytorch.org/docs/stable/notes/broadcasting.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "CS231n: backpropagation e regra da cadeia",
        url: "https://cs231n.github.io/optimization-2/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como monitor de exercícios: peça uma conta pequena, resolva no papel, mande a sua resposta e só então peça a correção. Para conferir, peça um código que calcula o mesmo valor de duas formas, fórmula e diferença numérica, e rode você mesmo. Derivada sem verificação não conta.",
      prompt:
        "Quero treinar a matemática que aparece em código de redes neurais, com contas pequenas feitas à mão.\n\nO que já sei: [derivada, matriz, probabilidade: o que lembro de cada]\nTema de hoje: [forma de matrizes | regra da cadeia | softmax e entropia cruzada | broadcasting]\nTempo: [minutos disponíveis]\n\nTarefa:\n1. Proponha 3 exercícios com números pequenos, do mais fácil ao mais difícil, e espere a minha resposta antes de corrigir.\n2. Depois da correção, mostre onde cada conta aparece num trecho curto de PyTorch.\n3. Escreva um script que confira as respostas de duas formas, fórmula analítica e diferença central em `float64`, com `assert` e a tolerância explicada.\n\n<regras>\n- Não mostre a resposta antes de eu tentar.\n- Escreva a forma de cada matriz ou tensor em todas as contas.\n- Se eu errar, aponte o passo errado, não só o resultado.\n- Fórmula que você não conseguir justificar em uma linha fica de fora.\n</regras>\n\nPronto quando: fiz os 3 exercícios, o script roda sem erro e eu sei explicar cada `assert`.",
    },
    challenge:
      "Sem biblioteca de aprendizado de máquina, implemente em NumPy uma regressão logística para 3 classes com 150 pontos sintéticos em 2D: softmax estável, entropia cruzada e gradiente escrito à mão. Antes de treinar, confira que a perda com pesos zerados é ln 3 ≈ 1,0986. Compare o gradiente analítico com a diferença central em `float64` e com o autograd do PyTorch, depois repita a diferença central em `float32` e explique por que o erro relativo muda tanto. Treine 500 passos e entregue o script com `assert`, a tabela de erro relativo nas duas precisões, a curva de perda e a acurácia de treino que você mediu. Roda em segundos num notebook comum.",
    mastery: [
      "Anota a forma de cada tensor e prevê a forma do resultado antes de rodar o código.",
      "Deriva à mão o gradiente da entropia cruzada com softmax e confere por diferença central.",
      "Explica por que se subtrai o maior logit antes da exponencial e por que se somam logaritmos.",
      "Reconhece pela perda inicial e pela reação à taxa de aprendizado que uma conta está errada.",
    ],
    selfCheck: [
      {
        question:
          "A perda roda, devolve um número e o treino até melhora, mas o resultado fica pior que o esperado. As predições têm forma (8, 1) e os alvos, forma (8,). Qual é o problema?",
        answer:
          "Broadcasting. A subtração gera uma matriz 8×8 com todas as combinações entre predições e alvos, e a média dela é um número que parece uma perda. Não há erro nem aviso. A correção é deixar as duas formas iguais, com `squeeze(-1)` ou `reshape`, e acrescentar um `assert pred.shape == alvo.shape` antes de calcular a perda.",
      },
      {
        question: "Por que a atenção divide os escores por √d, e não por d ou por nada?",
        answer:
          "Se cada coordenada de consulta e chave tem média 0 e variância 1, o produto escalar tem variância d, ou seja, desvio √d. Dividir por √d devolve o desvio para perto de 1. Sem isso, os escores crescem com a dimensão, o softmax põe quase toda a probabilidade num só token e os gradientes ficam minúsculos. Dividir por d encolheria demais e deixaria a atenção quase uniforme.",
      },
      {
        question:
          "O gradiente numérico em `float32` discorda do analítico com erro relativo de 0,04. O analítico está errado?",
        answer:
          "Ainda não dá para dizer. Com h = `1e-5` em `float32`, a diferença entre f(w + h) e f(w − h) fica perto do erro de arredondamento, e a estimativa numérica é que fica ruim. Refaça em `float64`, como recomenda a documentação do `gradcheck`. Se o erro continuar alto, procure o defeito; se cair para a casa de `1e-8` ou menos, o gradiente estava certo.",
      },
    ],
  }),

  defineTopic("ia-ml-classico", {
    summary:
      "Antes de redes neurais, as regras que decidem se um resultado vale alguma coisa: separar dados sem vazamento, comparar com um modelo trivial, escolher a métrica pelo custo do erro e ler curvas de aprendizado. Tudo com scikit-learn, e tudo vale igual para LLMs.",
    why: "A maior parte dos resultados bons demais vem da avaliação, não do modelo. Um pré-processamento ajustado com todos os dados, um cliente que aparece no treino e no teste ou um limiar escolhido olhando o teste produzem números altos que somem em produção. O scikit-learn torna essas armadilhas visíveis em poucas linhas e traz as ferramentas certas para evitá-las. Quem aprende aqui reconhece o mesmo erro depois, num ajuste fino, num conjunto de avaliação de LLM ou numa comparação entre modelos.",
    subtopics: [
      {
        id: "ia-ml-classico--formular-a-tarefa",
        text: "Formular a tarefa: o que é uma linha, qual coluna é o alvo e o que se sabe no momento da previsão; vazamento é usar no treino informação que não estaria disponível na hora de prever, como uma coluna preenchida depois do fato",
      },
      {
        id: "ia-ml-classico--linha-de-base-trivial",
        text: "Linha de base primeiro: `DummyClassifier` com `most_frequent` ou `prior` mostra quanto se acerta sem olhar os atributos; se 98 de cada 100 casos são negativos, acurácia de 0,98 não prova nada",
      },
      {
        id: "ia-ml-classico--pipeline-contra-vazamento",
        text: "Vazamento pelo pré-processamento: escalonar, imputar ou selecionar atributos antes de separar contamina o teste; no exemplo do scikit-learn, 10.000 atributos aleatórios com rótulos aleatórios chegam a 0,76 de acurácia assim, e voltam ao acaso dentro de um `Pipeline`",
      },
      {
        id: "ia-ml-classico--separacao-por-grupo-e-tempo",
        text: "Separação que imita o uso: `GroupKFold` mantém o mesmo paciente, cliente ou documento de um lado só, `StratifiedKFold` preserva a proporção das classes e `TimeSeriesSplit` treina com o passado e testa com o futuro",
      },
      {
        id: "ia-ml-classico--validacao-aninhada",
        text: "Escolher hiperparâmetros e relatar no mesmo dado infla o resultado: use validação para escolher e um teste intocado para relatar, ou validação cruzada aninhada, em que a busca acontece no laço interno e a estimativa no externo",
      },
      {
        id: "ia-ml-classico--metrica-pelo-custo",
        text: "Métrica pelo custo do erro: com 15 acertos, 15 alarmes falsos e 5 casos perdidos em 1.000, a precisão é 0,5, a revocação é 0,75 e a acurácia é 0,98, igual à de quem diz não para tudo; escolha pela consequência de cada erro",
      },
      {
        id: "ia-ml-classico--limiar-e-calibracao",
        text: "Limiar e calibração: 0,5 raramente é o limiar certo, e `TunedThresholdClassifierCV` escolhe outro pela métrica que importa; a curva de calibração mostra se uma probabilidade de 0,8 acerta de fato cerca de oito vezes em dez",
      },
      {
        id: "ia-ml-classico--curvas-de-aprendizado",
        text: "Curvas de aprendizado: `learning_curve` mostra treino e validação conforme os dados crescem; as duas baixas indicam modelo fraco demais, treino alto com validação baixa indica sobreajuste, e a inclinação diz se mais dados ainda ajudam",
      },
      {
        id: "ia-ml-classico--incerteza-do-resultado",
        text: "Incerteza do número: acurácia de 0,9 medida em 40 casos tem erro padrão perto de 0,047, e em 1.000 casos perto de 0,009 (raiz de p(1 − p)/n); diferença menor que isso entre dois modelos pode ser sorte da amostra",
      },
    ],
    tools: ["scikit-learn", "pandas", "matplotlib", "Jupyter ou scripts Python versionados"],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: armadilhas comuns e vazamento de dados",
        url: "https://scikit-learn.org/stable/common_pitfalls.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: validação cruzada",
        url: "https://scikit-learn.org/stable/modules/cross_validation.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Google: curso intensivo de machine learning",
        url: "https://developers.google.com/machine-learning/crash-course?hl=pt-br",
        free: true,
        lang: "pt-BR",
        note: "A versão em português é tradução automática, e o próprio Google avisa que pode ter erros.",
      },
      {
        kind: "curso",
        title: "Inria: curso aberto de machine learning com scikit-learn",
        url: "https://inria.github.io/scikit-learn-mooc/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Dive into Deep Learning em português: generalização",
        url: "https://pt.d2l.ai/chapter_linear-regression/generalization.html",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que faça o papel de revisor desconfiado do seu experimento: onde pode haver vazamento, qual linha de base falta e se a diferença entre modelos cabe no ruído. Ela sugere hipóteses; quem confirma é o código que você roda, e o conjunto de teste continua fechado até o fim.",
      prompt:
        "Revise o meu experimento de machine learning procurando motivos para o resultado estar inflado.\n\nProblema: [o que prevejo, quando a previsão é usada e por quem]\nDados: [linhas, colunas, período, de onde vieram, se há várias linhas da mesma pessoa ou documento]\nComo separei: [aleatório, por grupo, por tempo; proporção de cada parte]\nPré-processamento: [o que foi ajustado e em quais dados]\nResultado: [métrica no teste, linha de base, número de casos de teste]\n\nTarefa:\n1. Liste os pontos de possível vazamento, do mais para o menos provável, cada um com um teste em código que o confirme ou descarte.\n2. Diga qual linha de base trivial falta e o que ela mostraria.\n3. Calcule o erro padrão aproximado da métrica com o número de casos que informei e diga se a diferença entre os modelos passa dele.\n4. Proponha a separação que imita o uso real.\n\n<regras>\n- Não invente resultado: tudo que depende de rodar código vira um teste para eu rodar.\n- Cite a classe do scikit-learn que resolve cada ponto, como `Pipeline` ou `GroupKFold`.\n- Se faltar informação para julgar, pergunte antes.\n</regras>\n\nPronto quando: cada suspeita tem um teste, a linha de base está definida e sei se a diferença é maior que o ruído.",
    },
    challenge:
      "Em um caderno, reproduza primeiro o exemplo de vazamento da documentação: 200 amostras, 10.000 atributos aleatórios, rótulos aleatórios, seleção de atributos antes e depois de separar, e anote as duas acurácias. Depois, com `load_breast_cancer` do próprio scikit-learn, compare `DummyClassifier`, regressão logística e `HistGradientBoostingClassifier`, todos dentro de `Pipeline` e com `StratifiedKFold` de 5 partes. Escolha um limiar pela métrica que você justificar, desenhe a curva de aprendizado do melhor modelo e só no fim avalie uma vez no teste separado. Entregue a tabela com média e desvio entre partes, o erro padrão do teste e um parágrafo dizendo se a diferença entre os dois melhores modelos é real.",
    mastery: [
      "Monta pré-processamento e modelo num `Pipeline` e explica por que isso evita vazamento.",
      "Escolhe a forma de separar pelos grupos e pelo tempo do uso real, não por hábito.",
      "Sempre compara com uma linha de base trivial antes de comemorar um número.",
      "Escolhe métrica e limiar pelo custo de cada erro e justifica a escolha.",
      "Calcula a incerteza do resultado antes de dizer que um modelo é melhor que outro.",
    ],
    selfCheck: [
      {
        question:
          "Um modelo de risco de inadimplência teve 0,97 de acurácia no teste e 0,71 no primeiro mês de uso. O que você verifica primeiro?",
        answer:
          "Vazamento e separação. Confiro se alguma coluna só existe depois do fato, como dias em atraso, se o mesmo cliente aparece no treino e no teste e se o pré-processamento foi ajustado com todos os dados. Depois vejo se a separação foi aleatória quando o uso é no futuro: aí o certo é testar com um período posterior ao do treino. Por fim, comparo a proporção de inadimplentes do teste com a do mês real.",
      },
      {
        question:
          "O modelo B acertou 0,92 e o modelo A, 0,90, nos mesmos 50 casos de teste. Dá para dizer que B é melhor?",
        answer:
          "Não com essa amostra. Com p perto de 0,9 e n = 50, o erro padrão de cada medida fica perto de 0,04, maior que a diferença de 0,02, que corresponde a um caso. Para decidir, aumente o teste, use validação cruzada com várias partes e compare caso a caso onde os dois discordam. Se continuar empatado, escolha pelo custo, pela latência ou pela simplicidade.",
      },
    ],
  }),

  defineTopic("ia-pytorch-e-autograd", {
    summary:
      "Como o PyTorch calcula gradientes: tensores, grafo dinâmico, backward e acumulação. Você constrói um autograd de escalares em poucas dezenas de linhas, confere contra o PyTorch e aprende a usar `gradcheck` e a evitar as armadilhas que geram gradiente errado sem erro.",
    why: "Todo treino depende de gradientes certos, e um gradiente errado não costuma quebrar nada: a perda cai mais devagar, o modelo fica um pouco pior e ninguém desconfia. Construir um autograd pequeno mostra que o backpropagation é só regra da cadeia organizada num grafo. Daí fica fácil entender por que é preciso zerar gradientes, o que o `eval()` faz e não faz, e por que uma operação no lugar ou uma divisão por zero mascarada estragam a volta.",
    subtopics: [
      {
        id: "ia-pytorch-e-autograd--tensor-tipo-dispositivo",
        text: "Tensor tem forma, tipo e dispositivo: `float32` é o tipo padrão, `float64` serve para conferir gradientes, e misturar tensores da CPU e da GPU numa operação costuma dar erro de dispositivo; `.to()` converte o tipo e move de dispositivo",
      },
      {
        id: "ia-pytorch-e-autograd--visoes-e-contiguidade",
        text: "Visões e contiguidade: `view`, `transpose` e fatiamento compartilham memória com o original; depois de um `transpose`, `view` falha porque a memória não está contígua, e `reshape` resolve copiando quando precisa",
      },
      {
        id: "ia-pytorch-e-autograd--grafo-dinamico",
        text: "Grafo dinâmico: cada operação sobre um tensor com `requires_grad=True` registra um nó com a sua função de volta; o grafo é refeito a cada iteração, então `if` e laços em Python entram nele naturalmente",
      },
      {
        id: "ia-pytorch-e-autograd--autograd-em-miniatura",
        text: "Autograd em miniatura: uma classe `Value` com valor, gradiente, filhos e uma função local de volta, mais ordenação topológica percorrida de trás para frente; em d = a·b + a com a = 2 e b = 3, dá ∂d/∂a = 4 e ∂d/∂b = 2",
      },
      {
        id: "ia-pytorch-e-autograd--acumulacao-de-gradiente",
        text: "Gradientes se acumulam: `backward()` soma em `.grad`, por isso se zera a cada passo; rodar duas vezes sem zerar dobra o valor, e é essa soma que permite acumular microlotes, dividindo cada perda pelo número deles",
      },
      {
        id: "ia-pytorch-e-autograd--gradcheck-em-float64",
        text: "`torch.autograd.gradcheck` compara o gradiente com diferenças finitas; foi feito para `float64`, tende a falhar em `float32` e pode falhar em pontos onde a função não é derivável, como a ReLU em zero",
      },
      {
        id: "ia-pytorch-e-autograd--eval-nao-desliga-gradiente",
        text: "`model.eval()` muda camadas como dropout, mas não desliga gradientes; para avaliar sem guardar o grafo, use também `torch.no_grad()` ou `torch.inference_mode()`",
      },
      {
        id: "ia-pytorch-e-autograd--armadilhas-da-volta",
        text: "Armadilhas da volta: alterar no lugar um tensor guardado para o backward gera erro, mascarar depois de dividir por zero ainda produz `nan` no gradiente, e acumular a perda sem `.item()` ou `detach()` mantém o grafo inteiro na memória",
      },
      {
        id: "ia-pytorch-e-autograd--module-otimizador-e-arquivo",
        text: "`nn.Module` registra parâmetros, `optimizer.step()` aplica a atualização e `state_dict` guarda pesos e estado do otimizador; desde a versão 2.6, `torch.load` usa `weights_only=True` por padrão, o que restringe o que um arquivo de terceiros consegue carregar",
      },
    ],
    tools: [
      "PyTorch na versão para CPU",
      "pytest",
      "micrograd como referência de leitura",
      "Python 3 com `math` e `random`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PyTorch: tutorial de diferenciação automática",
        url: "https://docs.pytorch.org/tutorials/beginner/basics/autogradqs_tutorial.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PyTorch: como o autograd funciona",
        url: "https://docs.pytorch.org/docs/stable/notes/autograd.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Dive into Deep Learning em português: diferenciação automática",
        url: "https://pt.d2l.ai/chapter_preliminaries/autograd.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "ferramenta",
        title: "micrograd, de Andrej Karpathy",
        url: "https://github.com/karpathy/micrograd",
        free: true,
        lang: "en",
        note: "Autograd de escalares em cerca de cem linhas, com uma pequena biblioteca de rede neural por cima.",
      },
      {
        kind: "video",
        title: "Neural Networks: Zero to Hero, de Andrej Karpathy",
        url: "https://karpathy.ai/zero-to-hero.html",
        free: true,
        lang: "en",
        note: "A primeira aula constrói o micrograd do zero.",
      },
    ],
    ai: {
      strategy:
        "Escreva o autograd você mesmo e use a IA para gerar casos de teste difíceis e explicar mensagens de erro do PyTorch. Peça que ela aponte onde o seu backward pode estar errado, mas confirme sempre comparando com o PyTorch em `float64`, nunca pela explicação.",
      prompt:
        "Estou construindo um autograd de escalares para entender o backpropagation e quero testes que peguem erros reais.\n\nO que já tenho: [operações implementadas, como soma, produto, potência, tanh, exp]\nComo testo hoje: [nada | alguns casos à mão | comparação com PyTorch]\nErro ou dúvida atual: [mensagem ou comportamento estranho]\n\nTarefa:\n1. Liste 8 expressões que exercitem casos difíceis: a mesma variável usada duas vezes, ramos que se juntam, potência negativa, operações encadeadas longas e um ponto não derivável.\n2. Para cada uma, escreva o teste em pytest que compara o meu gradiente com o do PyTorch em `float64`, com a tolerância justificada.\n3. Explique qual erro de implementação cada teste pega, como trocar `+=` por `=` no acúmulo ou esquecer a ordem topológica.\n\n<regras>\n- Não reescreva a minha implementação; aponte o trecho suspeito.\n- Use só a API pública do PyTorch e diga a versão em que testou.\n- Se o comportamento depender de convenção, como o gradiente da ReLU em zero, diga qual é a do PyTorch e como verificar.\n</regras>\n\nPronto quando: os 8 testes rodam, cada um tem o erro que pega escrito ao lado e eu sei corrigir os que falharem.",
    },
    challenge:
      "Implemente uma classe `Value` com soma, produto, potência, `tanh`, `exp` e `backward` por ordenação topológica. Escreva 20 testes que comparam os seus gradientes com os do PyTorch em `float64`, pelo menos cinco deles com a mesma variável usada mais de uma vez, como a·b + a e a·a, e registre a maior diferença absoluta. Use o seu autograd para treinar uma rede de uma camada oculta em 100 pontos do conjunto `make_moons` do scikit-learn e anote a acurácia. Depois escreva uma função própria com `torch.autograd.Function`, como a softplus, passe pelo `gradcheck` em `float64` e mostre que o mesmo teste falha em `float32`. Por fim, troque `+=` por `=` no acúmulo do gradiente e prove que os testes pegam; sem variável reaproveitada, nenhum deles falharia. Tudo roda em CPU. Entregue o código, a maior diferença medida e a acurácia final.",
    mastery: [
      "Explica o backpropagation como regra da cadeia aplicada num grafo em ordem topológica.",
      "Escreve um autograd de escalares que bate com o PyTorch em `float64`.",
      "Usa `gradcheck` do jeito certo e interpreta uma falha antes de culpar o código.",
      "Reconhece os erros que geram gradiente errado ou memória crescendo sem mensagem de erro.",
    ],
    selfCheck: [
      {
        question:
          "A perda do seu treino cai devagar e a memória cresce a cada época. O laço guarda `historico.append(perda)`. O que está acontecendo?",
        answer:
          "Cada `perda` ainda é um tensor ligado ao grafo da sua iteração, então guardar a perda mantém todos os grafos vivos, e a memória cresce. A documentação do PyTorch avisa sobre isso. Guarde `perda.item()` ou `perda.detach()`. A lentidão na queda da perda é outro problema: confira se `zero_grad()` é chamado a cada passo, porque gradientes acumulados por engano também distorcem as atualizações.",
      },
      {
        question:
          "Você chamou `model.eval()` antes de avaliar e mesmo assim a memória da GPU subiu. Por quê?",
        answer:
          "Porque `eval()` só troca o comportamento de camadas como dropout e normalização em lote. Ele não desliga o autograd, então cada operação continua registrando o grafo e guardando ativações para uma volta que nunca vai acontecer. Envolva a avaliação em `torch.no_grad()` ou `torch.inference_mode()` além de chamar `eval()`, e volte com `train()` antes de treinar.",
      },
    ],
  }),

  defineTopic("ia-redes-neurais-e-treino", {
    summary:
      "Treinar uma rede neural e descobrir por que ela não aprende: perda inicial esperada, sobreajuste de um lote pequeno, inicialização, otimizadores, normalização e leitura de curvas. Uma clínica de erros mostra o sintoma que cada defeito comum deixa.",
    why: "Rede neural com defeito raramente dá erro: ela treina mal, e a tentação é mexer em hiperparâmetros às cegas. Quem conhece alguns testes baratos, como a perda antes de treinar, sobreajustar 20 exemplos e comparar a curva de treino com a de validação, acha o defeito em minutos. Esse método vale para uma MLP de duas camadas e para o Transformer que vem a seguir, e evita a pior forma de gastar GPU: treinar por horas algo que estava errado desde o primeiro passo.",
    subtopics: [
      {
        id: "ia-redes-neurais-e-treino--por-que-nao-linear",
        text: "Por que não linear: empilhar camadas lineares sem ativação ainda dá uma camada linear; no XOR, um classificador linear fica preso em perda ln 2 ≈ 0,693, e uma camada oculta com ReLU resolve",
      },
      {
        id: "ia-redes-neurais-e-treino--inicializacao-de-he",
        text: "Inicialização: com desvio 0,01 em 20 camadas ReLU de largura 512 as ativações somem, e com 0,1 elas explodem; a inicialização de He usa variância 2/fan_in para manter a escala, e é o que `kaiming_normal_` faz",
      },
      {
        id: "ia-redes-neurais-e-treino--perda-antes-de-treinar",
        text: "Primeiro teste: com classes equilibradas, a perda antes de treinar deve ficar perto de ln C, 2,30 para 10 classes; muito acima disso, os logits iniciais estão grandes demais ou a perda está mal montada",
      },
      {
        id: "ia-redes-neurais-e-treino--sobreajustar-um-lote",
        text: "Sobreajustar um lote: com uns 20 exemplos e regularização desligada, a perda tem de chegar perto de zero; se não chegar, o defeito está no modelo, na perda ou nos dados, e treinar mais não resolve",
      },
      {
        id: "ia-redes-neurais-e-treino--clinica-de-sintomas",
        text: "Clínica de sintomas: sem `zero_grad`, com SGD a perda explode e com Adam ela só desce pior, porque o Adam normaliza o tamanho do passo; softmax antes da `CrossEntropyLoss` deixa a perda de treino parada acima de um piso, rótulos desalinhados das imagens deixam a validação no acaso e taxa grande demais faz a perda subir ou virar `nan`",
      },
      {
        id: "ia-redes-neurais-e-treino--sgd-e-adamw",
        text: "SGD com momento e AdamW: o AdamW guarda médias do gradiente e do quadrado dele, corrige o viés do começo e aplica o decaimento de peso separado do gradiente; no primeiro passo, cada peso anda cerca da taxa de aprendizado, qualquer que seja o gradiente",
      },
      {
        id: "ia-redes-neurais-e-treino--layernorm-e-dropout",
        text: "Normalização e dropout: a LayerNorm subtrai a média e divide pelo desvio de cada exemplo, com ganho e viés aprendidos; o dropout zera unidades e multiplica as restantes por 1/(1 − p) no treino e não faz nada no `eval()`",
      },
      {
        id: "ia-redes-neurais-e-treino--ler-as-curvas",
        text: "Ler as curvas: treino e validação no mesmo gráfico, norma do gradiente e razão entre o tamanho da atualização e o do peso, com perto de `1e-3` como referência heurística do CS231n; validação subindo com treino caindo é sobreajuste",
      },
      {
        id: "ia-redes-neurais-e-treino--busca-e-sementes",
        text: "Busca de hiperparâmetros: comece pela taxa de aprendizado em escala logarítmica (`1e-4`, `3e-4`, `1e-3`, `3e-3`) com poucos passos e mude uma coisa por vez; repetir com sementes diferentes mostra quanto da diferença é ruído",
      },
      {
        id: "ia-redes-neurais-e-treino--reprodutibilidade",
        text: "Reprodutibilidade: fixe `torch.manual_seed` e registre versões e configuração; mesmo assim, o PyTorch não garante resultado idêntico entre versões, plataformas ou entre CPU e GPU",
      },
    ],
    tools: [
      "PyTorch",
      "scikit-learn para carregar `load_digits`",
      "matplotlib ou TensorBoard",
      "Planilha ou CSV para registrar cada rodada",
    ],
    resources: [
      {
        kind: "curso",
        title: "CS231n: aprendizado e avaliação (testes de sanidade e acompanhamento do treino)",
        url: "https://cs231n.github.io/neural-networks-3/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "CS231n: dados, inicialização e regularização",
        url: "https://cs231n.github.io/neural-networks-2/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Dive into Deep Learning em português: estabilidade numérica e inicialização",
        url: "https://pt.d2l.ai/chapter_multilayer-perceptrons/numerical-stability-and-init.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "livro-livre",
        title: "Deep Learning (Goodfellow, Bengio e Courville): metodologia prática",
        url: "https://www.deeplearningbook.org/contents/guidelines.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PyTorch: otimizadores em `torch.optim`",
        url: "https://docs.pytorch.org/docs/stable/optim.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Mande para a IA as curvas, os números e o trecho do laço de treino, nunca só a frase de que não está aprendendo. Peça hipóteses ordenadas pelo custo do teste que as confirma e rode os testes em ordem. Desconfie de sugestão que muda cinco coisas de uma vez.",
      prompt:
        "Minha rede neural não treina como esperado. Ajude a achar o defeito com testes baratos, um de cada vez.\n\nTarefa e dados: [o que a rede prevê, quantos exemplos, quantas classes]\nModelo: [camadas, ativação, inicialização]\nTreino: [otimizador, taxa, lote, épocas, regularização]\nNúmeros: [perda antes de treinar, perda de treino e de validação ao longo do tempo, acurácia]\nLaço de treino:\n[cole o trecho com forward, perda, backward e step]\n\nTarefa:\n1. Compare a perda inicial com o valor esperado para o número de classes e diga o que a diferença sugere.\n2. Liste até 5 hipóteses, da mais barata para a mais cara de testar, cada uma com o teste e o resultado que a confirmaria.\n3. Inclua sempre o teste de sobreajustar um lote pequeno e diga como interpretar.\n4. Leia o laço de treino e aponte qualquer erro clássico: `zero_grad` fora do lugar, softmax antes da perda, `eval()` esquecido, formas incompatíveis.\n\n<regras>\n- Uma mudança por teste.\n- Não proponha modelo maior antes de provar que o atual consegue sobreajustar.\n- Diga quando os números não bastam e o que medir a mais.\n</regras>\n\nPronto quando: tenho uma lista ordenada de testes, cada um com o resultado esperado, e sei qual rodar primeiro.",
    },
    challenge:
      "Monte uma clínica de erros com `load_digits`, as 1.797 imagens 8×8 que vêm com o scikit-learn. Embaralhe e separe treino, validação e teste, treine em CPU uma MLP correta com SGD, momento 0,9 e taxa 0,1, e registre perda inicial, perda final de treino e acurácia de validação. Depois injete um defeito por vez: esquecer `zero_grad`, aplicar softmax antes da `CrossEntropyLoss`, desalinhar rótulos e imagens (aplique `np.roll` só aos rótulos de treino já embaralhados; somar 1 a todos os rótulos não serve, porque a rede aprende a troca), inicializar os pesos com desvio 1 e usar taxa 50 vezes maior. Para cada um, preveja o sintoma antes de rodar e registre os três números. Repita o `zero_grad` esquecido e a taxa maior com Adam e explique por que o sintoma muda. Feche sobreajustando 20 exemplos até a perda ficar perto de zero. Cada rodada leva segundos. Entregue a tabela com previsão e medida lado a lado e o teste que denuncia cada defeito.",
    mastery: [
      "Calcula a perda inicial esperada e usa a diferença como primeiro diagnóstico.",
      "Prova que o modelo consegue sobreajustar um lote pequeno antes de treinar de verdade.",
      "Associa cada sintoma comum na curva de perda a uma causa provável e a um teste.",
      "Explica o que AdamW, LayerNorm e dropout fazem em cada passo e em cada modo.",
      "Muda uma coisa por vez e repete com outra semente antes de concluir.",
    ],
    selfCheck: [
      {
        question:
          "A perda de treino estaciona em 1,46 numa tarefa de 10 classes, mas a acurácia de validação está boa. O que suspeitar?",
        answer:
          "Softmax aplicado antes da `CrossEntropyLoss`, que já faz log-softmax por dentro. Com as entradas presas entre 0 e 1, o melhor caso possível é uma classe com 1 e as outras com 0, que ainda dá −ln(e ÷ (e + 9)) ≈ 1,46. O modelo até acerta a classe, mas o gradiente fica fraco e a perda não desce. Passe os logits direto para a perda e use softmax só para mostrar probabilidades.",
      },
      {
        question:
          "Antes de treinar, a perda da sua rede de 10 classes é 43. O que isso indica e como corrigir?",
        answer:
          "O esperado seria perto de ln 10 ≈ 2,30. Um valor muito maior quer dizer que os logits iniciais são enormes e o modelo começa confiante e errado. A causa típica é inicialização com escala grande, como desvio 1 em camadas largas. Use a inicialização padrão do `nn.Linear` ou a de He para ReLU, ou reduza a escala da última camada, e confira de novo a perda antes do primeiro passo. Num Transformer, lembre que o `nn.Embedding` nasce com desvio 1: compartilhado com a camada de saída, ele causa esse mesmo sintoma.",
      },
    ],
  }),
];
