import type { LessonProofs } from "../../proofs";

const CONTA = `  const total = lista.reduce((soma, entrega) => soma + entrega.volumes, 0);\n`;

export const proofs: LessonProofs = {
  "a-lista-que-chega-atrasada": {
    accept: [{ answer: "Ip 3\nIp 1" }],
    reject: [
      { why: "acha que o efeito roda antes da tela", answer: "Ip 1" },
      { why: "esquece a segunda renderização", answer: "Ip 3" },
      { why: "inverte as duas", answer: "Ip 1\nIp 3" },
    ],
  },
  "um-redutor-que-volta-atras": {
    accept: [
      {
        answer: `const comDesfazer = (redutor) => (estado, acao) => {
  if (acao.tipo === "desfazer") {
    const antes = [...estado.antes];
    if (!antes.length) return estado;
    const agora = antes.pop();
    return { antes, agora };
  }
  const agora = redutor(estado.agora, acao);
  return Object.is(agora, estado.agora) ? estado : { ...estado, agora, antes: estado.antes.concat(estado.agora) };
};`,
      },
      {
        answer: `function comDesfazer(redutor) {
  return function (estado, acao) {
    switch (acao.tipo) {
      case "desfazer": {
        const n = estado.antes.length;
        return n ? { agora: estado.antes[n - 1], antes: estado.antes.filter((_, i) => i < n - 1) } : estado;
      }
      default: {
        const novo = redutor(estado.agora, acao);
        if (novo !== estado.agora) return { agora: novo, antes: estado.antes.concat([estado.agora]) };
        return estado;
      }
    }
  };
}`,
      },
    ],
    reject: [
      {
        why: "altera a lista recebida ao desfazer",
        swap: [
          [
            "return { agora: antes.at(-1), antes: antes.slice(0, -1) };",
            "return { agora: antes.pop(), antes };",
          ],
        ],
      },
      {
        why: "altera a lista recebida ao guardar",
        swap: [
          [
            "return { agora: depois, antes: [...antes, agora] };",
            "antes.push(agora);\n    return { agora: depois, antes };",
          ],
        ],
      },
      {
        why: "guarda na ordem contrária e volta ao mais antigo",
        swap: [["[...antes, agora]", "[agora, ...antes]"]],
      },
      { why: "não tira da lista o que voltou", swap: [["antes: antes.slice(0, -1)", "antes"]] },
      { why: "só lembra um passo", swap: [["[...antes, agora]", "[agora]"]] },
      {
        why: "sem história, `agora` vira `undefined`",
        swap: [["      if (antes.length === 0) return estado;\n", ""]],
      },
      {
        why: "devolve uma cópia quando não há o que desfazer",
        swap: [["length === 0) return estado", "length === 0) return { ...estado }"]],
      },
      {
        why: "compara o conteúdo, e um objeto novo com o mesmo valor some da história",
        swap: [["depois === agora", "JSON.stringify(depois) === JSON.stringify(agora)"]],
      },
      {
        why: "ação ignorada entra na história",
        swap: [["    if (depois === agora) return estado;\n", ""]],
      },
      {
        why: "guarda o estado novo em vez do antigo",
        swap: [["[...antes, agora]", "[...antes, depois]"]],
      },
    ],
  },
  "uma-linha-por-vez": {
    accept: [
      // Limpeza com nome, e a função de aviso declarada dentro do efeito.
      {
        answer: {
          js: `function Conversa({ nome }) {
  const [recebidas, setRecebidas] = useState([]);
  const [rascunho, setRascunho] = useState("");
  useEffect(() => {
    let linha = conectar(nome, receber);
    function receber(texto) {
      setRecebidas((r) => r.concat(\`\${nome}: \${texto}\`));
    }
    return function limpar() {
      linha.desligar();
      linha = null;
    };
  }, [nome]);
  return h("div", { className: "conversa" },
    h("h2", null, nome),
    h("label", null, "Sua resposta ", h("input", { id: "rascunho", value: rascunho, onChange: (e) => setRascunho(e.target.value) })),
    h("ul", null, recebidas.map((r, i) => h("li", { key: i }, r))));
}`,
        },
      },
      { swap: [["return () => linha.desligar();", "return linha.desligar;"]] },
    ],
    reject: [
      { why: "não desliga nada", swap: [["    return () => linha.desligar();\n", ""]] },
      { why: "fica presa na primeira pessoa", swap: [["  }, [nome]);", "  }, []);"]] },
      { why: "religa a cada letra", swap: [["  }, [nome]);", "  });"]] },
      { why: "religa quando o rascunho muda", swap: [["[nome]);", "[nome, rascunho]);"]] },
      {
        why: "um efeito sem lista muda o estado, e a tela não para de se refazer",
        swap: [
          ["  useEffect(() => {\n", "  useEffect(() => {\n    setRecebidas([]);\n"],
          ["  }, [nome]);", "  });"],
        ],
      },
      {
        why: "o recado novo apaga os outros",
        swap: [["setRecebidas((antes) => [...antes, nome", "setRecebidas(() => [nome"]],
      },
      {
        why: "soma à lista da fotografia",
        swap: [["setRecebidas((antes) => [...antes, nome", "setRecebidas([...recebidas, nome"]],
      },
      {
        why: "o recado novo entra no começo",
        swap: [['[...antes, nome + ": " + texto]', '[nome + ": " + texto, ...antes]']],
      },
      {
        why: "altera a lista no lugar, e o React não vê mudança",
        swap: [
          [
            'setRecebidas((antes) => [...antes, nome + ": " + texto]);',
            'setRecebidas((antes) => { antes.push(nome + ": " + texto); return antes; });',
          ],
        ],
      },
      {
        why: "barra a segunda execução em vez de desligar",
        swap: [
          [
            "  useEffect(() => {\n",
            "  const ligou = useRef(false);\n  useEffect(() => {\n    if (ligou.current) return;\n    ligou.current = true;\n",
          ],
          ["    return () => linha.desligar();\n", ""],
        ],
      },
    ],
  },
  "tres-efeitos-a-mais": {
    accept: [{ answer: ["6", "15", "27"] }],
    reject: [
      { why: "a conexão sincroniza com algo de fora", answer: ["6", "10", "15", "27"] },
      { why: "o teclado da janela é de fora do React", answer: ["6", "15", "19", "27"] },
      { why: "esquece o envio que nasceu de um clique", answer: ["6", "27"] },
      { why: "esquece o aviso ao pai", answer: ["6", "15"] },
    ],
  },
  "o-som-e-a-linha": {
    accept: [
      { answer: ["useEffectEvent", "silencioso", "aoReceber", "return", "nome"] },
      { answer: ["React.useEffectEvent", "silencioso", "aoReceber", "return", "nome"] },
    ],
    reject: [
      {
        why: "religa quando o som muda",
        answer: ["useEffectEvent", "silencioso", "aoReceber", "return", "nome, silencioso"],
      },
      {
        why: "o evento de efeito fica fora da lista",
        answer: ["useEffectEvent", "silencioso", "aoReceber", "return", "nome, aoReceber"],
      },
      {
        why: "`useCallback` pediria `silencioso` na lista",
        answer: ["useCallback", "silencioso", "aoReceber", "return", "nome"],
      },
      {
        why: "toca só quando está silencioso",
        answer: ["useEffectEvent", "!silencioso", "aoReceber", "return", "nome"],
      },
    ],
  },
  "o-painel-enxuto": {
    accept: [
      // Com `useReducer`, `useMemo` e laço.
      {
        answer: `function Painel({ entregas, busca, relogio }) {
  const [estado, despachar] = useReducer(
    (e, a) => (a.tipo === "minuto" ? { ...e, minutos: e.minutos + 1 } : { ...e, id: a.id }),
    { id: null, minutos: 0 },
  );
  useEffect(() => {
    const desligar = relogio.ligar(() => despachar({ tipo: "minuto" }));
    return () => { desligar(); };
  }, [relogio]);
  const lista = useMemo(() => {
    const saida = [];
    for (const e of entregas) if (e.cliente.toUpperCase().includes(busca.toUpperCase())) saida.push(e);
    return saida.sort((a, b) => b.volumes - a.volumes);
  }, [entregas, busca]);
  let total = 0;
  for (const e of lista) total += e.volumes;
  const [escolhida = null] = entregas.filter((e) => e.id === estado.id);
  return { lista, total, escolhida, minutos: estado.minutos, escolher: (id) => despachar({ tipo: "escolher", id }) };
}`,
      },
      {
        swap: [
          [
            "const escolhida = entregas.find((entrega) => entrega.id === escolhidaId) ?? null;",
            "const escolhida = entregas.find((entrega) => entrega.id === escolhidaId) || null;",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "a lista vem de um efeito e chega atrasada",
        swap: [
          [
            "  const lista = entregas\n    .filter((entrega) => entrega.cliente.toLowerCase().includes(termo))\n    .toSorted((a, b) => b.volumes - a.volumes);\n",
            "  const [lista, setLista] = useState([]);\n  useEffect(() => setLista(entregas.filter((e) => e.cliente.toLowerCase().includes(termo)).toSorted((a, b) => b.volumes - a.volumes)), [entregas, termo]);\n",
          ],
        ],
      },
      {
        why: "só o total vem de um efeito",
        swap: [
          [
            CONTA,
            "  const [total, setTotal] = useState(0);\n  useEffect(() => setTotal(lista.reduce((s, e) => s + e.volumes, 0)));\n",
          ],
        ],
      },
      {
        why: "a lista fica certa, e um efeito sem função pede outra renderização",
        swap: [
          [
            "  const termo = busca",
            "  const [, setVista] = useState(busca);\n  useEffect(() => setVista(busca), [busca]);\n  const termo = busca",
          ],
        ],
      },
      {
        why: "diferencia maiúsculas",
        swap: [["entrega.cliente.toLowerCase()", "entrega.cliente"]],
      },
      { why: "ordena ao contrário", swap: [["b.volumes - a.volumes", "a.volumes - b.volumes"]] },
      {
        why: "esquece de ordenar",
        swap: [["\n    .toSorted((a, b) => b.volumes - a.volumes);", ";"]],
      },
      {
        why: "soma tudo, e não o que a busca deixou",
        swap: [["total = lista.reduce", "total = entregas.reduce"]],
      },
      {
        why: "guarda uma cópia da entrega escolhida",
        swap: [
          ["entregas.find((entrega) => entrega.id === escolhidaId) ?? null", "escolhidaId"],
          [
            "escolher: setEscolhidaId",
            "escolher: (id) => setEscolhidaId(entregas.find((e) => e.id === id))",
          ],
        ],
      },
      {
        why: "a busca faz a escolhida sumir",
        swap: [["escolhida = entregas.find", "escolhida = lista.find"]],
      },
      { why: "devolve `undefined` quando não há escolhida", swap: [[" ?? null", ""]] },
      {
        why: "o minuto para no 1",
        swap: [["setMinutos((m) => m + 1)", "setMinutos(minutos + 1)"]],
      },
      {
        why: "conta certo religando a cada minuto",
        swap: [
          ["setMinutos((m) => m + 1)), [relogio]", "setMinutos(minutos + 1)), [relogio, minutos]"],
        ],
      },
      {
        why: "não desliga o relógio",
        swap: [
          [
            "useEffect(() => relogio.ligar(() => setMinutos((m) => m + 1)), [relogio]);",
            "useEffect(() => { relogio.ligar(() => setMinutos((m) => m + 1)); }, [relogio]);",
          ],
        ],
      },
      { why: "ignora a troca de relógio", swap: [[", [relogio]);", ", []);"]] },
      { why: "religa a cada renderização", swap: [[", [relogio]);", ");"]] },
      {
        why: "reordena a lista de quem chamou",
        swap: [
          [
            "  const lista = entregas\n    .filter",
            "  entregas.sort((a, b) => b.volumes - a.volumes);\n  const lista = entregas\n    .filter",
          ],
        ],
      },
    ],
  },
};
