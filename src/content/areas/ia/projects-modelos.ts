import type { Project } from "@/domain/content";
import { defineProject } from "./blueprint";

// Projetos da trilha de modelos por dentro (fases 11 a 13). Título, nível, horas e tópicos vêm do blueprint.
export const PROJECTS_MODELOS: Project[] = [
  defineProject("ia-p10-llm-pequeno-do-zero", {
    summary:
      "Um modelo de linguagem pequeno feito do zero e provado correto em cada etapa: tokenizador BPE seu, corpus com licença e registro de origem, Transformer com testes, pré-treino com a curva lida e amostras geradas. Termina num modelo de poucos milhões de parâmetros que você explica linha a linha.",
    extraTopicIds: [
      "ia-dados-de-pre-treinamento",
      "ia-pytorch-e-autograd",
      "ia-redes-neurais-e-treino",
      "ia-leis-de-escala",
    ],
    components: [
      "Python 3 com PyTorch; a versão para CPU basta",
      "Corpus com licença registrada: TinyStories (CDLA-Sharing-1.0, em inglês) ou o subconjunto em português do FineWeb2 (ODC-By, sujeito aos termos do Common Crawl)",
      "pytest, com os testes de componentes do trabalho 1 do CS336 como referência opcional; o teste do modelo inteiro supõe cabeça de saída separada do embedding",
      "Planilha ou CSV de experimentos: configuração, semente, tokens, tempo e perda",
      "GPU opcional; se alugar, ela é paga, então defina um teto e desligue no fim",
    ],
    withoutHardware:
      "Tudo cabe em CPU com modelos de poucos milhões de parâmetros e contexto de 128 a 256 tokens. Como referência, o CS336 relata 40.960.000 tokens treinados em 1 h 22 min só com a CPU de um M4 Max, chegando a perda de validação 1,80 no TinyStories. Meça a sua vazão com 50 passos antes de começar e ajuste tokens e tamanho do modelo ao tempo que você tem.",
    architecture: [
      "Tokenizador: BPE em bytes com pré-tokenização, token especial de fim de documento, arquivo de fusões versionado e testes de ida e volta.",
      "Dados: download com licença e data registradas, limpeza simples, deduplicação exata, separação da validação depois da deduplicação e ids gravados em `uint16` para leitura com `np.memmap`.",
      "Modelo: Transformer só de decodificador com RoPE, RMSNorm, SwiGLU e embedding compartilhado inicializado com desvio 0,02, configurado por arquivo e com a contagem de parâmetros conferida pela fórmula.",
      "Treino: AdamW em grupos, aquecimento com cosseno, recorte de gradiente, validação fixa, checkpoint com estado completo e registro em CSV.",
      "Avaliação: bits por byte na validação, amostras com semente fixa e comparação com as entropias de unigramas e de bigramas do corpus.",
    ],
    deliverables: [
      {
        id: "tokenizador-testado",
        text: "Tokenizador com fusões treinadas, testes de ida e volta e de token especial e uma tabela de bytes por token num texto separado.",
      },
      {
        id: "cartao-de-dados",
        text: "Cartão de dados com fonte, licença, data, filtros aplicados, documentos removidos por etapa e verificação de sobreposição entre treino e validação.",
      },
      {
        id: "modelo-com-testes",
        text: "Modelo com suíte de testes: equivalência com `F.scaled_dot_product_attention`, causalidade, RoPE, contagem de parâmetros e sobreajuste de um lote.",
      },
      {
        id: "treino-registrado",
        text: "Registro do treino com a previsão de tempo feita antes, curvas de perda, norma do gradiente e taxa, e perda de validação final em bits por byte.",
      },
      {
        id: "amostras-e-ablacao",
        text: "Cinco amostras com semente fixa e uma ablação, como treinar sem aquecimento, com o efeito medido na validação.",
      },
    ],
    proves:
      "Que você entende um modelo de linguagem por dentro: escreve cada peça, prova que está certa com testes, faz a conta de custo antes de treinar e explica a curva de perda e os dados que usou.",
    stretchGoals: [
      "Treinar 4 tamanhos e ajustar uma lei de escala que preveja um quinto modelo antes de treiná-lo.",
      "Acrescentar cache de chaves e valores na geração e medir a diferença em tokens por segundo.",
      "Fazer um SFT pequeno com perda só na resposta para o modelo seguir um formato de pergunta e resposta.",
      "Rodar o roteiro de CPU do nanochat e avaliar o modelo dele e o seu no mesmo arquivo de validação, em bits por byte; o número que o roteiro imprime vem dos dados dele e não se compara com o seu.",
    ],
    safety:
      "Use só dados com licença lida e registrada e não publique pesos treinados com dados cuja licença não permita. Não inclua dado pessoal no corpus: mascare o que restar e não divulgue amostras geradas que repitam trechos pessoais. Se alugar GPU, ela é paga: defina um teto de gasto e desligue a máquina ao terminar.",
  }),

  defineProject("ia-p11-servir-e-otimizar", {
    summary:
      "Um modelo aberto pequeno servido na sua máquina e medido de ponta a ponta: versões quantizadas comparadas em tamanho, velocidade e qualidade, teste de carga com latência e vazão, servidor protegido e uma decisão escrita com números. Em CPU com `llama.cpp` ou numa GPU modesta com vLLM.",
    extraTopicIds: ["ia-modelos-abertos-e-locais", "ia-transformer-do-zero"],
    components: [
      "Modelo pequeno de pesos abertos com licença conferida na ficha, como o SmolLM2-135M-Instruct (Apache 2.0)",
      "`llama.cpp`: `convert_hf_to_gguf.py`, `llama-quantize`, `llama-bench`, `llama-perplexity`, `llama-batched-bench` e `llama-server`",
      "vLLM com `vllm bench serve`, se houver GPU NVIDIA com capacidade de computação 7.5 ou maior",
      "40 casos de teste da sua tarefa, separados por categoria, com resposta esperada",
      "Planilha ou CSV com uma linha por variante e por rodada",
    ],
    withoutHardware:
      "O caminho principal roda em CPU com `llama.cpp`: conversão, quantização, `llama-bench`, perplexidade e teste de carga com `llama-batched-bench` ou `llama-server`. O vLLM também tem instalação para CPU, mas a documentação recomenda processador com AVX-512, e só com AVX2 o suporte é limitado. GPU alugada é paga: defina um teto de gasto e desligue a máquina no fim.",
    architecture: [
      "Referência: o modelo convertido para GGUF em bf16 a partir dos pesos originais, base de todas as comparações.",
      "Variantes: duas ou três quantizações geradas com `llama-quantize` sempre a partir da referência, nunca de um arquivo já quantizado, com os bits efetivos calculados pelo tamanho do arquivo.",
      "Qualidade em três níveis: divergência KL contra a referência, perplexidade no mesmo texto e acerto nos 40 casos, por categoria; o arquivo de base da divergência pode ocupar gigabytes, então use um texto curto.",
      "Velocidade: `llama-bench` com leitura do prompt e geração medidas à parte (`-p` e `-n`), repetições (`-r`) e saída em CSV ou JSON.",
      "Serviço: `llama-server` ou vLLM sob carga com taxa crescente, medindo TTFT, ITL e vazão; no vLLM, `vllm bench serve` com `--metric-percentiles 95,99`, porque o padrão mostra só o p99; no `llama-server`, um cliente seu que registre o tempo de cada requisição; semente trocada entre rodadas e acesso só local ou por proxy com autenticação.",
    ],
    deliverables: [
      {
        id: "tabela-de-variantes",
        text: "Tabela com tamanho, bits efetivos, tokens por segundo na leitura do prompt e na geração, divergência KL, perplexidade e acerto por categoria de cada variante.",
      },
      {
        id: "curva-de-carga",
        text: "Gráfico de vazão contra latência p95 com taxas crescentes, marcando o ponto em que a sua meta de TTFT quebra.",
      },
      {
        id: "previsao-e-medida",
        text: "Previsão do cache KV por conversa e do máximo de conversas simultâneas, ao lado do valor medido e da explicação da diferença.",
      },
      {
        id: "configuracao-segura",
        text: "Configuração do servidor com escuta só local ou atrás de proxy autenticado, chave de API e a lista das rotas que a chave não protege.",
      },
      {
        id: "decisao-escrita",
        text: "Uma página com a variante e a configuração escolhidas para um uso definido, os números que sustentam a escolha e o que faria você mudar de ideia.",
      },
    ],
    proves:
      "Que você escolhe como servir um modelo pela medida, não pelo rótulo: compara qualidade e velocidade de forma reprodutível, prevê memória e capacidade antes de testar e entrega um servidor que não fica exposto.",
    stretchGoals: [
      "Gerar uma quantização com matriz de importância (`--imatrix`) e medir se a divergência KL cai.",
      "Comparar o mesmo modelo no `llama-server` e no vLLM sob a mesma carga e explicar a diferença.",
      "Acompanhar `vllm:num_requests_waiting` e `vllm:kv_cache_usage_perc` durante o teste e relacionar com a latência.",
      "Repetir a comparação com um modelo maior e ver se a ordem das variantes se mantém.",
    ],
    safety:
      "Não exponha o servidor na internet: escute só no endereço local ou ponha um proxy com autenticação na frente. No vLLM, a chave de `--api-key` protege só rotas como as de `/v1`, e outras rotas sensíveis ficam abertas no mesmo servidor. Confira a licença do modelo antes de servi-lo a outras pessoas. GPU alugada é paga: defina um teto e desligue no fim.",
  }),
];
