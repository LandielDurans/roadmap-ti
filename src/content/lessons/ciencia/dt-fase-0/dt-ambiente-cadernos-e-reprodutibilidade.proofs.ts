import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "dt-amb-lacunas-venv": {
    accept: [{ answer: ["venv", "pip", "requirements.txt"] }],
    reject: [
      {
        why: "trocou venv por pip na criação do ambiente",
        answer: ["pip", "pip", "requirements.txt"],
      },
      {
        why: "esqueceu a extensão do arquivo requirements.txt",
        answer: ["venv", "pip", "requirements"],
      },
    ],
  },
  "dt-amb-prever-gerador": {
    accept: [{ answer: "True\nTrue" }],
    reject: [
      {
        why: "achou que random.seed global alterou g2",
        answer: "False\nFalse",
      },
      {
        why: "achou que só o primeiro sorteio bateria",
        answer: "True\nFalse",
      },
    ],
  },
  "dt-amb-py-amostra-isolada": {
    accept: [
      {
        answer: `import random

def sortear_talhoes(talhoes, k, semente):
    if k < 1 or k > len(talhoes):
        raise ValueError("tamanho invalido")
    gerador = random.Random(semente)
    return list(gerador.sample(list(talhoes), k))`,
      },
    ],
    reject: [
      {
        why: "usa random.seed global e polui o estado do módulo random",
        answer: `import random

def sortear_talhoes(talhoes, k, semente):
    if k <= 0 or k > len(talhoes):
        raise ValueError("invalido")
    random.seed(semente)
    return random.sample(talhoes, k)`,
      },
      {
        why: "não valida k <= 0 e devolve lista vazia em vez de ValueError",
        swap: [["if k <= 0 or k > len(talhoes):", "if k > len(talhoes):"]],
      },
      {
        why: "solução preguiçosa devolvendo fatia fixa",
        answer: `def sortear_talhoes(talhoes, k, semente):
    return talhoes[:k]`,
      },
    ],
  },
  "dt-amb-achar-estado-oculto": {
    accept: [{ answer: ["3"] }],
    reject: [
      { why: "marcou o cálculo de média em vez da primeira linha que usa offset", answer: ["4"] },
      { why: "marcou duas linhas quando o erro ocorre na linha 3", answer: ["3", "4"] },
    ],
  },
  "dt-amb-py-divisao-reprodutivel": {
    accept: [
      {
        answer: `import random

def dividir_amostra(registros, fracao_val, semente):
    if len(registros) < 2 or fracao_val <= 0 or fracao_val >= 1:
        raise ValueError("entrada invalida")
    dados = registros[:]
    gerador = random.Random(semente)
    gerador.shuffle(dados)
    corte = max(1, int(len(dados) * fracao_val))
    return dados[corte:], dados[:corte]`,
      },
    ],
    reject: [
      {
        why: "muta a lista original sem fazer cópia",
        swap: [["copia = list(registros)", "copia = registros"]],
      },
      {
        why: "usa o gerador global em vez de random.Random(semente)",
        answer: `import random

def dividir_amostra(registros, fracao_val, semente):
    if len(registros) < 2 or not (0 < fracao_val < 1):
        raise ValueError("invalido")
    copia = list(registros)
    random.seed(semente)
    random.shuffle(copia)
    n_val = max(1, int(len(copia) * fracao_val))
    return copia[n_val:], copia[:n_val]`,
      },
      {
        why: "esquece max(1, ...) e deixa validação vazia para fração pequena",
        swap: [["max(1, int(len(copia) * fracao_val))", "int(len(copia) * fracao_val)"]],
      },
      {
        why: "solução preguiçosa sem embaralhar nem validar",
        answer: `def dividir_amostra(registros, fracao_val, semente):
    return registros[1:], registros[:1]`,
      },
    ],
  },
  "dt-amb-py-experimento-reprodutivel": {
    accept: [
      {
        answer: `import random
import statistics

def executar_experimento(leituras, tamanho_amostra, rodadas, semente):
    if rodadas < 1 or tamanho_amostra < 1 or tamanho_amostra > len(leituras):
        raise ValueError("invalido")
    gerador = random.Random(semente)
    medias = []
    for _ in range(rodadas):
        amostra = gerador.sample(leituras, tamanho_amostra)
        medias.append(statistics.mean(amostra))
    return {
        "semente": semente,
        "rodadas": rodadas,
        "medias": medias,
        "media_geral": statistics.mean(medias),
    }`,
      },
    ],
    reject: [
      {
        why: "recria random.Random(semente) dentro do laço e repete a mesma amostra em todas as rodadas",
        answer: `import random
import statistics

def executar_experimento(leituras, tamanho_amostra, rodadas, semente):
    if rodadas <= 0 or tamanho_amostra <= 0 or tamanho_amostra > len(leituras):
        raise ValueError("invalido")
    medias = [
        statistics.mean(random.Random(semente).sample(leituras, tamanho_amostra))
        for _ in range(rodadas)
    ]
    return {
        "semente": semente,
        "rodadas": rodadas,
        "medias": medias,
        "media_geral": statistics.mean(medias),
    }`,
      },
      {
        why: "usa random.seed global em vez de instância local",
        answer: `import random
import statistics

def executar_experimento(leituras, tamanho_amostra, rodadas, semente):
    if rodadas <= 0 or tamanho_amostra <= 0 or tamanho_amostra > len(leituras):
        raise ValueError("invalido")
    random.seed(semente)
    medias = [
        statistics.mean(random.sample(leituras, tamanho_amostra))
        for _ in range(rodadas)
    ]
    return {
        "semente": semente,
        "rodadas": rodadas,
        "medias": medias,
        "media_geral": statistics.mean(medias),
    }`,
      },
      {
        why: "não valida rodadas <= 0 e devolve media_geral 0.0 silenciosamente",
        answer: `import random
import statistics

def executar_experimento(leituras, tamanho_amostra, rodadas, semente):
    if tamanho_amostra <= 0 or tamanho_amostra > len(leituras):
        raise ValueError("invalido")
    rng = random.Random(semente)
    medias = [
        statistics.mean(rng.sample(leituras, tamanho_amostra))
        for _ in range(rodadas)
    ]
    return {
        "semente": semente,
        "rodadas": rodadas,
        "medias": medias,
        "media_geral": statistics.mean(medias) if medias else 0.0,
    }`,
      },
      {
        why: "solução preguiçosa com dicionário fixo",
        answer: `def executar_experimento(leituras, tamanho_amostra, rodadas, semente):
    return {"semente": semente, "rodadas": rodadas, "medias": [3.0], "media_geral": 3.0}`,
      },
    ],
  },
};
