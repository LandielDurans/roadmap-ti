"use client";
import { useId, useMemo, useState } from "react";
import type { ResultTable } from "@/application/practice/runner";
import { Icon } from "@/components/ui/icons";
import { DataTable } from "./Results";
import { tablesOf } from "./schema";

/** Estrutura do banco do exercício e, a pedido, as linhas de cada tabela. */
export function SchemaPanel({
  setup,
  load,
}: {
  setup: string;
  /** Roda a consulta e devolve os resultados, ou null se o motor não respondeu. */
  load(code: string): Promise<ResultTable[] | null>;
}) {
  const id = useId();
  const tables = useMemo(() => tablesOf(setup), [setup]);
  const [data, setData] = useState<ResultTable[] | "carregando" | "erro" | null>(null);
  const [open, setOpen] = useState(false);
  if (tables.length === 0) return null;

  const toggle = async () => {
    setOpen(!open);
    if (open || Array.isArray(data) || data === "carregando") return;
    setData("carregando");
    const quoted = tables.map((t) => `SELECT * FROM "${t.name.replaceAll('"', '""')}";`);
    setData((await load(quoted.join("\n"))) ?? "erro");
  };
  return (
    <section className="ide-schema" aria-label="Tabelas do banco">
      <ul>
        {tables.map((t) => (
          <li key={t.name} className="ide-def">
            <strong>{t.name}</strong>
            <ul>
              {t.columns.map((c) => (
                <li key={c.name} className="ide-col" data-key={c.key || undefined}>
                  {c.name}
                  {c.key ? <span className="sr-only"> (chave primária)</span> : null}
                  {c.ref ? <small> → {c.ref}</small> : null}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="ide-link"
        aria-expanded={open}
        aria-controls={`${id}-rows`}
        onClick={toggle}
      >
        {open ? "Esconder as linhas" : "Ver as linhas das tabelas"}
        <Icon name="chevronDown" size={16} className="ide-chevron" />
      </button>
      <div id={`${id}-rows`} className="ide-tables" hidden={!open}>
        {data === "carregando" ? <p className="ide-quiet">Abrindo o banco…</p> : null}
        {data === "erro" ? (
          <p className="ide-quiet">O banco não abriu. Execute sua consulta para ver o motivo.</p>
        ) : null}
        {Array.isArray(data)
          ? data.map((t, i) => (
              <DataTable key={tables[i]?.name} table={t} title={tables[i]?.name ?? ""} />
            ))
          : null}
      </div>
    </section>
  );
}
