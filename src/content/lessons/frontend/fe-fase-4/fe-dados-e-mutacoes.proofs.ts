import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "um-cache-em-miniatura": {
    accept: [
      // Objeto comum no lugar do `Map`, com a marca guardada em vez de apagar.
      {
        answer: `const criarCache = (agora) => {
  const casa = {};
  return {
    ler(chave, regra, buscar) {
      const k = JSON.stringify(chave);
      const velho = casa[k];
      const idade = velho ? agora() - velho.hora : Infinity;
      if (velho && !velho.marcado && idade < regra.revalidate) return velho.valor;
      casa[k] = { valor: buscar(), hora: agora(), tags: [...regra.tags], marcado: false };
      return velho && !velho.marcado && idade < regra.expire ? velho.valor : casa[k].valor;
    },
    marcar(etiqueta) {
      Object.values(casa).filter((g) => g.tags.includes(etiqueta)).forEach((g) => { g.marcado = true; });
    },
  };
};`,
      },
      {
        swap: [
          [
            "for (const [nome, guardado] of guardados) {\n        if (guardado.tags.includes(etiqueta)) guardados.delete(nome);\n      }",
            "[...guardados].forEach(([nome, g]) => { if (g.tags.some((t) => t === etiqueta)) guardados.delete(nome); });",
          ],
        ],
      },
      { swap: [["JSON.stringify(chave)", 'chave.join("|")']] },
    ],
    reject: [
      {
        why: "acha a etiqueta por pedaço do nome",
        swap: [["guardado.tags.includes(etiqueta)", "guardado.tags.join().includes(etiqueta)"]],
      },
      {
        why: "usa a lista como chave, e cada leitura busca de novo",
        swap: [["JSON.stringify(chave)", "chave"]],
      },
      {
        why: "junta a chave sem separar as partes",
        swap: [["JSON.stringify(chave)", 'chave.join("")']],
      },
      {
        why: "junta com vírgula, e dois pedidos se confundem",
        swap: [["JSON.stringify(chave)", "String(chave)"]],
      },
      {
        why: "nunca envelhece",
        swap: [
          [
            "      if (idade >= regra.expire) return renovar();\n      if (idade >= regra.revalidate) renovar();\n",
            "",
          ],
        ],
      },
      {
        why: "faz a pessoa esperar já no `revalidate`",
        swap: [["revalidate) renovar();", "revalidate) return renovar();"]],
      },
      {
        why: "mostra a velha mesmo depois do `expire`",
        swap: [["      if (idade >= regra.expire) return renovar();\n", ""]],
      },
      {
        why: "erra o limite por um segundo",
        swap: [["idade >= regra.revalidate", "idade > regra.revalidate"]],
      },
      {
        why: "limpa tudo ao marcar",
        swap: [
          [
            "if (guardado.tags.includes(etiqueta)) guardados.delete(nome);",
            "guardados.delete(nome);",
          ],
        ],
      },
      {
        why: "marcar não faz nada",
        swap: [["if (guardado.tags.includes(etiqueta)) guardados.delete(nome);", ""]],
      },
      {
        why: "marca, e ainda mostra a velha uma vez",
        swap: [["guardados.delete(nome);", "guardado.feito = agora() - 60;"]],
      },
      {
        why: "trata resposta vazia como ausência",
        swap: [["if (!guardado) return", "if (!guardado?.valor) return"]],
      },
    ],
  },
  "a-acao-que-acredita": {
    accept: [{ answer: ["9", "13", "15"] }],
    reject: [
      { why: "a resposta igual para os dois casos está certa", answer: ["8", "9", "13", "15"] },
      { why: "procurar pelo id do pedido é preciso", answer: ["7", "9", "13", "15"] },
      { why: "esquece o que volta ao navegador", answer: ["9", "13"] },
      { why: "esquece os campos a mais na gravação", answer: ["9", "15"] },
    ],
  },
  "nao-apague-o-que-ela-escreveu": {
    accept: [
      { answer: ["useActionState", "action", "defaultValue", "enviando"] },
      { answer: ["React.useActionState", "action", "defaultValue", "enviando"] },
    ],
    reject: [
      {
        why: "`onSubmit` receberia o evento, e não o formulário",
        answer: ["useActionState", "onSubmit", "defaultValue", "enviando"],
      },
      { why: "`value` trava o campo", answer: ["useActionState", "action", "value", "enviando"] },
      {
        why: "trava o botão ao contrário",
        answer: ["useActionState", "action", "defaultValue", "!enviando"],
      },
      {
        why: "`useState` não liga a ação",
        answer: ["useState", "action", "defaultValue", "enviando"],
      },
    ],
  },
  "o-cinco-que-nao-ficou": {
    accept: [{ answer: "posto 5\nocupado\nposto 3" }],
    reject: [
      { why: "acha que nada aparece antes da resposta", answer: "ocupado\nposto 3" },
      { why: "acha que o 5 fica", answer: "posto 5\nocupado\nposto 5" },
      { why: "acha que não há nova renderização", answer: "posto 5\nocupado" },
      { why: "acha que a volta vem antes da resposta", answer: "posto 5\nposto 3\nocupado" },
    ],
  },
  "a-fila-das-trocas": {
    accept: [{ answer: "1500" }],
    reject: [
      { why: "supõe que correm juntas", answer: "700" },
      { why: "soma as esperas aos cliques", answer: "1700" },
      { why: "conta só duas", answer: "1000" },
    ],
  },
  "a-troca-de-posto": {
    accept: [
      // Outra organização: valida com expressão regular, chave em texto e turno trocado por outro objeto.
      {
        answer: `function trocar(banco, sessao, pedido) {
  const nao = (motivo) => ({ ok: false, motivo });
  if (sessao === null) return nao("entrar");
  const textos = [pedido.chave, pedido.turnoId, pedido.posto];
  if (textos.some((t) => typeof t !== "string" || t.trim() === "") || !/^[1-5]$/.test(pedido.posto)) return nao("dados");
  const i = banco.turnos.findIndex((t) => t.id === pedido.turnoId);
  if (i < 0) return nao("não encontrado");
  const turno = banco.turnos[i];
  if (sessao.papel !== "chefe" && turno.pessoaId !== sessao.pessoaId) return nao("não encontrado");
  const minhas = banco.feitas.get(sessao.pessoaId) ?? {};
  if (Object.hasOwn(minhas, pedido.chave)) return JSON.parse(minhas[pedido.chave]);
  const mostra = (t) => { const { pessoaId, telefone, ...resto } = t; return resto; };
  if (Number(pedido.versao) !== turno.versao) return { ...nao("conflito"), turno: mostra(turno) };
  const posto = parseInt(pedido.posto, 10);
  for (const t of banco.turnos) if (t !== turno && t.dia === turno.dia && t.posto === posto) return nao("ocupado");
  banco.turnos[i] = { ...turno, posto, versao: turno.versao + 1 };
  banco.renovar(\`escala:\${turno.dia}\`);
  const r = { ok: true, turno: mostra(banco.turnos[i]) };
  banco.feitas.set(sessao.pessoaId, { ...minhas, [pedido.chave]: JSON.stringify(r) });
  return r;
}`,
      },
      {
        swap: [
          [
            "const { chave, turnoId, posto, versao } = pedido;",
            "const { chave, turnoId, posto, versao } = pedido ?? {};",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "não confere sessão",
        swap: [
          ['  if (!sessao) return recusa("entrar");\n', '  sessao ??= { pessoaId: "caio" };\n'],
        ],
      },
      {
        why: "aceita qualquer posto",
        swap: [['  if (!["1", "2", "3", "4", "5"].includes(posto)) return recusa("dados");\n', ""]],
      },
      {
        why: "confere o posto só pela faixa",
        swap: [
          [
            '!["1", "2", "3", "4", "5"].includes(posto)',
            "!(Number(posto) >= 1 && Number(posto) <= 5)",
          ],
        ],
      },
      { why: "não confere a chave", swap: [["!preenchido(chave) || ", ""]] },
      {
        why: "qualquer pessoa mexe em qualquer turno",
        swap: [
          ['turno && (turno.pessoaId === sessao.pessoaId || sessao.papel === "chefe")', "turno"],
        ],
      },
      {
        why: "acredita no `pessoaId` do pedido",
        swap: [
          [
            "turno.pessoaId === sessao.pessoaId ||",
            "turno.pessoaId === (pedido.pessoaId ?? sessao.pessoaId) ||",
          ],
        ],
      },
      {
        why: "acredita no papel que veio no pedido",
        swap: [['sessao.papel === "chefe"', '(pedido.papel ?? sessao.papel) === "chefe"']],
      },
      {
        why: "conta que o turno alheio existe",
        swap: [
          [
            'if (!pode) return recusa("não encontrado");',
            'if (!pode) return recusa(turno ? "não é seu" : "não encontrado");',
          ],
        ],
      },
      { why: "a chefe não pode mexer", swap: [[' || sessao.papel === "chefe"', ""]] },
      { why: "não guarda a chave", swap: [["  banco.feitas.set(marca, resposta);\n", ""]] },
      {
        why: "a chave de um responde ao outro",
        swap: [["JSON.stringify([sessao.pessoaId, chave])", "chave"]],
      },
      {
        why: "olha a versão antes da chave, e a repetição vira conflito",
        swap: [
          ["  if (banco.feitas.has(marca)) return banco.feitas.get(marca);\n", ""],
          [
            "turno: publico(turno) });\n",
            "turno: publico(turno) });\n  if (banco.feitas.has(marca)) return banco.feitas.get(marca);\n",
          ],
        ],
      },
      {
        why: "guarda também a recusa",
        swap: [
          [
            'if (ocupado) return recusa("ocupado");',
            'if (ocupado) { banco.feitas.set(marca, recusa("ocupado")); return recusa("ocupado"); }',
          ],
        ],
      },
      {
        why: "a chefe no posto 1 põe outra pessoa no posto 1",
        swap: [["t.pessoaId !== turno.pessoaId", "t.pessoaId !== sessao.pessoaId"]],
      },
      {
        why: "responde `ocupado` antes de `conflito`",
        swap: [
          [
            '  if (versao !== String(turno.versao)) return recusa("conflito", { turno: publico(turno) });\n',
            "",
          ],
          [
            '  if (ocupado) return recusa("ocupado");\n',
            '  if (ocupado) return recusa("ocupado");\n  if (versao !== String(turno.versao)) return recusa("conflito", { turno: publico(turno) });\n',
          ],
        ],
      },
      {
        why: "responde `não encontrado` antes de `dados`",
        swap: [
          ['  if (!["1", "2", "3", "4", "5"].includes(posto)) return recusa("dados");\n', ""],
          [
            '  if (!pode) return recusa("não encontrado");\n',
            '  if (!pode) return recusa("não encontrado");\n  if (!["1", "2", "3", "4", "5"].includes(posto)) return recusa("dados");\n',
          ],
        ],
      },
      {
        why: "olha a chave repetida antes da permissão",
        swap: [
          [
            "  const turno = banco.turnos.find(",
            "  const antes = banco.feitas.get(JSON.stringify([sessao.pessoaId, chave]));\n  if (antes) return antes;\n  const turno = banco.turnos.find(",
          ],
        ],
      },
      {
        why: "a chave só vale para o mesmo turno",
        swap: [["[sessao.pessoaId, chave]", "[sessao.pessoaId, chave, turnoId]"]],
      },
      {
        why: "não olha a versão",
        swap: [
          [
            '  if (versao !== String(turno.versao)) return recusa("conflito", { turno: publico(turno) });\n',
            "",
          ],
        ],
      },
      {
        why: "aceita pedido sem versão",
        swap: [["versao !== String", "versao && versao !== String"]],
      },
      {
        why: "conflito sem dizer como está o turno",
        swap: [['recusa("conflito", { turno: publico(turno) })', 'recusa("conflito")']],
      },
      {
        why: "conflito entrega o telefone",
        swap: [['recusa("conflito", { turno: publico(turno) })', 'recusa("conflito", { turno })']],
      },
      {
        why: "deixa dois no mesmo posto",
        swap: [['  if (ocupado) return recusa("ocupado");\n', ""]],
      },
      {
        why: "compara texto com número e nunca acha o ocupado",
        swap: [["t.posto === novo", "t.posto === posto"]],
      },
      { why: "olha o posto em todos os dias", swap: [["t.dia === turno.dia && ", ""]] },
      { why: "não renova a escala", swap: [['  banco.renovar("escala:" + turno.dia);\n', ""]] },
      { why: "não soma a versão", swap: [["  turno.versao += 1;\n", ""]] },
      {
        why: "devolve o registro inteiro",
        swap: [["{ ok: true, turno: publico(turno) }", "{ ok: true, turno: { ...turno } }"]],
      },
      {
        why: "grava tudo o que veio",
        swap: [
          [
            "  turno.posto = novo;\n",
            "  Object.assign(turno, pedido, { posto: novo, versao: turno.versao });\n",
          ],
        ],
      },
    ],
  },
};
