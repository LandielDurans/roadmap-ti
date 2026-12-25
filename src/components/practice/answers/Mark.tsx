import { Icon } from "@/components/ui/icons";

/** Certo ou errado com símbolo e texto para leitor de tela: nunca só cor. */
export function Mark({ ok }: { ok: boolean | null }) {
  if (ok === null) return null;
  return (
    <span className="ex-mark" data-ok={ok}>
      <Icon name={ok ? "check" : "close"} size={16} strokeWidth={2.75} />
      <span className="sr-only">{ok ? "certo" : "confira"}</span>
    </span>
  );
}
