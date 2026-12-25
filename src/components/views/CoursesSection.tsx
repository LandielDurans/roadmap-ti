"use client";
// Cursos e certificações da área, em Carreira. Sem preço, turma ou promessa: a ressalva fica
// sempre à vista e o link leva à página oficial de quem oferece.
import { useEffect, useId, useRef, useState } from "react";
import { EmptyState, ExternalLink } from "@/components/ui/Controls";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import { useIndexes } from "@/components/useIndexes";
import type { Course, CourseCost } from "@/domain/content";

const KIND_LABEL: Record<Course["kind"], string> = {
  curso: "Curso",
  certificacao: "Certificação",
  formacao: "Formação",
};
const COST_LABEL: Record<CourseCost, string> = {
  gratuito: "Gratuito",
  "gratuito-certificado-pago": "Gratuito, certificado pago",
  pago: "Pago",
};
const LANG_LABEL: Record<Course["lang"], string> = { "pt-BR": "Português", en: "Inglês" };
const LEVEL_LABEL: Record<Course["level"], string> = {
  base: "Do zero",
  intermediario: "Intermediário",
  avancado: "Avançado",
};

export type CourseFilters = Partial<Pick<Course, "cost" | "lang" | "level">>;

export function filterCourses(courses: readonly Course[], f: CourseFilters): Course[] {
  return courses.filter(
    (c) =>
      (!f.cost || c.cost === f.cost) &&
      (!f.lang || c.lang === f.lang) &&
      (!f.level || c.level === f.level),
  );
}

/** Quantos cursos aparecem antes de "Mostrar todos": a seção não pode engolir a página. */
const FIRST = 6;
/** Rodapé do cartão: página oficial e, sob demanda, os tópicos que o curso ajuda a estudar. */
function CourseFooter({ course }: { course: Course }) {
  const ix = useIndexes();
  const id = useId();
  const [open, setOpen] = useState(false);
  const topics = course.topicIds.flatMap((t) => ix.topic.get(t) ?? []);
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-2">
        <ExternalLink href={course.url} className="btn">
          <span>
            Página oficial <span className="sr-only">de {course.title}</span>
          </span>
        </ExternalLink>
        {topics.length > 0 ? (
          <button
            type="button"
            className="btn btn-ghost"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen((v) => !v)}
          >
            {topics.length === 1 ? "1 tópico relacionado" : `${topics.length} tópicos relacionados`}{" "}
            <span className="sr-only">a {course.title}</span>
            <Icon name="chevronDown" size={16} className={open ? "rotate-180" : ""} />
          </button>
        ) : null}
      </div>
      <ul id={id} hidden={!open} className="grid border-t border-line pt-1">
        {topics.map((t) => (
          <li key={t.id}>
            <a
              href={`#topico-${t.id}`}
              className="flex min-h-11 items-center justify-between gap-3 rounded-md px-2 py-1.5 text-sm font-semibold text-text no-underline hover:bg-surface-2"
            >
              <RichText text={t.title} />
              <Icon name="arrowRight" size={16} className="flex-none text-primary-text" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CourseCard({ course: c }: { course: Course }) {
  return (
    <article className="card course-card">
      <div className="grid gap-1.5">
        <p className="label-mono">
          {KIND_LABEL[c.kind]} · {c.provider}
        </p>
        <h3 tabIndex={-1} className="text-lg font-bold outline-none">
          {c.title}
        </h3>
      </div>
      <ul className="flex flex-wrap gap-2" aria-label="Custo, idioma e nível">
        <li className={`chip ${c.cost === "pago" ? "text-warning" : "text-success"}`}>
          {COST_LABEL[c.cost]}
        </li>
        <li className="chip text-text-muted">{LANG_LABEL[c.lang]}</li>
        <li className="chip text-text-muted">{LEVEL_LABEL[c.level]}</li>
      </ul>
      <dl className="grid gap-3 text-sm">
        <div>
          <dt className="font-semibold">O que ensina</dt>
          <dd className="text-text-muted">
            <RichText text={c.focus} />
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Para quem</dt>
          <dd className="text-text-muted">
            <RichText text={c.bestFor} />
          </dd>
        </div>
        <div className="course-caveat">
          <dt className="flex items-center gap-2 font-semibold text-warning">
            <Icon name="alert" size={16} />
            Ressalva
          </dt>
          <dd>
            <RichText text={c.caveat} />
          </dd>
        </div>
      </dl>
      <CourseFooter course={c} />
    </article>
  );
}

export function CoursesSection({ courses }: { courses: readonly Course[] }) {
  const id = useId();
  const [filters, setFilters] = useState<CourseFilters>({});
  const [all, setAll] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const focusFirstNew = useRef(false);

  // Ao mostrar todos, o foco vai para o primeiro cartão novo (o botão sai da tela).
  useEffect(() => {
    if (!all || !focusFirstNew.current) return;
    focusFirstNew.current = false;
    listRef.current?.children[FIRST]?.querySelector<HTMLElement>("h3")?.focus();
  }, [all]);

  if (courses.length === 0) return null;
  const visible = filterCourses(courses, filters);
  const shown = all ? visible : visible.slice(0, FIRST);
  const active = Object.values(filters).some(Boolean);

  /** O botão some ao limpar; o foco volta ao primeiro filtro em vez de se perder. */
  const clear = () => {
    setFilters({});
    document.getElementById(`${id}-cost`)?.focus();
  };

  /** Cada opção diz quantos cursos restam com os outros filtros; sem nenhum, não dá para escolher. */
  const select = <K extends keyof CourseFilters>(
    key: K,
    label: string,
    labels: Record<Course[K], string>,
  ) => (
    <div className={`grid min-w-0 gap-1.5 ${key === "cost" ? "col-span-2 sm:col-span-1" : ""}`}>
      <label htmlFor={`${id}-${key}`} className="label-mono">
        {label}
      </label>
      <select
        id={`${id}-${key}`}
        className="input"
        value={filters[key] ?? ""}
        onChange={(e) =>
          setFilters({ ...filters, [key]: (e.target.value || undefined) as CourseFilters[K] })
        }
      >
        <option value="">Todos</option>
        {(Object.keys(labels) as Course[K][]).map((v) => {
          const n = filterCourses(courses, { ...filters, [key]: v }).length;
          return (
            <option key={v} value={v} disabled={n === 0 && filters[key] !== v}>
              {`${labels[v]} (${n})`}
            </option>
          );
        })}
      </select>
    </div>
  );

  return (
    <section aria-labelledby="career-courses" className="grid gap-4">
      <h2 id="career-courses" className="text-2xl font-bold">
        Cursos e certificações
      </h2>
      <p className="max-w-3xl text-sm text-text-muted">
        Preço, turma e idioma mudam: confira na página oficial antes de se inscrever. Nenhum curso
        daqui substitui projeto feito.
      </p>
      <fieldset className="card-flat grid gap-4">
        <legend className="sr-only">Filtrar cursos</legend>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {select("cost", "Custo", COST_LABEL)}
          {select("lang", "Idioma", LANG_LABEL)}
          {select("level", "Nível", LEVEL_LABEL)}
        </div>
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-text-muted" aria-live="polite">
            {visible.length} de {courses.length} opções
          </p>
          {active ? (
            <button type="button" className="btn" onClick={clear}>
              Limpar filtros
            </button>
          ) : null}
        </div>
      </fieldset>
      {visible.length === 0 ? (
        <EmptyState title="Nenhum curso com esses filtros" />
      ) : (
        <ul ref={listRef} className="grid gap-4 md:grid-cols-2">
          {shown.map((c) => (
            <li key={c.id} className="grid min-w-0">
              <CourseCard course={c} />
            </li>
          ))}
        </ul>
      )}
      {visible.length > shown.length ? (
        <button
          type="button"
          className="btn justify-self-start"
          onClick={() => {
            focusFirstNew.current = true;
            setAll(true);
          }}
        >
          Mostrar todos os {visible.length}
        </button>
      ) : null}
    </section>
  );
}
