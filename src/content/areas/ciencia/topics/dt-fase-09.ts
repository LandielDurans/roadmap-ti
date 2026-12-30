import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DT_FASE_09: Topic[] = [
  defineTopic("dt-redes-neurais-e-backpropagation", {
    summary:
      "Como redes densas combinam camadas lineares e funções de ativação não lineares para aproximar relações complexas, e como a retropropagação aplica a regra da cadeia no grafo computacional para atualizar cada peso.",
    why: "Tratar redes neurais como caixas-pretas impede diagnosticar por que a perda estacionou, por que os gradientes zeraram ou por que um modelo tabular simples com árvores superou uma rede profunda. Entender a passagem direta, o papel das ativações e a retropropagação passo a passo permite depurar arquiteturas e decidir com critério quando a complexidade neural se justifica.",
    subtopics: [
      {
        id: "dt-redes-neurais-e-backpropagation--perceptron-e-mlp",
        text: "Perceptron e perceptron multicamadas (MLP, Multilayer Perceptron): combinação linear seguida de não linearidade; sem camada oculta não linear, empilhar camadas colapsa em uma única regressão linear",
      },
      {
        id: "dt-redes-neurais-e-backpropagation--funcoes-de-ativacao",
        text: "Funções de ativação e seus gradientes: ReLU (Rectified Linear Unit) acelera o treino mas sofre com neurônios mortos; Leaky ReLU e GELU (Gaussian Error Linear Unit) suavizam a região negativa; Sigmoid e Tanh saturam nas extremidades",
      },
      {
        id: "dt-redes-neurais-e-backpropagation--camada-de-saida-e-perda",
        text: "Casamento entre camada de saída e função de perda: saída linear com erro quadrático médio (MSE) em regressão, sigmoide com entropia cruzada binária em duas classes e Softmax com entropia cruzada categórica em múltiplas classes",
      },
      {
        id: "dt-redes-neurais-e-backpropagation--estabilidade-log-sum-exp",
        text: "Estabilidade numérica em Softmax e entropia cruzada: trabalhar diretamente com logits (saídas brutas antes da exponencial) e aplicar o truque log-sum-exp evita estouro (`inf`) e subfluxo (`NaN`) em ponto flutuante",
      },
      {
        id: "dt-redes-neurais-e-backpropagation--grafo-computacional",
        text: "Grafo computacional dinâmico: decompor uma expressão composta em operações elementares, guardar ativações intermediárias na passagem direta (forward) e reutilizá-las na volta",
      },
      {
        id: "dt-redes-neurais-e-backpropagation--retropropagacao-passo-a-passo",
        text: "Retropropagação (backpropagation): aplicar a regra da cadeia da perda até os pesos iniciais usando produtos vetor-jacobiano; calcular derivadas parciais em ordem reversa custa uma única passagem pelo grafo",
      },
      {
        id: "dt-redes-neurais-e-backpropagation--verificacao-de-gradientes",
        text: "Verificação numérica de gradientes com diferenças finitas centradas: comparar o gradiente analítico com `(L(w+eps) - L(w-eps)) / (2*eps)` em redes pequenas para localizar erros de sinal ou dimensão",
      },
      {
        id: "dt-redes-neurais-e-backpropagation--capacidade-e-representacao",
        text: "Capacidade representacional versus generalização: largura e profundidade aumentam a expressividade, mas em tabelas estruturadas pequenas elevam o risco de memorizar ruído de talhões ou sensores",
      },
      {
        id: "dt-redes-neurais-e-backpropagation--quando-mlp-perde-para-gbdt",
        text: "Fronteira prática entre MLP e árvores impulsionadas: dados tabulares heterogêneos costumam favorecer XGBoost ou LightGBM; redes neurais brilham quando há estrutura espacial, sequencial ou sinais contínuos de alta dimensão",
      },
    ],
    tools: [
      "Python com NumPy para implementar passagem direta e retropropagação sem biblioteca de autograd",
      "scikit-learn (`MLPClassifier` e `MLPRegressor`) para comparar uma rede densa rasa contra uma linha de base linear",
      "Matplotlib para inspecionar superfícies de decisão e distribuição de gradientes por camada",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Dive into Deep Learning (D2L): Multilayer Perceptrons e Backpropagation",
        url: "https://d2l.ai/",
        free: true,
        lang: "en",
        note: "Capítulos de redes densas, diferenciação automática e estabilidade numérica com código executável.",
      },
      {
        kind: "documentacao",
        title: "Stanford CS231n: notas oficiais sobre Backpropagation e Redes Neurais",
        url: "https://cs231n.github.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: modelos supervisionados de redes neurais (MLP)",
        url: "https://scikit-learn.org/stable/modules/neural_networks_supervised.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Mathematics for Machine Learning (MML): cálculo vetorial e regra da cadeia",
        url: "https://mml-book.github.io/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Resolva primeiro as derivadas parciais de uma rede de duas camadas no papel e implemente a verificação por diferenças finitas em NumPy. Só depois use a IA para conferir dimensões de matrizes ou propor casos de teste que forcem saturação de Sigmoid e neurônios ReLU mortos.",
      prompt:
        "Atue como revisor matemático de uma implementação própria de rede densa (MLP) em NumPy.\n\nArquitetura que escrevi: [ex.: entrada de 6 variáveis climáticas, camada oculta de 8 neurônios com ReLU, saída de 1 neurônio com perda binária sobre logits].\nCódigo da passagem direta e da retropropagação:\n[cole o código, sem dados pessoais]\n\nTarefa:\n1. Conferir as dimensões de cada matriz (`W1`, `b1`, `W2`, `b2`) e dos gradientes correspondentes em formato de tabela.\n2. Apontar qualquer erro na regra da cadeia, na transposição ou na divisão pelo tamanho do lote.\n3. Indicar onde pode ocorrer instabilidade numérica (log de zero ou exponencial grande) e como reescrever usando logits.\n4. Propor um teste curto de verificação numérica por diferenças finitas centradas com tolerância relativa explícita.\n\nRegras:\n- Não substitua minha implementação por PyTorch.\n- Mostre o cálculo intermediário do gradiente em relação à pré-ativação antes de dar a fórmula final.",
    },
    challenge:
      "Implemente em NumPy puro (sem PyTorch nem autograd) uma MLP com uma camada oculta para classificar risco de geada severa a partir de seis medições simuladas das estações da Rede Serra Clara (temperatura mínima, ponto de orvalho, velocidade do vento, umidade, radiação e altitude). Escreva a passagem direta, a perda de entropia cruzada estável sobre logits e a retropropagação manual. Valide todos os gradientes com diferenças finitas centradas (erro relativo menor que `1e-6`), compare o treino com ativação Sigmoid versus ReLU e registre um gráfico da norma dos gradientes da primeira camada ao longo das épocas.",
    mastery: [
      "Deriva e implementa em NumPy a retropropagação de uma rede com uma camada oculta e valida cada gradiente contra diferenças finitas.",
      "Explica por que empilhar transformações lineares sem ativação não linear não aumenta a capacidade do modelo.",
      "Escolhe a combinação coerente entre saída (linear, sigmoide ou Softmax) e perda usando logits para evitar `NaN`.",
      "Justifica quando uma MLP densa perde em custo-benefício para modelos de árvores em dados tabulares.",
    ],
    selfCheck: [
      {
        question:
          "Se você construir uma rede com cinco camadas densas e retirar todas as funções de ativação, que tipo de função ela consegue aprender?",
        answer:
          "Apenas uma transformação afim equivalente a uma única camada linear. O produto de matrizes `W5(W4(...(W1 x)))` reduz-se a uma única matriz `W_eq x + b_eq`, incapaz de modelar fronteiras curvas ou interações não lineares entre variáveis.",
      },
      {
        question:
          "Por que bibliotecas de deep learning recebem logits brutos na função de perda de entropia cruzada em vez de pedir que você aplique Softmax antes?",
        answer:
          "Aplicar Softmax separadamente pode gerar probabilidades arredondadas para `0.0` ou exponenciais que estouram para `inf`, produzindo `log(0)` e `NaN` no gradiente. Combinar a operação no domínio de logits com o truque log-sum-exp preserva precisão numérica na passagem direta e na volta.",
      },
      {
        question: "O que significa o problema do neurônio ReLU morto durante o treino?",
        answer:
          "Quando os pesos e o viés empurram a pré-ativação de um neurônio ReLU para valores negativos em todos os exemplos do lote, sua saída e sua derivada ficam iguais a zero. Como o gradiente que chega aos pesos daquele neurônio é zero, ele deixa de receber atualizações e permanece inativo.",
      },
    ],
  }),

  defineTopic("dt-pytorch-tensores-e-laco-de-treino", {
    summary:
      "Fundamentos práticos do PyTorch para modelos sob medida: tensores em CPU e GPU, diferenciação automática com `autograd`, encapsulamento em `nn.Module`, carga eficiente com `Dataset` e `DataLoader` e laço de treino reproduzível.",
    why: "Copiar um bloco de treino da internet sem dominar como o PyTorch acumula gradientes, muda o comportamento de camadas entre `train()` e `eval()` ou gerencia memória de tensores gera bugs silenciosos que derrubam a métrica de validação sem lançar exceção. Um laço de treino limpo e explícito é a base de qualquer modelo neural confiável.",
    subtopics: [
      {
        id: "dt-pytorch-tensores-e-laco-de-treino--tensores-dtype-e-device",
        text: "Tensores no PyTorch: `shape`, `dtype` (`float32` como padrão de treino, `int64` para índices de classe), compartilhamento de memória com NumPy e movimentação explícita entre CPU e acelerador via `.to(device)`",
      },
      {
        id: "dt-pytorch-tensores-e-laco-de-treino--autograd-e-zero-grad",
        text: "Motor `autograd` e acúmulo de gradientes: `requires_grad=True`, chamada de `loss.backward()` e obrigatoriedade de `optimizer.zero_grad(set_to_none=True)` antes de cada passo para não somar gradientes de lotes anteriores",
      },
      {
        id: "dt-pytorch-tensores-e-laco-de-treino--nn-module-e-parametros",
        text: "Arquiteturas com `nn.Module`: registrar submódulos no `__init__`, definir a passagem direta em `forward()`, inspecionar `named_parameters()` e evitar listas Python comuns que escondem pesos do otimizador",
      },
      {
        id: "dt-pytorch-tensores-e-laco-de-treino--dataset-e-dataloader",
        text: "Alimentação de dados com `Dataset` e `DataLoader`: implementar `__len__` e `__getitem__`, embaralhar apenas no treino (`shuffle=True`), controlar `batch_size`, `num_workers` e `drop_last`",
      },
      {
        id: "dt-pytorch-tensores-e-laco-de-treino--train-eval-e-no-grad",
        text: "Alternância rigorosa entre treino e avaliação: chamar `model.train()` antes do treino e `model.eval()` com `torch.inference_mode()` ou `torch.no_grad()` na validação para congelar Dropout e BatchNorm e economizar memória",
      },
      {
        id: "dt-pytorch-tensores-e-laco-de-treino--vazamento-de-grafo-na-metrica",
        text: "Evitar crescimento infinito de memória ao registrar métricas: usar `loss.item()` ou `.detach()` ao somar perdas por época; acumular o tensor `loss` diretamente mantém todo o grafo computacional vivo na RAM",
      },
      {
        id: "dt-pytorch-tensores-e-laco-de-treino--checkpoints-e-state-dict",
        text: "Salvar e restaurar o estado completo com `state_dict()`: gravar pesos do modelo, estado do otimizador, época e melhor métrica de validação em vez de serializar o objeto Python inteiro com `torch.save(model)`",
      },
      {
        id: "dt-pytorch-tensores-e-laco-de-treino--reprodutibilidade-e-sementes",
        text: "Reprodutibilidade em experimentos PyTorch: fixar sementes em `random`, `numpy` e `torch.manual_seed`, configurar `generator` no `DataLoader` e conhecer os limites de determinismo em operações paralelas de GPU",
      },
    ],
    tools: [
      "PyTorch (`torch`, `torch.nn`, `torch.utils.data`)",
      "Python com `venv` para isolar a versão do PyTorch compatível com CPU ou CUDA",
      "Logs estruturados em CSV ou JSON para acompanhar perda de treino e validação por época",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PyTorch Tutorials: Learn the Basics (introdução oficial)",
        url: "https://pytorch.org/tutorials/beginner/basics/intro.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PyTorch Tutorials: Automatic Differentiation with torch.autograd",
        url: "https://pytorch.org/tutorials/beginner/basics/autogradqs_tutorial.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PyTorch Tutorials: Datasets & DataLoaders",
        url: "https://pytorch.org/tutorials/beginner/basics/data_tutorial.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PyTorch Docs: Reproducibility (sementes e determinismo)",
        url: "https://pytorch.org/docs/stable/notes/randomness.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva o esqueleto do `Dataset`, do `nn.Module` e do laço de treino à mão para fixar a ordem exata das chamadas. Use a IA como inspetor de bugs clássicos (gradiente acumulado, falta de `model.eval()`, perda guardada com grafo ou vazamento entre treino e validação).",
      prompt:
        "Revise meu laço de treino em PyTorch em busca de defeitos silenciosos de execução ou de validação.\n\nTipo de problema: [ex.: regressão de temperatura mínima em estações da Rede Serra Clara].\nCódigo do `Dataset`, `nn.Module` e laço de treino:\n[cole o código, sem dados pessoais]\n\nTarefa:\n1. Verificar a ordem de `zero_grad()`, `forward`, `loss`, `backward()` e `step()`.\n2. Conferir se há troca correta entre `model.train()` e `model.eval()` e uso de `torch.inference_mode()` na validação.\n3. Checar se algum tensor conectado ao grafo está sendo acumulado em listas ou somas de métricas.\n4. Checar se `state_dict` salva tudo o que é necessário para retomar o treino exatamente do ponto onde parou.\n\nRegras:\n- Para cada problema encontrado, explique qual sintoma ele produziria em tempo de execução.\n- Não reescreva usando frameworks de alto nível; mantenha PyTorch puro.",
    },
    challenge:
      "Escreva um script reproduzível em PyTorch puro (rodando em CPU) que treine uma rede tabular de duas camadas para prever a umidade do solo de amanhã em talhões sintéticos da Rede Serra Clara. Implemente um `Dataset` próprio, `DataLoader` com `Generator` fixo, separação estrita treino/validação, gravação do melhor checkpoint por `state_dict()` e retomada do treino a partir do arquivo salvo. Prove a reprodutibilidade rodando o script duas vezes com a mesma semente e comparando o erro de validação até a sexta casa decimal.",
    mastery: [
      "Escreve do zero um laço completo de treino e validação em PyTorch com `Dataset`, `DataLoader`, `nn.Module` e `state_dict()`.",
      "Explica o que quebra quando se esquece `optimizer.zero_grad()`, `model.eval()` ou `loss.item()`.",
      "Configura sementes e geradores para reproduzir uma execução em CPU e documenta onde operações em GPU podem divergir.",
      "Salva e recarrega checkpoints completos para continuar o treino sem perder o estado interno do otimizador.",
    ],
    selfCheck: [
      {
        question:
          "Por que o PyTorch acumula gradientes em `.grad` por padrão em vez de sobrescrevê-los a cada chamada de `backward()`?",
        answer:
          "O acúmulo intencional permite técnicas como acumulação de gradientes em vários micro-lotes quando um lote grande não cabe na memória, além de redes com múltiplos caminhos de perda. Por isso, no passo padrão de um lote por vez, você precisa chamar `optimizer.zero_grad()` explicitamente.",
      },
      {
        question:
          "Qual é a diferença prática entre chamar `model.eval()` e abrir um bloco `with torch.no_grad():`?",
        answer:
          "São ações independentes e complementares. `model.eval()` altera o comportamento de camadas como Dropout (desativa o descarte aleatório) e BatchNorm (usa médias móveis acumuladas). Já `torch.no_grad()` ou `torch.inference_mode()` desliga o registro do grafo do `autograd`, reduzindo memória e acelerando a inferência.",
      },
      {
        question:
          "Por que a documentação oficial recomenda salvar `model.state_dict()` em vez do objeto `model` inteiro?",
        answer:
          "Salvar o objeto inteiro usa `pickle` acoplado aos caminhos exatos de módulos e classes do projeto; renomear um arquivo ou refatorar diretórios quebra o carregamento. O `state_dict()` guarda apenas um dicionário ordenado de tensores, que permanece portável entre versões do código.",
      },
    ],
  }),

  defineTopic("dt-regularizacao-e-estabilidade-em-dl", {
    summary:
      "Como evitar explosão ou desaparecimento de gradientes e controlar sobreajuste em redes neurais profundas combinando inicialização adequada, normalização de camadas, Dropout, otimizadores adaptativos e agendadores de taxa de aprendizado.",
    why: "Redes profundas falham com frequência por motivos numéricos antes mesmo de aprenderem o padrão dos dados: pesos mal inicializados amplificam ou apagam sinais em poucas camadas, taxas de aprendizado fixas oscilam em torno de mínimos estreitos e redes com muitos parâmetros memorizam o conjunto de treino. Dominar estabilidade e regularização transforma tentativas aleatórias em diagnóstico sistemático.",
    subtopics: [
      {
        id: "dt-regularizacao-e-estabilidade-em-dl--gradientes-explodindo-ou-sumindo",
        text: "Explosão e desaparecimento de gradientes: por que produtos repetidos de jacobianos em redes profundas fazem a norma do gradiente crescer para `NaN` ou encolher a zero nas camadas iniciais",
      },
      {
        id: "dt-regularizacao-e-estabilidade-em-dl--inicializacao-xavier-he",
        text: "Inicialização de pesos preservando variância: Glorot/Xavier para ativações simétricas (Tanh/Sigmoid) e Kaiming/He para família ReLU; inicializar tudo com zeros quebra a simetria e faz todos os neurônios aprenderem a mesma coisa",
      },
      {
        id: "dt-regularizacao-e-estabilidade-em-dl--batchnorm-e-layernorm",
        text: "BatchNorm versus LayerNorm: BatchNorm normaliza pelo lote (sensível a lotes minúsculos e dependente de estatísticas móveis na inferência); LayerNorm normaliza pelos atributos de cada exemplo, funcionando igual em treino e inferência",
      },
      {
        id: "dt-regularizacao-e-estabilidade-em-dl--dropout-e-escala-invertida",
        text: "Dropout como regularização estocástica: zerar ativações aleatoriamente no treino (com escala invertida para manter a esperança constante) reduz coadaptação entre neurônios e precisa ser desativado na avaliação",
      },
      {
        id: "dt-regularizacao-e-estabilidade-em-dl--otimizadores-sgd-adam-adamw",
        text: "Evolução dos otimizadores: SGD com momento, Adam e AdamW; por que o decaimento de pesos acoplado no Adam tradicional distorce a regularização L2 e como o AdamW desacopla o `weight_decay`",
      },
      {
        id: "dt-regularizacao-e-estabilidade-em-dl--agendadores-e-warmup",
        text: "Agendadores de taxa de aprendizado (schedulers): aquecimento linear (warmup) para estabilizar os primeiros passos, decaimento por cosseno (`CosineAnnealingLR`) e redução em platô (`ReduceLROnPlateau`)",
      },
      {
        id: "dt-regularizacao-e-estabilidade-em-dl--recorte-de-gradiente",
        text: "Recorte de gradiente (`clip_grad_norm_`): limitar a norma global do vetor de gradientes antes de `optimizer.step()` para impedir saltos destrutivos em lotes atípicos ou sequências longas",
      },
      {
        id: "dt-regularizacao-e-estabilidade-em-dl--teste-de-sanidade-um-lote",
        text: "Protocolo de depuração antes de regularizar: forçar a rede a decorar um único lote minúsculo (overfit em um batch) para provar que arquitetura, perda e fluxo de gradientes funcionam antes de ligar Dropout ou weight decay",
      },
    ],
    tools: [
      "PyTorch (`torch.nn.init`, `torch.optim.AdamW`, `torch.optim.lr_scheduler`, `torch.nn.utils.clip_grad_norm_`)",
      "Matplotlib para curvas de perda, taxa de aprendizado e norma de gradientes por camada",
      "Hooks de módulo (`register_forward_hook`) para inspecionar média e variância das ativações",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PyTorch Docs: torch.optim (otimizadores e agendadores de taxa de aprendizado)",
        url: "https://pytorch.org/docs/stable/optim.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PyTorch Docs: torch.nn.init (inicialização Xavier e Kaiming)",
        url: "https://pytorch.org/docs/stable/nn.init.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title:
          "Dive into Deep Learning (D2L): estabilidade numérica, BatchNorm, Dropout e otimização",
        url: "https://d2l.ai/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Stanford CS231n: guia prático de treinamento de redes neurais",
        url: "https://cs231n.github.io/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Antes de pedir sugestões de hiperparâmetros à IA, colete evidências concretas: perda de treino e validação por época, taxa de aprendizado ativa e norma de gradientes por camada. Peça hipóteses ordenadas por teste barato de falsificação, nunca uma lista genérica de ajustes.",
      prompt:
        "Ajude-me a diagnosticar a instabilidade de treino da rede profunda descrita abaixo.\n\nArquitetura: [número de camadas, ativações, normalização, Dropout].\nOtimizador e agendador: [ex.: AdamW, lr=1e-2, sem warmup].\nSintomas observados nas primeiras 20 épocas:\n- Perda de treino: [valores ou comportamento]\n- Perda de validação: [valores ou comportamento]\n- Norma dos gradientes da primeira e da última camada: [valores]\n- Resultado do teste de overfit em 1 lote: [passou ou falhou]\n\nTarefa:\n1. Levantar as três causas mais prováveis ligadas aos números informados.\n2. Para cada causa, propor um experimento isolado (mudando uma única variável) e dizer qual mudança nos números confirmaria ou descartaria a hipótese.\n3. Indicar em que ordem rodar os experimentos para gastar menos tempo.\n\nRegras:\n- Não sugira alterar cinco hiperparâmetros ao mesmo tempo.\n- Use apenas dados técnicos do experimento, sem dados pessoais.",
    },
    challenge:
      "Monte um experimento controlado em PyTorch com uma MLP de 8 camadas ocultas sobre dados sintéticos de classificação agroclimática da Rede Serra Clara. Compare quatro configurações com a mesma semente: (1) inicialização padrão ruim com variância alta e sem normalização, (2) inicialização Kaiming + LayerNorm, (3) adição de Dropout e AdamW com `weight_decay`, e (4) inclusão de warmup + `CosineAnnealingLR` e `clip_grad_norm_`. Entregue uma tabela com perda final de treino/validação e gráficos da variância das ativações e da norma de gradientes na camada 1 versus camada 8.",
    mastery: [
      "Diagnostica se uma rede que não converge sofre de problema de otimização, bug de código ou excesso de regularização usando o teste de overfit em um lote.",
      "Escolhe entre BatchNorm e LayerNorm justificando pelo tamanho de lote e pelo formato dos dados.",
      "Explica a diferença prática entre regularização L2 em SGD, decaimento acoplado em Adam e decaimento desacoplado em AdamW.",
      "Combina inicialização Kaiming/Xavier, recorte de gradiente e agendador com warmup para estabilizar redes profundas.",
    ],
    selfCheck: [
      {
        question:
          "Por que aplicar BatchNorm em um treino com `batch_size=2` costuma degradar tanto o treino quanto a validação?",
        answer:
          "O BatchNorm estima média e variância de cada canal a partir dos exemplos do lote atual. Com apenas dois exemplos, essas estimativas ficam extremamente ruidosas, gerando gradientes erráticos e médias móveis pouco representativas para o modo `eval()`. Em lotes muito pequenos, LayerNorm ou GroupNorm evitam essa dependência.",
      },
      {
        question:
          "Se sua rede nem consegue zerar a perda em um único lote de 16 exemplos, faz sentido aumentar o Dropout?",
        answer:
          "Não. Dropout reduz capacidade para combater sobreajuste. Se a rede não memoriza sequer um lote pequeno, o problema é subajuste severo, taxa de aprendizado inadequada, inicialização ruim ou bug na função de perda ou nos rótulos. Primeiro prove a memorização de um lote sem regularização.",
      },
      {
        question:
          "Qual é o motivo prático de usar `AdamW` em vez de `Adam` com `weight_decay > 0`?",
        answer:
          "No `Adam` tradicional, o termo de penalidade L2 é somado ao gradiente antes de ser dividido pela raiz da média dos gradientes ao quadrado, fazendo pesos com gradientes grandes receberem menos encolhimento efetivo. O `AdamW` aplica o decaimento diretamente sobre os pesos, desacoplando regularização da escala adaptativa do gradiente.",
      },
    ],
  }),

  defineTopic("dt-redes-convolucionais-e-visao", {
    summary:
      "Como redes convolucionais exploram estrutura espacial em imagens por meio de filtros locais, campos receptivos, blocos residuais, aumento de dados e aprendizado por transferência com modelos pré-treinados.",
    why: "Achatar uma imagem em um vetor para uma MLP destrói a vizinhança entre pixels e explode o número de parâmetros. Redes convolucionais (CNN, Convolutional Neural Network) compartilham filtros no espaço e, combinadas com transferência de aprendizado, permitem resolver tarefas reais de inspeção visual com centenas de imagens rotuladas em vez de milhões.",
    subtopics: [
      {
        id: "dt-redes-convolucionais-e-visao--convolucao-e-compartilhamento",
        text: "Convolução 2D na prática: filtros (kernels), canais de entrada e saída, passo (`stride`), preenchimento (`padding`) e como o compartilhamento de pesos reduz parâmetros e cria equivariância aproximada a translações",
      },
      {
        id: "dt-redes-convolucionais-e-visao--pooling-e-campo-receptivo",
        text: "Pooling (MaxPool, AdaptiveAvgPool) e crescimento do campo receptivo: camadas rasas capturam bordas e texturas; camadas profundas combinam padrões amplos sobre regiões maiores da imagem",
      },
      {
        id: "dt-redes-convolucionais-e-visao--blocos-residuais",
        text: "Conexões residuais (ResNet): somar a entrada `x` à saída do bloco `F(x)` cria caminhos curtos para o gradiente e permite treinar redes profundas sem degradação da perda de treino",
      },
      {
        id: "dt-redes-convolucionais-e-visao--data-augmentation-com-criterio",
        text: "Aumento de dados (data augmentation) coerente com o domínio: recortes, rotações leves, ajustes de brilho e espelhamento multiplicam variações no treino; transformações que mudam o rótulo (como alterar cor em fotos de doença foliar) atrapalham",
      },
      {
        id: "dt-redes-convolucionais-e-visao--transferencia-de-aprendizado",
        text: "Aprendizado por transferência (transfer learning): extrator congelado (treinar só a cabeça classificadora) versus ajuste fino parcial ou completo com taxa de aprendizado menor no backbone",
      },
      {
        id: "dt-redes-convolucionais-e-visao--normalizacao-de-entrada",
        text: "Pré-processamento alinhado ao pré-treino: redimensionamento, recorte e normalização de média e desvio padrão por canal exigidos pelos pesos pré-treinados; esquecer essa etapa degrada o extrator",
      },
      {
        id: "dt-redes-convolucionais-e-visao--vazamento-em-conjuntos-de-imagens",
        text: "Vazamento específico de visão computacional: fotos quase idênticas do mesmo talhão, da mesma câmera ou de quadros consecutivos divididas entre treino e validação inflam falsamente a acurácia; separar por grupo (talhão/coleta)",
      },
      {
        id: "dt-redes-convolucionais-e-visao--diagnostico-de-atalhos-visuais",
        text: "Atalhos espurios (shortcut learning): quando a CNN aprende a identificar o fundo, a marca d'água ou o horário de iluminação em vez do objeto de interesse; conferir erros por classe e mapas de ativação",
      },
      {
        id: "dt-redes-convolucionais-e-visao--classificacao-versus-deteccao-segmentacao",
        text: "Escolher a formulação visual correta: classificação de imagem inteira, detecção de objetos com caixas delimitadoras ou segmentação pixel a pixel, pesando custo de anotação contra necessidade operacional",
      },
    ],
    tools: [
      "PyTorch e `torchvision` (`torchvision.models`, `torchvision.transforms.v2`)",
      "Pillow (`PIL`) para inspeção de resolução, canais e metadados de imagens",
      "scikit-learn para matriz de confusão e métricas por classe sobre o conjunto de teste",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PyTorch Tutorials: Transfer Learning for Computer Vision",
        url: "https://pytorch.org/tutorials/beginner/transfer_learning_tutorial.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "TorchVision Docs: Transforming and Augmenting Images",
        url: "https://pytorch.org/vision/stable/transforms.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Stanford CS231n: Convolutional Neural Networks for Visual Recognition",
        url: "https://cs231n.github.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "fast.ai: Practical Deep Learning for Coders",
        url: "https://course.fast.ai/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar sua política de divisão de imagens por grupo e criticar a lista de augmentations antes do treino. Nunca aceite um modelo visual só pela acurácia global: inspecione pessoalmente os falsos positivos e falsos negativos mais confiantes.",
      prompt:
        "Revise meu plano de classificação de imagens com aprendizado por transferência antes de iniciar o treino.\n\nProblema: [ex.: classificar folhas de macieira da Rede Serra Clara em sadia, ferrugem ou dano por granizo].\nQuantidade de imagens e origem: [ex.: 600 fotos tiradas em 12 talhões com 3 câmeras].\nTransformações planejadas para treino e validação: [liste as transforms].\nEstratégia de ajuste fino: [backbone escolhido, camadas congeladas, taxa de aprendizado].\n\nTarefa:\n1. Verificar se a estratégia de divisão entre treino, validação e teste evita vazamento entre fotos do mesmo talhão ou câmera.\n2. Apontar qualquer transformação de aumento de dados que possa destruir o sinal diagnóstico da classe ou vazar para a validação.\n3. Sugerir uma lista curta de checagens para detectar atalhos espúrios (fundo, iluminação, enquadramento) após a primeira rodada.\n\nRegras:\n- Mantenha a arquitetura adequada a um conjunto pequeno.\n- Não solicite envio de fotos reais com rostos ou dados pessoais.",
    },
    challenge:
      "Monte um pipeline de classificação de imagens em PyTorch/`torchvision` usando um conjunto pequeno e público (ou imagens sintéticas geradas por código simulando texturas e manchas foliares da Rede Serra Clara). Compare duas abordagens sob a mesma divisão por grupo: uma CNN simples treinada do zero versus uma ResNet pré-treinada com cabeça substituída e ajuste fino gradual. Documente as transformações de treino versus validação, o tempo por época, a matriz de confusão e cinco exemplos de erro comentados.",
    mastery: [
      "Calcula as dimensões de saída de uma camada convolucional dados tamanho de entrada, kernel, padding e stride.",
      "Aplica transferência de aprendizado em `torchvision` respeitando a normalização do pré-treino e separando taxa de aprendizado da cabeça e do backbone.",
      "Desenha transformações de aumento de dados coerentes com o domínio e garante que fiquem restritas ao conjunto de treino.",
      "Previne vazamento por grupo em dados visuais e investiga atalhos espúrios analisando os piores erros.",
    ],
    selfCheck: [
      {
        question:
          "Por que aplicar `RandomHorizontalFlip` ou `ColorJitter` também no conjunto de validação distorce a avaliação?",
        answer:
          "A validação deve medir o desempenho nas imagens reais de inferência, de forma determinística. Aplicar transformações aleatórias na validação introduz ruído na métrica entre épocas e mascara se o modelo realmente melhorou (salvo quando você implementa explicitamente test-time augmentation de forma controlada).",
      },
      {
        question:
          "Ao fazer ajuste fino de uma ResNet pré-treinada em apenas 400 imagens, por que começar com o backbone congelado costuma ser mais seguro?",
        answer:
          "A nova camada linear de classificação inicia com pesos aleatórios e gera gradientes grandes nas primeiras iterações. Se o backbone estiver descongelado desde o primeiro passo com taxa de aprendizado alta, esses gradientes ruidosos destroem os filtros visuais úteis aprendidos no pré-treino. Treinar primeiro a cabeça e depois descongelar o backbone com taxa menor preserva as representações.",
      },
      {
        question:
          "Um modelo atingiu 97% de acurácia separando fotos de pomar por divisão aleatória, mas caiu para 68% na safra seguinte. Qual é uma causa frequente em visão?",
        answer:
          "Vazamento por grupo ou atalho espúrio: se fotos tiradas no mesmo dia, talhão ou câmera caíram tanto no treino quanto na validação, o modelo pode ter memorizado fundo, solo ou iluminação específica daquela coleta em vez das características visuais da folha.",
      },
    ],
  }),

  defineTopic("dt-nlp-classico-e-representacoes-de-texto", {
    summary:
      "Como transformar textos reais em matrizes numéricas esparsas com tokenização, n-gramas e TF-IDF, construir linhas de base lineares muito rápidas para classificação e explorar coleções com modelagem de tópicos.",
    why: "Antes de pagar pelo custo computacional de um modelo neural pesado para texto, um classificador linear sobre TF-IDF bem calibrado costuma entregar resultados competitivos em milissegundos e serve como régua honesta de comparação. Em muitos fluxos corporativos de triagem de laudos, chamados e ocorrências, o NLP (Processamento de Linguagem Natural) clássico é a solução mais simples, auditável e estável.",
    subtopics: [
      {
        id: "dt-nlp-classico-e-representacoes-de-texto--normalizacao-em-portugues",
        text: "Normalização de texto em português: minúsculas, tratamento consciente de acentos, pontuação, números e siglas técnicas; decidir quando preservar acentos ou termos numéricos (como `-2°C` em laudos climáticos) em vez de limpar cegamente",
      },
      {
        id: "dt-nlp-classico-e-representacoes-de-texto--tokenizacao-e-ngramas",
        text: "Tokenização por palavras, subpalavras ou caracteres e uso de n-gramas (unigramas e bigramas): capturar negações e expressões compostas como `sem_dano` ou `geada_negra` que o saco de palavras puro perde",
      },
      {
        id: "dt-nlp-classico-e-representacoes-de-texto--bag-of-words-e-tfidf",
        text: "Saco de palavras (Bag of Words) e TF-IDF (Term Frequency-Inverse Document Frequency): ponderar termos frequentes no documento e raros na coleção, controlando `min_df`, `max_df` e `sublinear_tf`",
      },
      {
        id: "dt-nlp-classico-e-representacoes-de-texto--matrizes-esparsas-e-hashing",
        text: "Representação em matrizes esparsas (CSR) e `HashingVectorizer`: por que converter TF-IDF para array denso estoura a RAM e quando o truque de hash ajuda em vocabulários muito grandes",
      },
      {
        id: "dt-nlp-classico-e-representacoes-de-texto--vazamento-de-vocabulario",
        text: "Vazamento de vocabulário e IDF: ajustar `TfidfVectorizer` sempre dentro de um `Pipeline` apenas sobre o fold de treino; calcular IDF na base inteira vaza estatísticas do conjunto de teste",
      },
      {
        id: "dt-nlp-classico-e-representacoes-de-texto--linhas-de-base-lineares",
        text: "Linhas de base fortes para texto: regressão logística com regularização L2, LinearSVC e Naive Bayes multinomial sobre TF-IDF de palavras e n-gramas de caracteres (resilientes a erros de digitação)",
      },
      {
        id: "dt-nlp-classico-e-representacoes-de-texto--inspecao-de-pesos-lexicais",
        text: "Interpretabilidade direta do classificador linear: listar os termos com maiores coeficientes positivos e negativos por classe para descobrir vazamentos (como códigos de protocolo ou nomes de setores que entregam o rótulo)",
      },
      {
        id: "dt-nlp-classico-e-representacoes-de-texto--modelagem-de-topicos",
        text: "Modelagem exploratória de tópicos com NMF (Fatoração de Matrizes Não Negativas) e LDA (Latent Dirichlet Allocation): agrupar grandes volumes de laudos sem rótulo e avaliar coerência temática sem tratar tópicos como verdade absoluta",
      },
    ],
    tools: [
      "scikit-learn (`TfidfVectorizer`, `CountVectorizer`, `LogisticRegression`, `LinearSVC`, `NMF`, `LatentDirichletAllocation`)",
      "SciPy (`scipy.sparse`) para inspecionar densidade e consumo de memória de matrizes esparsas",
      "Python (`re`, `unicodedata`) para pré-processamento controlado de texto",
    ],
    resources: [
      {
        kind: "documentacao",
        title:
          "scikit-learn: Text Feature Extraction (CountVectorizer, TfidfVectorizer e HashingVectorizer)",
        url: "https://scikit-learn.org/stable/modules/feature_extraction.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: modelos lineares para classificação em matrizes esparsas",
        url: "https://scikit-learn.org/stable/modules/linear_model.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Decomposição de matrizes (NMF e LDA para tópicos)",
        url: "https://scikit-learn.org/stable/modules/decomposition.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Dive into Deep Learning (D2L): processamento de sequências de texto e vocabulário",
        url: "https://d2l.ai/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar conjuntos sintéticos de laudos curtos com ruído ortográfico e variações regionais para testar a robustez do seu vetorizador. Faça você mesmo a inspeção dos maiores coeficientes do modelo linear para caçar termos vazados.",
      prompt:
        "Critique meu pipeline clássico de classificação de textos em português com scikit-learn.\n\nDomínio: [ex.: triagem automática de laudos de campo da Rede Serra Clara em irrigação, praga, geada ou manutenção de sensor].\nTamanho do conjunto e comprimento médio dos textos: [nº de documentos e nº médio de palavras].\nConfiguração atual do `TfidfVectorizer` e do classificador:\n[cole o pipeline, sem dados pessoais]\n\nTarefa:\n1. Verificar se há risco de vazamento no cálculo de vocabulário ou IDF.\n2. Avaliar se o intervalo de `ngram_range`, `min_df`, `max_df` e a escolha entre `analyzer='word'` e `'char_wb'` fazem sentido para textos curtos com erros de digitação.\n3. Sugerir cinco termos artificiais ou vazamentos típicos desse domínio que eu devo checar nos coeficientes mais altos de cada classe.\n\nRegras:\n- Não sugira trocar para um LLM ou Transformer antes de esgotar os diagnósticos na linha de base linear.\n- Explique o impacto de cada parâmetro sugerido no tamanho da matriz esparsa.",
    },
    challenge:
      "Crie um conjunto sintético de 400 laudos técnicos curtos da Rede Serra Clara distribuídos em quatro categorias (geada, praga foliar, falha de sensor e déficit hídrico), incluindo abreviações, negações e erros de digitação. Monte um `Pipeline` no scikit-learn comparando: (1) TF-IDF de unigramas + regressão logística, (2) TF-IDF de unigramas/bigramas + `LinearSVC`, e (3) TF-IDF de n-gramas de caracteres (`char_wb`, 3 a 5) + regressão logística. Avalie com validação cruzada estratificada (F1 macro), liste os 10 termos mais influentes por classe e analise os 10 documentos mais difíceis.",
    mastery: [
      "Encapsula `TfidfVectorizer` e classificador linear em um `Pipeline` evitando vazamento de vocabulário e IDF.",
      "Combina n-gramas de palavras e de caracteres para lidar com negações e variações ortográficas em português.",
      "Audita os coeficientes do classificador linear para detectar termos espúrios e vazamento de rótulo.",
      "Aplica NMF ou LDA como exploração inicial de coleções não rotuladas e reconhece seus limites frente a classificação supervisionada.",
    ],
    selfCheck: [
      {
        question:
          "Por que chamar `vectorizer.fit_transform(X_todo)` antes de `train_test_split` é um erro de validação?",
        answer:
          "Porque o vocabulário retido (`min_df`/`max_df`) e os pesos IDF passam a usar a frequência dos documentos de teste. Isso vaza informação estatística do conjunto de teste para a representação de treino e pode mascarar como o modelo reage a palavras nunca vistas em produção.",
      },
      {
        question:
          "Quando n-gramas de caracteres (`analyzer='char_wb'`) superam n-gramas de palavras na classificação de texto?",
        answer:
          "Em textos curtos com muitos erros de digitação, abreviações, flexões morfológicas ricas do português ou códigos técnicos. Mesmo que uma palavra apareça escrita de forma incorreta no teste, seus fragmentos de 3 a 5 caracteres continuam presentes no vocabulário aprendido.",
      },
      {
        question:
          "O que significa encontrar um código interno como `setor_frio_04` entre os maiores pesos de um classificador de laudos?",
        answer:
          "Pode ser um sinal de vazamento ou atalho: o modelo aprendeu a prever a classe pelo identificador do setor que encaminhou o laudo em vez da descrição técnica do problema. Se esse campo mudar ou não existir na hora da triagem real, o desempenho cai bruscamente.",
      },
    ],
  }),

  defineTopic("dt-transformers-para-classificacao-e-ajuste", {
    summary:
      "Como aplicar e ajustar modelos pré-treinados do tipo encoder (famílias BERT, RoBERTa e DeBERTa) via Hugging Face para classificação supervisionada, extração de entidades e embeddings sob medida sobre dados próprios.",
    why: "Quando o significado de um texto depende de contexto, sinonímia, paráfrase ou estrutura sintática que n-gramas não capturam, encoders pré-treinados superam largamente o TF-IDF mesmo com poucos milhares de exemplos rotulados. Saber ajustar um encoder compacto de forma disciplinada entrega alta precisão com latência e custo previsíveis, sem depender de modelos generativos gigantes.",
    subtopics: [
      {
        id: "dt-transformers-para-classificacao-e-ajuste--encoders-versus-decoders",
        text: "Encoders bidirecionais (famílias BERT, RoBERTa, DeBERTa) versus modelos generativos: por que atenção bidirecional produz representações densas fortes para classificação, busca semântica e rotulagem de tokens com fração do custo de inferência",
      },
      {
        id: "dt-transformers-para-classificacao-e-ajuste--tokenizacao-subpalavras-e-truncamento",
        text: "Tokenização por subpalavras (WordPiece, BPE, SentencePiece), máscaras de atenção (`attention_mask`) e limite de comprimento (`max_length`): verificar quantos documentos são truncados antes de treinar para não cortar a informação decisiva no fim do texto",
      },
      {
        id: "dt-transformers-para-classificacao-e-ajuste--cabeca-classificadora-e-pooling",
        text: "Da sequência de vetores à previsão: token especial `[CLS]` versus média ponderada pela máscara (`mean pooling`) e cabeça linear de classificação com `AutoModelForSequenceClassification`",
      },
      {
        id: "dt-transformers-para-classificacao-e-ajuste--ajuste-fino-supervisionado",
        text: "Protocolo de ajuste fino (fine-tuning) com Hugging Face `Trainer` ou laço PyTorch: taxas de aprendizado baixas (`1e-5` a `5e-5`), poucas épocas (2 a 5), warmup, `weight_decay` e parada antecipada pela métrica de validação",
      },
      {
        id: "dt-transformers-para-classificacao-e-ajuste--classificacao-de-tokens-ner",
        text: "Rotulagem de tokens e extração de entidades (NER, Named Entity Recognition): alinhar rótulos de palavras com múltiplos subtokens e mascarar subtokens internos com `-100` na função de perda",
      },
      {
        id: "dt-transformers-para-classificacao-e-ajuste--embeddings-como-features",
        text: "Usar o encoder congelado como extrator de embeddings: gerar vetores densos de texto e combiná-los com atributos numéricos em um modelo tabular (regressão logística ou LightGBM) quando há pouco dado ou restrição de GPU",
      },
      {
        id: "dt-transformers-para-classificacao-e-ajuste--modelos-multilingues-e-portugues",
        text: "Escolha do checkpoint base para português: comparar encoders treinados especificamente em português contra modelos multilíngues levando em conta vocabulário, tamanho em memória e licença",
      },
      {
        id: "dt-transformers-para-classificacao-e-ajuste--comparacao-honesta-com-tfidf",
        text: "Critério de decisão contra a linha de base clássica: medir ganho real de F1 e calibração versus aumento de latência e custo de memória; manter o TF-IDF se o ganho do encoder não compensar a operação",
      },
    ],
    tools: [
      "Hugging Face `transformers` (`AutoTokenizer`, `AutoModelForSequenceClassification`, `Trainer`)",
      "Hugging Face `datasets` e `evaluate` para manipulação de partições e métricas",
      "PyTorch para inspecionar tensores, máscaras de atenção e laços customizados",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Hugging Face Transformers: documentação oficial",
        url: "https://huggingface.co/docs/transformers/index",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Hugging Face Transformers: guia de classificação de texto (Text Classification)",
        url: "https://huggingface.co/docs/transformers/tasks/sequence_classification",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Hugging Face Transformers: Fine-tune a pretrained model",
        url: "https://huggingface.co/docs/transformers/training",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Hugging Face Course: fundamentos de Transformers e ajuste supervisionado",
        url: "https://huggingface.co/learn/llm-course/chapter1/1",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para checar alinhamento de subtokens, máscaras de atenção e configuração de `TrainingArguments` antes de gastar horas de treino. Sempre exija comparação direta contra sua linha de base TF-IDF na mesma partição de validação.",
      prompt:
        "Revise minha configuração de ajuste fino de um encoder Transformer para classificação supervisionada em português.\n\nTarefa: [ex.: classificar severidade de ocorrências técnicas em laudos da Rede Serra Clara].\nCheckpoint base escolhido: [família/nome da página oficial do modelo].\nDistribuição de comprimento dos textos (p50, p95, máximo em tokens): [informe os números].\nConfiguração de tokenização e `TrainingArguments`:\n[cole o trecho, sem dados pessoais]\n\nTarefa:\n1. Conferir se `max_length`, `padding` dinâmico (`DataCollatorWithPadding`) e `truncation` estão coerentes com o p95 informado.\n2. Avaliar taxa de aprendizado, número de épocas, warmup e métrica usada em `load_best_model_at_end`.\n3. Apontar riscos de sobreajuste ou desbalanceamento e como medir se o encoder realmente venceu minha linha de base TF-IDF.\n\nRegras:\n- Não sugira prompts de LLM nem arquitetura de chat; o foco é um classificador encoder supervisionado.\n- Indique como reproduzir o experimento em CPU ou GPU gratuita de baixa memória (lote pequeno com acumulação de gradientes).",
    },
    challenge:
      "Compare no mesmo conjunto de validação de laudos sintéticos da Rede Serra Clara (com paráfrases e sinônimos que desafiam o léxico) duas estratégias usando Hugging Face: (1) extração de embeddings congelados de um encoder compacto em português seguida de regressão logística, e (2) ajuste fino supervisionado completo com `AutoModelForSequenceClassification` e `DataCollatorWithPadding`. Compare ambas contra o pipeline TF-IDF do tópico anterior em uma tabela com F1 macro, erro de calibração (Brier ou log-loss) e tempo médio de inferência por 100 documentos em CPU.",
    mastery: [
      "Audita tokenização por subpalavras, máscaras de atenção e taxa de truncamento antes de iniciar o ajuste fino.",
      "Executa ajuste fino supervisionado de um encoder pré-treinado com taxa de aprendizado baixa, warmup e seleção do melhor checkpoint na validação.",
      "Sabe quando extrair embeddings congelados para um modelo tabular em vez de ajustar todos os pesos do Transformer.",
      "Decide entre TF-IDF e encoder pré-treinado comparando ganho estatístico de métrica contra latência e custo operacional.",
    ],
    selfCheck: [
      {
        question:
          "Por que aplicar preenchimento fixo até `max_length=512` em todo o conjunto desperdiça muito tempo quando grande parte dos laudos tem cerca de 40 tokens?",
        answer:
          "O custo da autoatenção cresce quadraticamente com o comprimento da sequência. Preencher todos os exemplos até 512 desperdiça computação em tokens de padding; usar preenchimento dinâmico por lote (`DataCollatorWithPadding`) limita cada lote ao tamanho do maior exemplo daquele lote.",
      },
      {
        question:
          "Na rotulagem de entidades (NER), por que os subtokens adicionais de uma mesma palavra recebem o rótulo `-100` no PyTorch?",
        answer:
          "O tokenizador pode dividir uma palavra única em vários subtokens. O valor `-100` é o índice ignorado por padrão pela `CrossEntropyLoss` do PyTorch, garantindo que a perda conte cada palavra uma única vez ou apenas nas posições alinhadas ao esquema de anotação.",
      },
      {
        question:
          "Se um encoder pré-treinado eleva o F1 de 0,88 para 0,89 em relação ao TF-IDF, mas aumenta a latência de 1 ms para 60 ms por texto, você deve colocá-lo em produção automaticamente?",
        answer:
          "Não automaticamente. É preciso verificar primeiro se a diferença de 0,01 é estatisticamente consistente fora do ruído da amostra e, em seguida, se o ganho operacional desse 1 ponto percentual justifica o custo de servidor, memória e manutenção do modelo maior.",
      },
    ],
  }),
];
