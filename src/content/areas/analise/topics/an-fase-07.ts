import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AN_FASE_07: Topic[] = [
  defineTopic("an-python-para-quem-vem-da-planilha", {
    summary:
      "Python do zero com a fórmula de planilha ao lado: valor com nome, texto, número e data, lista como coluna, dicionário como linha, repetição, decisão, função, leitura de um arquivo CSV e a mensagem de erro lida de baixo para cima.",
    why: "A planilha resolve até o dia em que a mesma limpeza precisa ser refeita todo mês, em três arquivos, na mesma ordem e sem esquecer um passo. Um programa guarda os passos por escrito e os repete. Quem já pensa em linha, coluna e condição não parte do zero: precisa aprender como isso se escreve e o que o Python faz de diferente, sobretudo com texto, data e vazio.",
    subtopics: [
      {
        id: "an-python-para-quem-vem-da-planilha--valor-com-nome",
        text: "Na planilha o valor mora numa célula, `B2`; no Python ele ganha um nome: `multa_dia = 4.5`. O `=` guarda, e não compara. Comparar é `==`. Escreva `print(multa_dia * 3)` para ver o resultado. O nome não se atualiza sozinho como fórmula: se `multa_dia` mudar depois, o que já foi calculado continua igual",
      },
      {
        id: "an-python-para-quem-vem-da-planilha--texto-numero-data",
        text: "Texto, número e data são tipos diferentes. `'3' + 4` dá `TypeError`, e `float('1.250,50')` dá erro porque o Python espera ponto decimal: troque antes, com `.replace('.', '').replace(',', '.')`. Comparar datas escritas como texto engana: `'20/03/2026' > '05/04/2026'` responde `True`",
      },
      {
        id: "an-python-para-quem-vem-da-planilha--data-de-verdade",
        text: "Com `from datetime import date, datetime` no alto do programa, o módulo faz as contas de data: `date(2026, 3, 20) - date(2026, 3, 10)` dá um intervalo, e `.days` vale 10. Para ler `02/03/2026` como 2 de março, diga o formato: `datetime.strptime(texto, '%d/%m/%Y').date()`. O equivalente na planilha é a célula já reconhecida como data",
      },
      {
        id: "an-python-para-quem-vem-da-planilha--lista-como-coluna",
        text: "Uma lista é como uma coluna: `dias = [3, 10, 7]`. `len(dias)`, `sum(dias)`, `min` e `max` fazem o papel de `CONT.NÚM`, `SOMA`, `MÍNIMO` e `MÁXIMO`. A posição começa em zero: `dias[0]` é o primeiro e `dias[3]` dá `IndexError`. Lista vazia derruba a média com `ZeroDivisionError`, então teste antes de dividir",
      },
      {
        id: "an-python-para-quem-vem-da-planilha--dicionario-como-linha",
        text: "Um dicionário é uma linha com cabeçalho: `linha = {'casa': 'Barra', 'voltou': ''}`, e `linha['casa']` lê a coluna. Pedir uma chave que não existe dá `KeyError`, o mesmo aviso de um nome de coluna digitado errado. Uma tabela pequena é uma lista de dicionários, um por empréstimo",
      },
      {
        id: "an-python-para-quem-vem-da-planilha--repetir-e-decidir",
        text: "Onde a planilha arrasta a fórmula, o programa repete: `for linha in linhas:` e, recuado, o que fazer. `if` é o `SE`: `if linha['voltou'] == '':` separa o que ainda está fora. O recuo diz o que pertence a quê, e os dois-pontos abrem o bloco. Conte com `total = total + 1` ou monte uma lista nova com `append`",
      },
      {
        id: "an-python-para-quem-vem-da-planilha--funcao-com-nome",
        text: "Função é uma fórmula com nome que você define uma vez: `def atrasou(prazo, voltou): return voltou > prazo`. Devolver no dia do prazo dá `False`, como manda a regra da rede. Teste com três casos de resposta conhecida (antes, no dia, depois) antes de aplicar em tudo",
      },
      {
        id: "an-python-para-quem-vem-da-planilha--ler-um-csv",
        text: "Com `import csv` no alto do programa, `with open('emprestimo.csv', encoding='utf-8-sig', newline='') as f:` abre o arquivo (o `-sig` descarta a marca invisível que o Excel põe no começo, e não atrapalha quando ela não existe), e `csv.DictReader(f, delimiter=';')` entrega cada linha como dicionário, sempre com texto. Célula vazia chega como `''`, e não como zero. Se o acento sair quebrado ou der `UnicodeDecodeError`, a codificação dita não é a do arquivo; o outro palpite comum é `cp1252`",
      },
      {
        id: "an-python-para-quem-vem-da-planilha--ler-o-erro",
        text: "A mensagem de erro se lê de baixo para cima: a última linha diz o tipo e o motivo; acima, o arquivo, o número da linha e o trecho, com marcas sob o ponto. Comece pelo último passo que é seu. Imprima o valor e o `type` dele logo antes da linha que quebrou. O erro que não aparece, como a data comparada como texto, é o que pede caso de teste",
      },
    ],
    tools: [
      "O Python do próprio site, que traz a biblioteca padrão",
      "Python instalado na máquina, com um editor de texto, quando quiser arquivos seus",
      "A planilha aberta ao lado, para conferir cada total",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Tutorial oficial do Python, em português",
        url: "https://docs.python.org/pt-br/3/tutorial/index.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: módulo csv",
        url: "https://docs.python.org/pt-br/3/library/csv.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "pandas: comparação com planilhas",
        url: "https://pandas.pydata.org/docs/getting_started/comparison/comparison_with_spreadsheets.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça tradução de uma fórmula por vez e explicação linha a linha, e rode cada trecho com um caso cuja resposta você calculou à mão. Cole só nomes de coluna e linhas inventadas. Quando der erro, leia a última linha antes de colar no assistente.",
      prompt:
        "Sou de planilha e estou aprendendo Python só com a biblioteca padrão.\n\nO que faço hoje na planilha: [fórmula ou passos]\nColunas e três linhas inventadas: [cole]\n\nTraduza um passo de cada vez, com a fórmula de planilha ao lado do trecho em Python. Antes de mostrar cada trecho, pergunte o que eu acho que ele vai imprimir. Avise onde o Python se comporta de outro jeito com texto, data e vazio. Não use pandas nem pacote que precise ser instalado à parte.",
    },
    challenge:
      "Com um CSV inventado de vinte empréstimos, escreva um programa que conte os ainda fora, some os dias de atraso dos devolvidos por casa e liste os vencidos até 2026-04-01. Refaça as três contas na planilha. Entregue o arquivo, o programa, os três casos de teste da função de atraso e uma mensagem de erro que você provocou e explicou.",
    mastery: [
      "Converte texto em número e em data antes de calcular.",
      "Percorre uma tabela como lista de dicionários e confere o total na planilha.",
      "Escreve uma função e a testa no limite do prazo.",
      "Acha a linha do próprio programa numa mensagem de erro e explica o motivo.",
    ],
    selfCheck: [
      {
        question: "`max(['9', '10', '2'])` devolve `'9'`. Por quê, e como obter 10?",
        answer:
          "Porque os três são textos, comparados caractere a caractere da esquerda para a direita, e '9' vem depois de '1'. Converta antes: `max(int(x) for x in valores)` devolve 10. É o mesmo problema de uma coluna importada como texto na planilha, em que a ordenação põe 10 antes de 2.",
      },
      {
        question: "O que acontece com um empréstimo ainda não devolvido numa conta de atraso?",
        answer:
          "No arquivo, `voltou` chega como texto vazio. Tentar lê-lo como data dá erro, e tratá-lo como zero inventaria uma devolução. O programa precisa testar o vazio primeiro e decidir: fica de fora da taxa dos devolvidos e entra na lista dos que ainda estão fora, comparado com a data de hoje do exemplo.",
      },
    ],
  }),
  defineTopic("an-caderno-que-roda-de-novo", {
    summary:
      "Fazer um caderno que outra pessoa roda do começo ao fim: células em ordem, reiniciar e rodar tudo, ambiente próprio, versões anotadas, semente, caminhos relativos e saída sem dado pessoal.",
    why: "O caderno funciona na sua tela porque a memória guarda variáveis criadas por células que você apagou, reordenou ou rodou duas vezes. No dia seguinte, ou na máquina da colega, a mesma sequência para num erro, ou pior, roda e dá outro número. Como o resultado vai para uma decisão, ele precisa poder ser refeito a partir do arquivo, sem a sua memória.",
    subtopics: [
      {
        id: "an-caderno-que-roda-de-novo--celulas",
        text: "O caderno alterna células de código e de texto. A de texto diz a pergunta, de onde veio o dado e o que o número seguinte significa; a de código calcula. A saída fica guardada junto. Uma célula longa que faz tudo esconde onde errou: divida por passo, com um resultado visível em cada um",
      },
      {
        id: "an-caderno-que-roda-de-novo--ordem-de-execucao",
        text: "O número entre colchetes ao lado da célula é a ordem em que rodou, e não a posição na página. Se a célula de cima usa `dias` e `dias` só é criada embaixo, funciona enquanto a memória lembra e dá `NameError` numa execução limpa. Números fora de sequência são o aviso",
      },
      {
        id: "an-caderno-que-roda-de-novo--reiniciar-e-rodar-tudo",
        text: "Antes de acreditar num resultado ou entregar, reinicie o kernel (o processo que guarda as variáveis) e rode tudo, de cima para baixo. Fora da tela, `jupyter nbconvert --to notebook --execute --inplace analise.ipynb` faz o mesmo e para no primeiro erro. Leia os números de novo depois: eles podem ter mudado",
      },
      {
        id: "an-caderno-que-roda-de-novo--pasta-com-ambiente",
        text: "Dê uma pasta ao trabalho e um ambiente virtual a ela: `python3 -m venv .venv` no Linux e no macOS (no Debian e no Ubuntu, instale antes `python3-venv`) ou `python -m venv .venv` no Windows, ativar com `source .venv/bin/activate` (Linux e macOS) ou `.venv\\Scripts\\Activate.ps1` (PowerShell, que pode pedir ajuste da política de execução) e instalar, já com o ambiente ativo, em que `python` vale nos três, com `python -m pip install jupyterlab pandas matplotlib duckdb`. Abra com `jupyter lab`; a primeira célula do caderno traz os pacotes: `import pandas as pd`, `import matplotlib.pyplot as plt`, `import duckdb`",
      },
      {
        id: "an-caderno-que-roda-de-novo--versoes-anotadas",
        text: "Grave o que foi instalado: `python -m pip freeze > requirements.txt`. No Windows PowerShell 5.1 o `>` grava em UTF-16; use `python -m pip freeze | Set-Content -Encoding utf8 requirements.txt`. Mostre também `pd.__version__` numa célula, porque o comportamento muda entre versões e quem lê precisa saber com qual você rodou",
      },
      {
        id: "an-caderno-que-roda-de-novo--semente-e-caminho",
        text: "Sorteio sem semente dá outro resultado a cada execução: fixe `random.seed(7)` (com `import random`) ou `df.sample(5, random_state=7)` e diga o número. Caminho como `C:/Users/...` ou `/home/...` só existe na sua máquina: guarde o dado numa subpasta e leia `dados/emprestimo.csv`, relativo à pasta do caderno",
      },
      {
        id: "an-caderno-que-roda-de-novo--saida-com-dado-pessoal",
        text: "A saída impressa viaja dentro do arquivo `.ipynb`: um `head()` com nomes e telefones vai junto para o e-mail e para o repositório. Mostre contagens e colunas sem identificação. Antes de compartilhar, `jupyter nbconvert --clear-output --inplace analise.ipynb` apaga as saídas; o que já foi enviado não volta",
      },
      {
        id: "an-caderno-que-roda-de-novo--onde-rodar",
        text: "pandas não carrega no Python deste site, então pratique no Jupyter da sua máquina ou no Colab, no navegador. No Colab, a máquina é apagada depois de um tempo parada, os recursos não são garantidos e a versão do pandas pode ser outra: confira com `pd.__version__` e não envie dado real de pessoas",
      },
    ],
    tools: [
      "JupyterLab, num ambiente virtual da pasta do trabalho",
      "Colab, no navegador, para quem não pode instalar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Project Jupyter: instalação",
        url: "https://jupyter.org/install",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "JupyterLab: documentação",
        url: "https://jupyterlab.readthedocs.io/en/stable/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python: ambientes virtuais",
        url: "https://docs.python.org/pt-br/3/library/venv.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Colab: perguntas frequentes",
        url: "https://research.google.com/colaboratory/faq.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente um roteiro de revisão do caderno e passe você pelo reiniciar e rodar tudo, que é a prova que ele não dá. Ao colar erro, apague caminhos com seu nome e qualquer linha de dado.",
      prompt:
        "Meu caderno dá um resultado agora e pode não dar de novo.\n\nLista das células em ordem, com o número de execução ao lado e o que cada uma faz: [descreva]\nAmbiente: [sistema, como instalei]\n\nAponte células que dependem de outra posterior, sorteios sem semente, caminhos que só existem na minha máquina, arquivos que o caderno altera e que uma segunda execução leria alterados, e saídas que podem expor pessoas. Para cada um, diga como confirmar antes de mudar.",
    },
    challenge:
      "Escreva um caderno de cinco células que leia um CSV inventado, faça um sorteio e uma conta. Embaralhe a ordem de propósito e veja o erro numa execução limpa. Conserte, crie o ambiente, grave as versões, limpe as saídas e peça a alguém para rodar a partir da pasta compactada. Entregue a pasta e o relato do que a pessoa precisou perguntar.",
    mastery: [
      "Reinicia e roda tudo antes de citar um número do caderno.",
      "Monta um ambiente virtual e anota as versões usadas.",
      "Torna repetível um resultado que depende de sorteio.",
      "Remove saídas e caminhos pessoais antes de compartilhar.",
    ],
    selfCheck: [
      {
        question: "A conta deu 13 ontem e 26 hoje, sem o arquivo mudar. O que suspeitar?",
        answer:
          "Uma célula rodada duas vezes que acumula, como uma que soma a um total já existente ou acrescenta linhas a uma tabela na memória; ou um sorteio sem semente; ou uma célula antiga apagada cujo efeito permanecia. Reiniciar e rodar tudo separa as hipóteses: se o número voltar e se mantiver, o problema era o estado da memória.",
      },
      {
        question: "Apagar a saída na tela antes de enviar o arquivo basta?",
        answer:
          "Apagar e salvar remove a saída daquele arquivo, mas não de cópias já enviadas, do histórico de um repositório nem dos arquivos de dados que acompanham a pasta. Confira o que vai no pacote, prefira resultados agregados desde o começo e trate qualquer envio de dado pessoal como algo que não se desfaz.",
      },
    ],
  }),
  defineTopic("an-tabela-em-pandas", {
    summary:
      "Abrir um CSV brasileiro dizendo separador, decimal, data e tipo, olhar antes de calcular, escolher linhas e colunas com loc, criar colunas, entender por que alterar um recorte não altera o original, tratar vazio e guardar.",
    why: "O pandas abre quase qualquer arquivo sem reclamar e devolve algo com cara de certo: o código `007` virou 7, o valor `1.250,50` virou texto e 2 de março virou 3 de fevereiro. Nada disso dá erro. Quem declara como o arquivo é escrito e confere o resultado da leitura evita calcular sobre uma tabela que já nasceu torta.",
    subtopics: [
      {
        id: "an-tabela-em-pandas--abrir-dizendo-como",
        text: "Num CSV brasileiro, declare: `pd.read_csv('catalogo.csv', sep=';', decimal=',', thousands='.', encoding='utf-8')`. Sem `decimal` e `thousands`, a coluna com `1.250,50` fica como texto. Se vier `UnicodeDecodeError`, o arquivo está em outra codificação, como `cp1252`",
      },
      {
        id: "an-tabela-em-pandas--codigo-e-data",
        text: "Código é texto: `dtype={'codigo': 'str'}` preserva `007`; sem isso ele vira o número 7. Data pede formato: `parse_dates=['saiu', 'prazo', 'voltou'], date_format='%d/%m/%Y'`, e `df.dtypes` tem de mostrar `datetime64` nas três. Uma só data impossível deixa a coluna inteira como texto, sem erro, e `voltou > prazo` pode então ler esse texto com o mês antes do dia. Para achá-la, leia como texto, converta com `pd.to_datetime(..., format='%d/%m/%Y', errors='coerce')`, que a troca por `NaT`, e compare os preenchidos antes e depois: não calcule enquanto diferirem. Sem formato, `pd.to_datetime('02/03/2026')` devolve 3 de fevereiro, calado",
      },
      {
        id: "an-tabela-em-pandas--olhar-antes",
        text: "Antes de qualquer conta: `df.shape` (linhas e colunas), `df.head()`, `df.info()` (tipo e preenchidos de cada coluna), `df.isna().sum()` (vazios) e `df['casa'].value_counts()` (grafias diferentes aparecem aqui). Compare o número de linhas com o do arquivo aberto na planilha",
      },
      {
        id: "an-tabela-em-pandas--loc",
        text: "`df.loc[linhas, colunas]` escolhe os dois de uma vez: `df.loc[df['casa'] == 'Barra', ['id', 'ferramenta']]`. Para duas condições, use `&` ou `|` com parênteses em cada uma; `and` dá `ValueError`, porque a comparação é uma coluna inteira de verdadeiro e falso, e não um só valor",
      },
      {
        id: "an-tabela-em-pandas--coluna-nova",
        text: "A conta vale para a coluna toda: `df['dias_atraso'] = (df['voltou'] - df['prazo']).dt.days.clip(lower=0)`, sem repetição escrita. Quem não voltou fica `NaN`, e não zero. Já `df['voltou'] > df['prazo']` dá `False` para quem não voltou e onde `prazo` está vazio: calcule a taxa só com as duas datas preenchidas, senão essas linhas entram como pontuais",
      },
      {
        id: "an-tabela-em-pandas--recorte-nao-altera",
        text: "`df[df['casa'] == 'Barra']['casa'] = 'BARRA'` não muda nada em `df`: desde o pandas 3, todo recorte se comporta como cópia, e essa escrita encadeada solta o aviso `ChainedAssignmentError`. Para alterar o original, faça num passo: `df.loc[df['casa'] == 'Barra', 'casa'] = 'BARRA'`. Guardar o recorte num nome e alterá-lo mexe só nele",
      },
      {
        id: "an-tabela-em-pandas--vazio",
        text: "Vazio em número é `NaN`, em data é `NaT`, e os dois se procuram com `isna()`: `df['voltou'] == None` não acha nada. Somas e médias pulam os vazios sem avisar, então diga sobre quantas linhas a média foi feita. Preencher com zero usando `fillna(0)` é uma decisão de significado, a justificar",
      },
      {
        id: "an-tabela-em-pandas--tipo-str",
        text: "No pandas 3, coluna de texto tem o tipo `str`, e não mais `object`. Ela só aceita texto ou vazio: escrever o número 3 numa posição dá `TypeError`. Código antigo que testava `dtype == object` para achar texto deixa de achar. Vazio em coluna `str` aparece como `NaN`",
      },
      {
        id: "an-tabela-em-pandas--ordenar-e-guardar",
        text: "`df.sort_values(['casa', 'saiu'], ascending=[True, False])` devolve uma tabela ordenada nova; guarde o resultado num nome. Para gravar: `df.to_csv('limpo.csv', index=False, sep=';', decimal=',', date_format='%d/%m/%Y')`. Sem `index=False` entra uma coluna de números que ninguém pediu. Nunca grave por cima do arquivo original",
      },
    ],
    tools: [
      "pandas 3 num caderno do Jupyter ou do Colab",
      "A planilha, para conferir número de linhas e um total",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "pandas: introdução em dez minutos",
        url: "https://pandas.pydata.org/docs/user_guide/10min.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas: ler e gravar arquivos",
        url: "https://pandas.pydata.org/docs/user_guide/io.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas: escolher linhas e colunas",
        url: "https://pandas.pydata.org/docs/user_guide/indexing.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas: o que mudou na versão 3.0",
        url: "https://pandas.pydata.org/docs/whatsnew/v3.0.0.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Assistente treinado com material antigo ainda sugere alterar por recorte e testar `object` para texto. Diga a versão que você usa, peça o código com a leitura declarada e confira cada tipo com `df.info()`.",
      prompt:
        "Uso pandas 3. Quero abrir e preparar um CSV.\n\nCinco linhas inventadas do arquivo, exatamente como escritas: [cole]\nSeparador, codificação e o que cada coluna significa: [descreva]\n\nEscreva a leitura declarando separador, decimal, milhar, tipos e formato de data. Depois diga quais verificações rodar e o que eu devo ver em cada uma. Não altere dados por recorte encadeado, não preencha vazio sem perguntar o que ele significa e avise se algo depende da versão.",
    },
    challenge:
      "Crie um CSV inventado com código com zero à esquerda, decimal com vírgula, datas no formato brasileiro e dois vazios. Abra sem dizer nada, anote o que veio errado, e depois abra declarando tudo. Calcule a taxa de atraso dos devolvidos e confira na planilha. Entregue o caderno com as duas leituras e a taxa nos dois lugares.",
    mastery: [
      "Declara a leitura e confere tipos, linhas e vazios antes de calcular.",
      "Seleciona e altera linhas com um único `loc`.",
      "Explica o que acontece com quem tem vazio numa comparação e numa média.",
      "Grava o resultado sem tocar no original.",
    ],
    selfCheck: [
      {
        question: "A taxa de atraso do caderno saiu menor que a da planilha. Um motivo provável?",
        answer:
          "A comparação `voltou > prazo` devolve `False` para quem ainda não voltou, porque `NaT` não é maior que nada. Se a média é feita sobre todas as linhas, os empréstimos em aberto entram no denominador como se fossem pontuais. Filtre `voltou.notna()` antes e informe separadamente quantos continuam fora. Se a diferença não sumir, confira em `df.dtypes` se `prazo` foi lido como data.",
      },
      {
        question: "Por que o código `007` precisa ser lido como texto?",
        answer:
          "Porque é um identificador, e não uma quantidade. Lido como número, perde os zeros e deixa de casar com o catálogo que o guarda como `007`, ou casa com outro item. Declare `dtype={'codigo': 'str'}` na leitura; consertar depois com preenchimento de zeros exige saber o tamanho original.",
      },
    ],
  }),
  defineTopic("an-agrupar-e-juntar-em-pandas", {
    summary:
      "Agrupar e resumir com nomes, juntar declarando a relação, achar quem ficou sem par, prever quantas linhas voltam, virar e desvirar a tabela e conferir a mesma conta em SQL.",
    why: "Juntar tabelas é onde os números se multiplicam ou somem sem aviso. Um sócio cadastrado duas vezes faz cada pedido dele aparecer duas vezes; uma casa vazia desaparece do resumo por casa. O código roda do mesmo jeito nos três casos. Prever a quantidade de linhas antes de rodar transforma essas falhas silenciosas em uma diferença que se vê.",
    subtopics: [
      {
        id: "an-agrupar-e-juntar-em-pandas--agrupar-com-nome",
        text: "`df.groupby('casa').agg(linhas=('id', 'size'), com_dias=('dias', 'count'), media=('dias', 'mean'))` devolve uma linha por casa com colunas nomeadas por você. É a tabela dinâmica escrita. Para a casa virar coluna comum em vez de índice, use `as_index=False` ou `reset_index()`",
      },
      {
        id: "an-agrupar-e-juntar-em-pandas--chave-vazia-some",
        text: "Linha com a casa vazia fica de fora do `groupby` por padrão: num exemplo de 6 pedidos, um sem casa, os grupos somam 5. Com `groupby('casa', dropna=False)` o vazio vira um grupo e somam 6. Some sempre os grupos e compare com o total de linhas",
      },
      {
        id: "an-agrupar-e-juntar-em-pandas--contar",
        text: "`size` conta linhas; `count` conta valores preenchidos de uma coluna. Numa casa com 3 pedidos e um só com `dias` preenchido, `size` dá 3, `count` dá 1 e a média é a desse único valor. Mostre as duas contagens ao lado da média, para quem lê saber que ela se apoia em um caso",
      },
      {
        id: "an-agrupar-e-juntar-em-pandas--juntar-com-relacao",
        text: "`pedidos.merge(socio, left_on='socio_id', right_on='id', how='left', validate='many_to_one', suffixes=('', '_socio'))` mantém todos os pedidos e exige que cada sócio apareça uma vez no cadastro. Se houver repetido, sai `MergeError` em vez de linhas a mais. Sem `how`, o padrão é `inner`, que descarta quem não tem par",
      },
      {
        id: "an-agrupar-e-juntar-em-pandas--quem-ficou-sem-par",
        text: "Com `indicator=True`, a coluna `_merge` diz `both` ou `left_only`: liste os pedidos cujo `socio_id` não achou cadastro. Na direção contrária, `socio.loc[~socio['id'].isin(pedidos['socio_id'])]` mostra quem nunca pediu. Atenção: no pandas, chave vazia casa com chave vazia, o que o SQL não faz",
      },
      {
        id: "an-agrupar-e-juntar-em-pandas--prever-linhas",
        text: "Antes de rodar, escreva o número esperado. Junção `left` com chave única à direita devolve exatamente as linhas da esquerda; `inner` devolve as que acharam par. No exemplo, 6 pedidos e um sem cadastro: 6 no `left` e 5 no `inner`. Com o cadastro de um sócio que fez dois pedidos duplicado, o `left` vira 8: compare `len` antes e depois",
      },
      {
        id: "an-agrupar-e-juntar-em-pandas--virar-e-desvirar",
        text: "`pedidos.pivot_table(index='casa', columns='situacao', values='id', aggfunc='count', fill_value=0)` põe as situações em colunas; `margins=True` acrescenta totais. Sem `fill_value`, combinação sem caso vira `NaN`. `reset_index().melt(id_vars='casa', value_name='n')` faz o caminho de volta, uma linha por par casa e situação",
      },
      {
        id: "an-agrupar-e-juntar-em-pandas--mesma-conta-em-sql",
        text: "Confira por outro caminho: `SELECT casa, COUNT(*) AS linhas, COUNT(dias) AS com_dias, AVG(dias) AS media FROM pedidos GROUP BY casa`. O SQL mantém o grupo do vazio, e o `groupby` não. Com o pacote `duckdb`, a consulta lê a própria tabela do pandas pelo nome da variável",
      },
      {
        id: "an-agrupar-e-juntar-em-pandas--quando-multiplica",
        text: "Há multiplicação quando a chave se repete nos dois lados, ou só no lado que você julgava único. Antes de juntar, `socio['id'].is_unique` responde. Se a repetição é legítima, como vários pagamentos por multa, resuma primeiro para uma linha por chave e só então junte, para não somar o valor da multa várias vezes",
      },
    ],
    tools: [
      "pandas, no Jupyter ou no Colab",
      "Pacote `duckdb`, para refazer a conta em SQL sobre a mesma tabela",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "pandas: agrupar",
        url: "https://pandas.pydata.org/docs/user_guide/groupby.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas: juntar e concatenar",
        url: "https://pandas.pydata.org/docs/user_guide/merging.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas: virar e desvirar tabelas",
        url: "https://pandas.pydata.org/docs/user_guide/reshaping.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas: comparação com SQL",
        url: "https://pandas.pydata.org/docs/getting_started/comparison/comparison_with_sql.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça o código junto com a previsão de linhas e a consulta que confere. Se o assistente juntar sem `validate`, acrescente você. Nomes de coluna e linhas falsas bastam para ele entender a relação.",
      prompt:
        "Preciso juntar e resumir duas tabelas em pandas 3.\n\nTabela da esquerda: [colunas, o que é uma linha, quantas linhas]\nTabela da direita: [colunas, o que é uma linha]\nPergunta: [frase]\n\nAntes do código, diga a relação esperada, quantas linhas devem sair e o que pode multiplicar ou sumir, inclusive chave vazia. Escreva o `merge` com `validate` e `indicator`, o agrupamento com nomes e uma consulta SQL que dê o mesmo resultado. Se algo depender de eu olhar o dado, mande olhar.",
    },
    challenge:
      "Invente 30 pedidos e 10 sócios, com um sócio duplicado, um pedido sem sócio no cadastro e um pedido sem casa. Escreva as previsões de linhas, junte com e sem `validate`, resolva a duplicata e produza a tabela casa por situação com totais. Entregue o caderno, as previsões, os valores obtidos e a consulta que confere.",
    mastery: [
      "Prevê o número de linhas de uma junção e compara com o obtido.",
      "Lista o que ficou sem par nos dois lados.",
      "Distingue contagem de linhas de contagem de preenchidos.",
      "Confere um resumo do pandas com uma consulta e explica a diferença do vazio.",
    ],
    selfCheck: [
      {
        question: "O total por casa soma 5, e a tabela tem 6 linhas. O que houve?",
        answer:
          "Provavelmente uma linha tem a casa vazia e o `groupby` a excluiu, que é o comportamento padrão. Confirme com `df['casa'].isna().sum()` e agrupe com `dropna=False` para mostrar o vazio como grupo próprio. Depois decida, com quem conhece o dado, de que casa é aquele pedido ou se fica marcado como sem casa.",
      },
      {
        question: "Para que serve `validate='many_to_one'` se o resultado parece certo sem ele?",
        answer:
          "Ele transforma uma suposição em conferência. Hoje o cadastro pode não ter repetidos; no mês que vem alguém cadastra a mesma pessoa duas vezes e as somas crescem sem que nada acuse. Com a declaração, o programa para na junção e aponta que a chave da direita deixou de ser única.",
      },
    ],
  }),
  defineTopic("an-datas-e-periodos-em-pandas", {
    summary:
      "Trabalhar com tempo sem inventar nem esconder dias: formato declarado, dia sem linha, resumo por semana e mês, média móvel e suas pontas, comparação com o ano anterior, fuso e virada de ano.",
    why: "O dia em que nada aconteceu não tem linha no arquivo, e o resumo por dia do pandas o preenche com zero sem perguntar. Se o zero era falta de registro, a média cai e alguém vê uma queda que não houve. Semana que começa no domingo, registro em outro fuso e o último mês pela metade pregam peças parecidas, todas sem mensagem de erro.",
    subtopics: [
      {
        id: "an-datas-e-periodos-em-pandas--formato-dito",
        text: "`pd.to_datetime(serie, format='%d/%m/%Y')` falha alto quando o texto não segue o formato, o que é bom. Com `format='%m/%d/%Y'`, o dia 13 estoura com `ValueError`. O perigo é o dia até 12 sem formato declarado, lido como mês. Depois de converter, olhe `min()` e `max()`: ano 1900 ou data no futuro aparecem ali",
      },
      {
        id: "an-datas-e-periodos-em-pandas--dia-que-falta",
        text: "Com contagens em 02, 03 e 05 de março, `serie.resample('D').sum()` cria o dia 04 valendo 0; `sum(min_count=1)` o deixa vazio, assim como `asfreq('D')`. A escolha depende do que aconteceu: casa fechada ou sem pedido é zero; planilha que não chegou é ausência. Pergunte antes de preencher",
      },
      {
        id: "an-datas-e-periodos-em-pandas--semana",
        text: "`resample('W')` fecha semanas no domingo e rotula cada uma com esse domingo. Para semana de segunda a domingo, rotulada pela segunda, use `resample('W-MON', label='left', closed='left')`. Diga no gráfico qual é, e não compare a semana em curso com uma completa",
      },
      {
        id: "an-datas-e-periodos-em-pandas--mes",
        text: "`resample('MS')` rotula o mês pelo primeiro dia e `resample('ME')` pelo último; os totais são os mesmos. Para o mês pela metade, compare o mesmo trecho: os primeiros dias de abril contra os primeiros dias de março, com o número de dias escrito no título",
      },
      {
        id: "an-datas-e-periodos-em-pandas--media-movel",
        text: "`serie.rolling(7).mean()` conta sete linhas, e não sete dias: com dias faltando, a janela se estica no calendário. Complete os dias antes, ou use `rolling('7D')`, que olha o tempo e nas primeiras datas usa o que houver. Com `rolling(7)`, as seis primeiras posições ficam vazias; com `center=True`, o vazio se divide entre as duas pontas. Num calendário completado com vazios, a janela que pega um buraco também fica vazia; `rolling(7, min_periods=5)` aceita cinco dias preenchidos, e o gráfico diz o mínimo usado",
      },
      {
        id: "an-datas-e-periodos-em-pandas--ano-anterior",
        text: "Numa série mensal sem buracos, `serie.shift(12)` traz o mesmo mês do ano anterior e `serie / serie.shift(12) - 1` dá a variação. Se faltar um mês, o deslocamento passa a apontar para o mês errado: complete o índice antes, e deixe vazio o que não existe",
      },
      {
        id: "an-datas-e-periodos-em-pandas--fuso",
        text: "Sistema que grava em UTC registra 01h30 de 1º de março para algo que, em Brasília, foi às 22h30 de 28 de fevereiro. Converta antes de extrair dia ou mês: `serie.dt.tz_convert('America/Sao_Paulo')`. Data e hora sem fuso pedem `serie.dt.tz_localize('America/Sao_Paulo')`, que declara onde foram anotadas e não muda o relógio",
      },
      {
        id: "an-datas-e-periodos-em-pandas--virada-de-ano",
        text: "A semana 1 do padrão ISO nem sempre começa em 1º de janeiro: `date(2027, 1, 1).isocalendar()` diz semana 53 de 2026. Agrupar só pelo número da semana mistura anos. Use o par ano ISO e semana, ou a data da segunda-feira, e confira dezembro e janeiro no resumo",
      },
    ],
    tools: [
      "pandas, no Jupyter ou no Colab",
      "Um calendário na parede ou no celular, para conferir o dia da semana dos casos de teste",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "pandas: séries temporais",
        url: "https://pandas.pydata.org/docs/user_guide/timeseries.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python: módulo datetime",
        url: "https://docs.python.org/pt-br/3/library/datetime.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "NIST: média móvel",
        url: "https://www.itl.nist.gov/div898/handbook/pmc/section4/pmc42.htm",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Invente uma série de dez dias com um buraco, um fim de mês e uma virada de ano e peça ao assistente o resultado esperado antes do código. Rode e compare: onde divergirem, a documentação decide.",
      prompt:
        "Vou resumir uma série no tempo em pandas 3.\n\nO que cada linha registra, em que fuso e com que formato de data: [descreva]\nDias sem linha significam: [não houve, não sei, depende]\nResumo que preciso: [dia, semana que começa em tal dia, mês, média móvel, ano anterior]\n\nEscreva o código e uma série de teste inventada com buraco, fim de mês e virada de ano, com o resultado que você espera em cada ponto. Diga onde o pandas preenche ou pula valores sozinho.",
    },
    challenge:
      "Invente dois meses de pedidos com três dias sem registro, um deles por casa fechada e dois por planilha perdida. Produza a contagem diária, a semanal de segunda a domingo e a média móvel de sete dias, tratando os dois tipos de buraco de modo diferente. Entregue o caderno, os gráficos e a nota que explica cada vazio.",
    mastery: [
      "Separa zero de ausência antes de resumir por período.",
      "Declara em que dia a semana começa e confere o rótulo.",
      "Explica por que a janela por linhas e a janela por tempo diferem.",
      "Converte o fuso antes de extrair o dia.",
    ],
    selfCheck: [
      {
        question:
          "A média móvel de sete dias subiu justo num período com planilhas perdidas e sem linhas. Por quê?",
        answer:
          "`rolling(7)` pega as sete últimas linhas. Sem as linhas dos dias perdidos, a janela alcança dias mais antigos e passa a representar um intervalo maior que uma semana, possivelmente de uma época mais movimentada. Complete o calendário, marque os dias perdidos como vazios e decida quantos valores a janela exige.",
      },
      {
        question: "Quando preencher com zero um dia sem linha é correto?",
        answer:
          "Quando há evidência de que o registro estava funcionando e nada aconteceu, como um dia de casa aberta sem pedidos confirmado por quem atende. Se o arquivo não chegou ou o sistema esteve fora, o valor é desconhecido e deve ficar vazio, com a ocorrência anotada no relatório.",
      },
    ],
  }),
  defineTopic("an-grafico-por-codigo", {
    summary:
      "Desenhar com Matplotlib a figura do relatório: figura e eixos, barra, linha, ponto e histograma, título, unidade e fonte, destaque, mesma escala, tamanho para documento, função com o estilo da casa e o dado salvo junto.",
    why: "O gráfico feito à mão na planilha sai diferente a cada mês: cor, ordem, eixo, título esquecido. Refazer quinze figuras por causa de um dado corrigido toma uma tarde. Escrito como função, o gráfico repete as mesmas decisões, aceita o dado novo e pode ser revisado como qualquer texto. A escolha da forma continua sendo sua; o código só executa.",
    subtopics: [
      {
        id: "an-grafico-por-codigo--figura-e-eixos",
        text: "`fig, ax = plt.subplots(figsize=(6.4, 3.6), layout='constrained')` cria a folha (`fig`) e um quadro (`ax`). Os comandos vão no `ax`: `ax.set_title`, `ax.set_xlabel`. Misturar essa forma com `plt.title` em figuras com vários quadros põe o título no lugar errado. Feche com `plt.close(fig)` quando gerar muitas",
      },
      {
        id: "an-grafico-por-codigo--formas",
        text: "`ax.barh(casas, recusas)` para comparar categorias deitadas, `ax.plot(meses, valores, marker='o')` para acompanhar, `ax.scatter(x, y)` para relacionar e `ax.hist(dias, bins=10)` para ver a distribuição. Em barra deitada, `ax.invert_yaxis()` põe a primeira categoria no alto. Em histograma, teste mais de um número de faixas",
      },
      {
        id: "an-grafico-por-codigo--titulo-unidade-fonte",
        text: "`ax.set_title('Centro concentra as recusas do ano', loc='left')`, `ax.set_xlabel('pedidos recusados')` e `fig.supxlabel('Dado inventado. Ano de 2025.', fontsize=8, x=0.01, ha='left')` deixam a conclusão, a unidade e a origem dentro da imagem. `ax.bar_label(barras, padding=3)` escreve o valor em cada barra",
      },
      {
        id: "an-grafico-por-codigo--destaque-e-limpeza",
        text: "Monte a lista de cores a partir do dado: `['tab:blue' if c == destaque else 'lightgray' for c in casas]`. Tire as bordas que não informam com `ax.spines[['top', 'right']].set_visible(False)`. O nome no eixo já identifica a casa, então o destaque não depende só da cor. Em barra, mantenha o zero: `ax.set_xlim(0, limite)`",
      },
      {
        id: "an-grafico-por-codigo--mesma-escala",
        text: "`fig, axs = plt.subplots(1, 3, sharey=True)` faz três quadros com o mesmo eixo vertical, um por casa. Sem isso cada um ajusta o próprio limite e o menor parece tão alto quanto o maior. Entre figuras separadas, passe o mesmo limite como parâmetro, calculado sobre o dado todo",
      },
      {
        id: "an-grafico-por-codigo--tamanho-e-nitidez",
        text: "`figsize` é em polegadas e `dpi` em pontos por polegada: 6,4 por 3,6 a 200 gera uma imagem de 1280 por 720 pontos. Desenhe no tamanho em que será vista, em vez de esticar depois, porque a letra estica junto. `fig.savefig('recusas.png', dpi=200)` para documento; SVG quando precisar ampliar",
      },
      {
        id: "an-grafico-por-codigo--funcao-da-casa",
        text: "Junte as decisões numa função: `barras(tabela, titulo, fonte, destaque, arquivo, limite)`. Ordene a tabela dentro dela, fixe cores e tamanho e devolva o caminho do arquivo. O mês seguinte vira uma chamada. Quando a função acumular exceções, é sinal de que são dois gráficos diferentes",
      },
      {
        id: "an-grafico-por-codigo--dado-ao-lado",
        text: "Grave a tabela desenhada com o mesmo nome da figura: `tabela.to_csv(Path(arquivo).with_suffix('.csv'), index=False)`, com `from pathlib import Path`. Quem contesta uma barra abre o número; quem precisa de texto alternativo e de tabela acessível já os tem. Se o dado for por pessoa, grave só o resumo",
      },
    ],
    tools: [
      "Matplotlib, no Jupyter ou no Colab, que roda na sua máquina e não neste site",
      "pandas, para preparar a tabela antes de desenhar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Matplotlib: guia de início",
        url: "https://matplotlib.org/stable/users/explain/quick_start.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Matplotlib: galeria de exemplos",
        url: "https://matplotlib.org/stable/gallery/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas: estilizar tabelas",
        url: "https://pandas.pydata.org/docs/user_guide/style.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva o gráfico que você já escolheu no papel e peça o código. Rode, olhe a imagem salva no tamanho real e peça ajustes um a um. Confira que os valores desenhados são os da tabela: código que roda pode plotar a coluna errada.",
      prompt:
        "Escreva uma função em Matplotlib para um gráfico que já decidi.\n\nForma: [barra deitada, linha, ponto ou histograma]\nColunas da tabela, com três linhas inventadas: [cole]\nTítulo que afirma, unidade e fonte: [textos]\nDestaque: [qual categoria]\nOnde será colado e largura: [documento, mensagem]\n\nUse a forma com `fig, ax`, comece barra em zero, não dependa só de cor e grave a tabela ao lado da imagem. Explique cada linha que toma uma decisão visual no desenho.",
    },
    challenge:
      "Transforme o gráfico reformado da fase de visualização numa função e gere a versão de fevereiro, a de março e um quadro por casa na mesma escala. Corrija um valor no dado e rode de novo. Entregue o código, as imagens, os CSV que as acompanham e uma lista das decisões que a função fixa.",
    mastery: [
      "Gera a mesma figura a partir de um dado novo sem editar nada à mão.",
      "Põe título, unidade e fonte dentro da imagem.",
      "Mantém a escala entre quadros que se comparam.",
      "Entrega a tabela desenhada junto da figura.",
    ],
    selfCheck: [
      {
        question:
          "Três figuras, uma por casa, parecem mostrar movimento igual. Os totais são 80, 35 e 8. O que houve?",
        answer:
          "Cada figura ajustou o eixo ao próprio máximo, e as barras maiores de cada uma ocupam o mesmo espaço. Calcule o limite sobre as três casas e passe o mesmo valor, ou desenhe os três quadros numa figura com eixo compartilhado. A casa pequena vai parecer pequena, que é o que os números dizem.",
      },
      {
        question: "Por que gravar o CSV junto, se a imagem já mostra os valores?",
        answer:
          "Porque a imagem não se soma, não se filtra e não é lida por quem usa leitor de tela. O arquivo ao lado permite conferir um número contestado, montar a tabela acessível no documento e saber exatamente o que foi desenhado naquele mês, mesmo que a origem mude depois.",
      },
    ],
  }),
  defineTopic("an-relatorio-que-se-refaz", {
    summary:
      "Um comando que recebe o mês, lê a pasta de entrada, confere o dado, para com mensagem clara quando algo está errado e escreve o relatório numa pasta de saída, sem mudar os meses anteriores.",
    why: "O fechamento feito à mão depende de lembrar quinze passos, e o erro aparece depois de enviado. Um programa não esquece passo, mas executa com a mesma calma sobre um arquivo pela metade. A conferência que trava é o que separa automatizar o relatório de automatizar o erro: sem número confiável, é melhor não sair relatório nenhum.",
    subtopics: [
      {
        id: "an-relatorio-que-se-refaz--pastas",
        text: "Três lugares: `entrada/` (arquivos recebidos, que o programa nunca altera), `saida/AAAA-MM/` (o que ele gera) e o código. Nada digitado à mão na saída. Ache as pastas a partir do próprio arquivo, com `from pathlib import Path` e `RAIZ = Path(__file__).resolve().parent`, para o comando funcionar chamado de qualquer lugar",
      },
      {
        id: "an-relatorio-que-se-refaz--mes-como-parametro",
        text: "Com `import argparse` e `ap = argparse.ArgumentParser()`, a linha `ap.add_argument('--mes', required=True)` faz o comando ser `python relatorio.py --mes 2026-03`; sem o mês ele mostra o uso e para. Converta com `pd.Period(mes, freq='M')` e filtre pela data certa (a da devolução, no caso do atraso). Não use a data de hoje para decidir o mês",
      },
      {
        id: "an-relatorio-que-se-refaz--conferencia-que-para",
        text: "Antes de calcular, leia como texto (`dtype='str'`), converta `saiu`, `prazo` e `voltou` com `pd.to_datetime(..., format='%d/%m/%Y', errors='coerce')` e verifique: colunas presentes, `id` sem repetição, as três datas como `datetime64`, nas três tantos preenchidos depois de converter quanto no texto, nenhum `prazo` vazio, volta não anterior à saída e mês com alguma saída ou devolução. `voltou` todo vazio é válido: ninguém devolveu, e a taxa sai como “sem devolução”. Falhou, com `import sys`, chame `sys.exit('relatório não gerado: ...')`, que encerra com código diferente de zero. Confira antes de criar qualquer arquivo de saída, para não deixar um relatório pela metade",
      },
      {
        id: "an-relatorio-que-se-refaz--mensagem",
        text: "A mensagem diz o que está errado, onde e quais linhas: `id repetido: [1]; devolução antes da saída: [1]`. Junte os problemas e mostre todos de uma vez, para quem corrige não descobrir um a cada tentativa. Evite despejar a tabela inteira, que pode ter dado de pessoa",
      },
      {
        id: "an-relatorio-que-se-refaz--texto-e-figura",
        text: "De caderno a relatório: leve a conta para um arquivo `.py` e grave tabela, figura e um texto com os números inseridos pelo programa. Ou mantenha um caderno e gere o documento com Quarto, que aceita parâmetros numa célula marcada como `parameters`; `jupyter nbconvert --to html --execute` executa e exporta o caderno",
      },
      {
        id: "an-relatorio-que-se-refaz--rodar-duas-vezes",
        text: "Rode duas vezes e compare os arquivos: devem ser idênticos. Diferença vem de sorteio sem semente, ordem não definida, data de geração escrita dentro do relatório ou acréscimo em arquivo existente. Grave sobrescrevendo, ordene antes de escrever e, se precisar registrar quando rodou, ponha num arquivo à parte. Figura em PNG se repete; em SVG, o Matplotlib grava a data e identificadores sorteados: use `plt.rcParams['svg.hashsalt'] = 'casa'` e `fig.savefig(arquivo, metadata={'Date': None})`",
      },
      {
        id: "an-relatorio-que-se-refaz--meses-antigos",
        text: "Gerar abril não pode mudar março. Cada mês na própria pasta, e uma conferência que refaz um mês já fechado e compara com o guardado. Se um número antigo mudar, descubra se chegou devolução atrasada, se a regra mudou ou se o programa quebrou, e diga isso a quem recebeu o relatório",
      },
      {
        id: "an-relatorio-que-se-refaz--coluna-mudou",
        text: "Quando a origem renomeia `voltou` para `devolvido`, o programa deve parar dizendo que falta `voltou`, e não adivinhar. Confirme com quem mantém o sistema se é só o nome ou também o significado, registre no diário de limpeza e ajuste a leitura num ponto só, um dicionário de nomes",
      },
    ],
    tools: [
      "pandas e os módulos `pathlib`, `argparse` e `sys`, na sua máquina",
      "Quarto ou nbconvert, se o relatório sair de um caderno",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python: módulo argparse",
        url: "https://docs.python.org/pt-br/3/library/argparse.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: caminhos com pathlib",
        url: "https://docs.python.org/pt-br/3/library/pathlib.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Quarto: parâmetros",
        url: "https://quarto.org/docs/computations/parameters.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "nbconvert: documentação",
        url: "https://nbconvert.readthedocs.io/en/latest/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente a lista do que pode chegar errado no arquivo e escreva uma conferência para cada item que importa. Depois plante cada defeito e veja o programa parar. Conferência que nunca falhou num teste não está provada.",
      prompt:
        "Quero um relatório mensal refeito por um comando, em Python com pandas 3.\n\nArquivos de entrada, colunas e três linhas inventadas: [cole]\nO que o relatório mostra: [números e figura]\nRegras que o dado precisa cumprir: [lista]\n\nProponha a estrutura de pastas, o parâmetro do mês e as conferências que impedem a saída, com a mensagem de cada uma. Para cada conferência, diga o defeito que eu devo plantar para testá-la. Não corrija dado sozinho dentro do programa.",
    },
    challenge:
      "Escreva o relatório mensal de atrasos da rede inventada com o mês como parâmetro. Rode duas vezes e compare a saída byte a byte; depois plante um `id` repetido, uma volta antes da saída, uma data impossível, um `prazo` vazio e uma coluna renomeada. Entregue o programa, a pasta de entrada, as saídas de dois meses e a mensagem de cada defeito, com a prova de que nada foi gravado.",
    mastery: [
      "Gera o relatório de qualquer mês com um comando e sem edição manual.",
      "Demonstra cada conferência com um defeito plantado.",
      "Obtém arquivos idênticos em duas execuções.",
      "Refaz um mês antigo e explica qualquer diferença.",
    ],
    selfCheck: [
      {
        question:
          "O programa acha três devoluções com data anterior à saída. Vale descartá-las e seguir?",
        answer:
          "Não por conta própria. Descartar muda o número sem que o leitor saiba. O programa para e lista os registros; alguém confere a origem e decide corrigir, excluir ou marcar como desconhecido. A decisão vai para o diário e, se virar regra permanente, o relatório informa quantas linhas ela afetou.",
      },
      {
        question: "Por que não escrever no relatório a data e hora em que ele foi gerado?",
        answer:
          "Pode, desde que você saiba que isso faz duas execuções diferirem e atrapalha a comparação. Uma saída é mostrar até quando vai o dado, que vem do próprio arquivo, e guardar o horário da geração num registro separado. Assim o relatório continua comparável e o leitor sabe a idade da informação.",
      },
    ],
  }),
  defineTopic("an-arquivo-grande-demais", {
    summary:
      "Lidar com arquivo que aperta a memória: medir, ler só as colunas necessárias, perguntar em SQL direto no arquivo com DuckDB, usar formato em coluna, juntar com tabela do pandas, amostrar para rascunho e saber quando pedir ajuda.",
    why: "Um arquivo de alguns milhões de linhas faz o computador simples travar na leitura, e a primeira reação é pedir máquina maior ou um sistema novo. Muitas perguntas precisam de duas colunas e de uma soma, que cabem com folga quando não se carrega tudo. Medir antes evita trocar de ferramenta por um problema que não existe, ou insistir numa que não dá conta.",
    subtopics: [
      {
        id: "an-arquivo-grande-demais--quanto-cabe",
        text: "O tamanho no disco não é o tamanho na memória: texto pode ocupar várias vezes mais. Numa medida feita aqui, um CSV inventado de 270 MB com 3 milhões de linhas levou o processo do pandas (instalado sem o `pyarrow`) a um pico perto de 600 MB. `df.memory_usage(deep=True)` estima por coluna e pode passar do total real quando há texto repetido; o monitor do sistema mostra o que o processo ocupa",
      },
      {
        id: "an-arquivo-grande-demais--so-as-colunas",
        text: "`pd.read_csv('grande.csv', usecols=['casa', 'id'])` lê só o que a pergunta usa. No mesmo arquivo, o pico caiu de cerca de 600 MB para 200 MB e a leitura, de uns 6 segundos para menos de 2. Declarar `dtype` e ler aos pedaços com `chunksize` também ajudam, somando os resultados parciais",
      },
      {
        id: "an-arquivo-grande-demais--sql-no-arquivo",
        text: "Com o pacote `duckdb`, pergunte sem carregar antes: `duckdb.sql(\"SELECT casa, COUNT(*) FROM 'grande.csv' GROUP BY casa\").df()`. Ele deduz separador e tipos, que você confere com `DESCRIBE SELECT * FROM 'grande.csv'`. Aqui a contagem levou menos de um segundo, usando vários núcleos, com pico perto de 400 MB: mais que o pandas com duas colunas",
      },
      {
        id: "an-arquivo-grande-demais--formato-em-coluna",
        text: "Parquet guarda por coluna, comprimido e com os tipos. `COPY (SELECT * FROM 'grande.csv') TO 'grande.parquet' (FORMAT parquet)` converteu os 270 MB em cerca de 29 MB, e a mesma contagem passou a levar menos de um quarto de segundo. Guarde o CSV original: o Parquet é uma cópia de trabalho. Aqui a conversão passou de 800 MB, mais que abrir tudo no pandas; com `duckdb.sql(\"SET threads=1\")` antes, ficou perto de 300 MB e levou mais tempo. O ajuste vale para a sessão: volte com `duckdb.sql(\"RESET threads\")`",
      },
      {
        id: "an-arquivo-grande-demais--juntar-com-pandas",
        text: "O DuckDB enxerga uma tabela do pandas pelo nome da variável: `FROM 'grande.csv' g JOIN casas c USING (casa)`, com `casas` criada no caderno. Agregue no SQL e traga com `.df()` só o resumo, que é pequeno. Trazer o resultado linha a linha devolve o problema da memória",
      },
      {
        id: "an-arquivo-grande-demais--amostra",
        text: "Para escrever e testar a consulta, use uma amostra com semente: `SELECT * FROM 'grande.csv' USING SAMPLE reservoir(10000 ROWS) REPEATABLE (1)`. Amostra serve para rascunho; o número entregue sai do arquivo inteiro. Grupo raro pode nem aparecer nela, então confira as categorias no total",
      },
      {
        id: "an-arquivo-grande-demais--medir-antes",
        text: "Cronometre com `time.perf_counter()` (com `import time`) e anote memória, máquina e versão. Compare a mesma pergunta nas duas formas e confira que o resultado é idêntico. Os tempos daqui valem para uma máquina de oito núcleos e não se transferem: meça na sua, mais de uma vez, porque a segunda leitura pode vir do cache",
      },
      {
        id: "an-arquivo-grande-demais--quando-chamar",
        text: "Chame a engenharia de dados quando o arquivo não couber no disco, quando várias pessoas precisarem do mesmo dado atualizado, quando a origem chegar o tempo todo ou quando a conta demorar mais que o prazo mesmo lendo o mínimo. Leve a medida: tamanho, pergunta, tempo e o que já foi tentado",
      },
    ],
    tools: [
      "pacotes `duckdb` e pandas, na sua máquina ou no Colab",
      "Monitor de recursos do sistema, para acompanhar a memória",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "DuckDB: ler CSV",
        url: "https://duckdb.org/docs/2.0/data/csv/overview.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DuckDB: ler e gravar Parquet",
        url: "https://duckdb.org/docs/2.0/data/parquet/overview.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DuckDB: cliente para Python",
        url: "https://duckdb.org/docs/2.0/clients/python/overview.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas: trabalhar com dados grandes",
        url: "https://pandas.pydata.org/docs/user_guide/scale.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Antes de aceitar uma ferramenta nova sugerida pelo assistente, peça o que medir e meça. Tempos e limites que ele citar são palpite; os seus vêm do cronômetro na sua máquina.",
      prompt:
        "Meu arquivo está pesado e quero decidir com medida.\n\nTamanho, número de linhas, colunas e tipos: [descreva]\nPergunta que preciso responder: [frase]\nMáquina: [memória, núcleos]\nO que já tentei e o que aconteceu: [erro ou tempo]\n\nPeça o que falta. Proponha, na ordem do mais simples, ler menos colunas, ler aos pedaços, consultar o arquivo com DuckDB e converter para Parquet, dizendo como comparar os resultados. Não cite tempos como se fossem os meus.",
    },
    challenge:
      "Gere com Python um CSV inventado de dois a três milhões de linhas, com semente. Responda uma pergunta por casa de três jeitos: pandas com tudo, pandas com duas colunas e DuckDB no arquivo, depois em Parquet. Entregue o gerador, a tabela de tempos e de memória da sua máquina, os quatro resultados iguais e uma conclusão sobre o que você usaria.",
    mastery: [
      "Mede tempo e memória antes de propor outra ferramenta.",
      "Lê apenas as colunas de que a pergunta precisa.",
      "Consulta um arquivo sem carregá-lo e confere o resultado.",
      "Explica quando o problema deixa de ser do caderno.",
    ],
    selfCheck: [
      {
        question: "Por que o mesmo arquivo pode caber numa consulta e não numa leitura completa?",
        answer:
          "A leitura completa cria na memória todas as colunas de todas as linhas, incluindo textos longos que a pergunta nunca usa. A consulta pode ler o necessário, agregar enquanto percorre e guardar só os totais. O resultado final tem poucas linhas, e a memória usada depende mais do que se pede que do tamanho do arquivo.",
      },
      {
        question: "Posso entregar o número calculado sobre uma amostra de 10 mil linhas?",
        answer:
          "Para um total ou uma taxa exata, não: a amostra serve para acertar a consulta. Se a amostra for mesmo a base da conclusão, o que se entrega é uma estimativa, com o tamanho dela e a folga, assunto da fase seguinte. Quando o arquivo inteiro se processa em segundos, não há por que estimar.",
      },
    ],
  }),
];
