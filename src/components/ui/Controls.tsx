"use client";
import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from "react";
import { Icon } from "./icons";

/** radiogroup com setas, Home/End (02 §6.3). */
export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  hideLabel = false,
  equal = false,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; icon?: string }[];
  onChange: (v: T) => void;
  hideLabel?: boolean;
  /** Segmentos de largura igual numa linha só (rótulos quebram dentro do segmento). */
  equal?: boolean;
}) {
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = options.findIndex((o) => o.value === value);
  const idx = Math.max(0, current);
  const onKey = (e: KeyboardEvent) => {
    const step: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
    };
    let next = -1;
    if (e.key in step) next = (idx + (step[e.key] ?? 0) + options.length) % options.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = options.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const opt = options[next];
    if (opt) {
      onChange(opt.value);
      refs.current[next]?.focus();
    }
  };
  return (
    <div className="grid gap-2">
      <span id={id} className={hideLabel ? "sr-only" : "label-mono"}>
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={id}
        className={equal ? "segmented segmented-equal" : "segmented"}
        style={
          equal ? { gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` } : undefined
        }
        onKeyDown={onKey}
      >
        {options.map((o, i) => (
          // biome-ignore lint/a11y/useSemanticElements: radio ARIA (WAI-ARIA radiogroup) com botões estilizados
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={o.value === value}
            tabIndex={i === idx ? 0 : -1}
            onClick={() => onChange(o.value)}
          >
            {o.icon ? <Icon name={o.icon} size={16} /> : null}
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Abas WAI-ARIA com roving tabindex, setas e Home/End. */
export function Tabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
  children,
}: {
  label: string;
  tabs: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  children: ReactNode;
}) {
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = tabs.findIndex((t) => t.id === value);
  const idx = Math.max(0, current);
  const onKey = (e: KeyboardEvent) => {
    let next = -1;
    if (e.key === "ArrowRight") next = (idx + 1) % tabs.length;
    if (e.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const t = tabs[next];
    if (t) {
      onChange(t.id);
      refs.current[next]?.focus();
    }
  };
  return (
    <div>
      <div role="tablist" aria-label={label} className="tabs" onKeyDown={onKey}>
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${t.id}`}
            aria-selected={t.id === value}
            aria-controls={`${base}-panel`}
            tabIndex={i === idx ? 0 : -1}
            className="tab"
            onClick={() => onChange(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`${base}-panel`}
        aria-labelledby={`${base}-tab-${value}`}
        className="mt-5"
      >
        {children}
      </div>
    </div>
  );
}

/** Pergunta/resposta (button aria-expanded + aria-controls). */
export function Disclosure({
  summary,
  children,
  defaultOpen = false,
}: {
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className="card-flat p-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-11 w-full cursor-pointer items-start justify-between gap-3 rounded-2xl bg-transparent px-4 py-3 text-left font-semibold text-text"
      >
        <span className="min-w-0">{summary}</span>
        <Icon
          name="chevronDown"
          size={20}
          className={`mt-0.5 flex-none ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div id={id} hidden={!open} className="border-t border-line px-4 py-3 text-text-muted">
        {children}
      </div>
    </div>
  );
}

export function Banner({
  kind = "info",
  children,
  action,
}: {
  kind?: "info" | "aviso" | "erro";
  children: ReactNode;
  action?: ReactNode;
}) {
  const color = kind === "erro" ? "#f87171" : kind === "aviso" ? "#fd9e61" : "#9db4fb";
  return (
    <div
      role={kind === "erro" ? "alert" : "status"}
      className="card-flat flex flex-wrap items-start gap-3"
      style={{ borderColor: `${color}66` }}
    >
      <span style={{ color }} className="mt-0.5">
        <Icon name={kind === "info" ? "info" : "alert"} />
      </span>
      <div className="min-w-0 flex-1 basis-56 text-sm">{children}</div>
      {action}
    </div>
  );
}

export function ExternalLink({
  href,
  children,
  className = "inline-flex items-center gap-1.5 underline decoration-primary/50 underline-offset-4 hover:decoration-primary-text",
}: {
  href: string;
  children: ReactNode;
  /** Troca a aparência de link de texto (ex.: `btn`); destino e segurança não mudam. */
  className?: string;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <Icon name="external" size={14} />
      <span className="sr-only">(abre em nova aba)</span>
    </a>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="card-flat grid place-items-center gap-2 py-10 text-center">
      <Icon name="search" size={28} className="text-text-subtle" />
      <p className="font-semibold">{title}</p>
      {children ? <div className="text-sm text-text-muted">{children}</div> : null}
    </div>
  );
}
